import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const CartContext = createContext(null);

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function normalizeImagePath(value) {
  if (!value) return '';
  try {
    return decodeURIComponent(new URL(value, window.location.origin).pathname)
      .replace(/^\/+/, '')
      .toLowerCase();
  } catch {
    return String(value).split('?')[0].replace(/^\/+/, '').toLowerCase();
  }
}

function matchLegacyProduct(legacyItem, products) {
  const name = normalizeText(legacyItem.nombre);
  if (!name) return null;

  const nameMatches = products.filter(product => normalizeText(product.name) === name);
  if (nameMatches.length === 1) return nameMatches[0];
  if (nameMatches.length === 0) return null;

  const image = normalizeImagePath(legacyItem.imagen);
  if (image) {
    const imageMatches = nameMatches.filter(product => normalizeImagePath(product.image) === image);
    if (imageMatches.length === 1) return imageMatches[0];
  }

  const price = Number(legacyItem.precio);
  if (Number.isFinite(price)) {
    const priceMatches = nameMatches.filter(product => Math.abs(Number(product.sale_price) - price) < 0.01);
    if (priceMatches.length === 1) return priceMatches[0];
  }

  return null;
}

function mergeCartItems(currentItems, migratedItems) {
  const mergedItems = currentItems.map(item => ({ ...item }));
  const cappedProductNames = new Set();
  for (const migratedItem of migratedItems) {
    const existing = mergedItems.find(item => item.id === migratedItem.id);
    const quantity = (existing?.quantity || 0) + migratedItem.quantity;
    const stock = Number(migratedItem.stock);
    const cappedQuantity = Number.isFinite(stock) ? Math.min(quantity, stock) : quantity;
    if (cappedQuantity < quantity) cappedProductNames.add(migratedItem.name);
    if (existing) {
      existing.quantity = cappedQuantity;
    } else if (cappedQuantity > 0) {
      mergedItems.push({ ...migratedItem, quantity: cappedQuantity });
    }
  }
  return {
    items: mergedItems.filter(item => item.quantity > 0),
    cappedProductNames: [...cappedProductNames]
  };
}

function readStoredCart() {
  try {
    const storedItems = JSON.parse(localStorage.getItem('dg_cart')) || [];
    if (!Array.isArray(storedItems)) return { items: [], cappedProductNames: [] };

    const cappedProductNames = [];
    const items = storedItems.flatMap(item => {
      if (!item || typeof item !== 'object') return [];
      const quantity = Number(item?.quantity);
      if (!Number.isInteger(quantity) || quantity <= 0) return [];

      const stock = Number(item.stock);
      if (!Number.isFinite(stock)) return [item];
      if (quantity > stock) cappedProductNames.push(item.name || 'Producto');
      const availableQuantity = Math.min(quantity, stock);
      return availableQuantity > 0 ? [{ ...item, quantity: availableQuantity }] : [];
    });

    return { items, cappedProductNames: [...new Set(cappedProductNames)] };
  } catch {
    return { items: [], cappedProductNames: [] };
  }
}

export function CartProvider({ children }) {
  const [storedCart] = useState(readStoredCart);
  const [items, setItems] = useState(storedCart.items);
  const itemsRef = useRef(items);
  const [cartNotice, setCartNotice] = useState(() => (
    storedCart.cappedProductNames.length
      ? `Ajustamos las cantidades al stock disponible para: ${storedCart.cappedProductNames.join(', ')}.`
      : ''
  ));
  const [cartReady, setCartReady] = useState(false);
  const [removeLegacyCart, setRemoveLegacyCart] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastId = useRef(0);

  const updateItems = updater => {
    const nextItems = updater(itemsRef.current);
    itemsRef.current = nextItems;
    setItems(nextItems);
  };

  useEffect(() => {
    let cancelled = false;

    const migrateLegacyCart = async () => {
      const legacyRaw = localStorage.getItem('carrito');
      if (!legacyRaw) {
        setCartReady(true);
        return;
      }

      let legacyItems;
      try {
        legacyItems = JSON.parse(legacyRaw);
      } catch {
        setCartNotice('No pudimos leer el carrito anterior. Conservamos sus datos para evitar perderlos.');
        setCartReady(true);
        return;
      }

      if (!Array.isArray(legacyItems)) {
        setCartNotice('El formato del carrito anterior no es válido. Conservamos sus datos para revisarlos.');
        setCartReady(true);
        return;
      }

      if (legacyItems.length === 0) {
        localStorage.removeItem('carrito');
        setCartReady(true);
        return;
      }

      try {
        const response = await fetch('/api/products', { signal: AbortSignal.timeout(10000) });
        const products = await response.json();
        if (!response.ok) throw new Error(products.error || 'No se pudo consultar el catálogo.');
        if (!Array.isArray(products)) throw new Error('El catálogo recibido no tiene el formato esperado.');
        if (cancelled) return;

        const migratedItems = [];
        const unmatchedNames = [];

        for (const legacyItem of legacyItems) {
          const product = matchLegacyProduct(legacyItem, products);
          const quantity = Number(legacyItem.cantidad || 1);
          if (!product || !Number.isInteger(quantity) || quantity <= 0) {
            unmatchedNames.push(String(legacyItem.nombre || 'Producto desconocido'));
            continue;
          }

          const existing = migratedItems.find(item => item.id === product.id);
          if (existing) {
            existing.quantity += quantity;
          } else {
            migratedItems.push({ ...product, quantity });
          }
        }

        if (unmatchedNames.length > 0) {
          setCartNotice(`No pudimos asociar automáticamente estos productos del carrito anterior: ${unmatchedNames.join(', ')}. Conservamos el carrito anterior sin modificarlo.`);
          setCartReady(true);
          return;
        }

        const { items: mergedItems, cappedProductNames } = mergeCartItems(itemsRef.current, migratedItems);
        updateItems(() => mergedItems);
        if (cappedProductNames.length) {
          setCartNotice(`Ajustamos las cantidades al stock disponible para: ${cappedProductNames.join(', ')}.`);
        }
        setRemoveLegacyCart(true);
        setCartReady(true);
      } catch (error) {
        if (cancelled) return;
        setCartNotice(`No se pudo migrar el carrito anterior: ${error.message}. Conservamos sus datos para intentarlo más tarde.`);
        setCartReady(true);
      }
    };

    migrateLegacyCart();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    localStorage.setItem('dg_cart', JSON.stringify(items));
    if (removeLegacyCart) localStorage.removeItem('carrito');
  }, [cartReady, items, removeLegacyCart]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const addItem = product => {
    const stock = Number(product.stock);
    const currentItems = itemsRef.current;
    const existing = currentItems.find(item => item.id === product.id);
    if (!Number.isInteger(stock) || stock <= 0 || (existing?.quantity || 0) >= stock) {
      setCartOpen(true);
      setToast({
        id: ++toastId.current,
        productName: product.name,
        message: stock > 0
          ? `Ya agregaste las ${stock} existencias disponibles de este producto.`
          : 'Este producto no tiene existencias disponibles.',
        type: 'error'
      });
      return false;
    }

    if (existing) {
      updateItems(items => items.map(item => (
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      )));
    } else {
      updateItems(items => [...items, { ...product, quantity: 1 }]);
    }
    setCartOpen(true);
    setToast({
      id: ++toastId.current,
      productName: product.name,
      salePrice: Number(product.sale_price),
      type: 'success'
    });
    return true;
  };

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const dismissToast = useCallback(() => setToast(null), []);
  const changeQuantity = (id, amount) => {
    const item = itemsRef.current.find(cartItem => cartItem.id === id);
    if (!item || !Number.isInteger(amount) || amount === 0) return;
    const stock = Number(item.stock);
    if (amount > 0 && (!Number.isInteger(stock) || stock < 0 || item.quantity + amount > stock)) {
      setToast({
        id: ++toastId.current,
        productName: item.name,
        message: Number.isInteger(stock) && stock >= 0
          ? `Solo hay ${stock} existencias disponibles.`
          : 'No se pudo confirmar el stock de este producto.',
        type: 'error'
      });
      return;
    }
    updateItems(items => items
      .map(cartItem => cartItem.id === id ? { ...cartItem, quantity: cartItem.quantity + amount } : cartItem)
      .filter(cartItem => cartItem.quantity > 0));
  };

  const removeItem = id => updateItems(items => items.filter(item => item.id !== id));
  const clearCart = () => updateItems(() => []);
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + Number(item.sale_price) * item.quantity, 0);

  return (
    <CartContext.Provider value={{
      items,
      addItem,
      changeQuantity,
      removeItem,
      clearCart,
      count,
      subtotal,
      cartNotice,
      cartOpen,
      openCart,
      closeCart,
      toast,
      dismissToast
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
