import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import SiteLayout from '../components/SiteLayout.jsx';

const PAYMENT_METHODS = [
  ['efectivo', 'Efectivo', 'cash'],
  ['tarjeta', 'Tarjeta', 'card'],
  ['transferencia', 'Transferencia', 'bank']
];

const emptySaleForm = { payment: '', method: 'efectivo' };

const ICON_PATHS = {
  cash: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2.5" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M5.5 9.5h.01M18.5 14.5h.01" />
    </>
  ),
  card: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2.5" />
      <path d="M2 10h20" />
      <path d="M5.5 14.5h4" />
    </>
  ),
  bank: (
    <>
      <path d="M3 9.5 12 4l9 5.5" />
      <path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7" />
      <path d="M3.5 20h17" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  undo: (
    <>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5A5.5 5.5 0 0 1 20 14.5v0A5.5 5.5 0 0 1 14.5 20H8" />
    </>
  ),
  print: (
    <>
      <path d="M7 8V3h10v5" />
      <rect x="4" y="8" width="16" height="8" rx="1.5" />
      <path d="M7 14h10v7H7z" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
      <path d="M3 9.5h18" />
      <path d="M8 2.5v4M16 2.5v4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="7.5" r="3.8" />
      <path d="M5 20.5v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1" />
    </>
  ),
  ticketHold: (
    <>
      <path d="M3 8.5V6a1.5 1.5 0 0 1 1.5-1.5h15A1.5 1.5 0 0 1 21 6v2.5a2.5 2.5 0 0 0 0 5V16a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16v-2.5a2.5 2.5 0 0 0 0-5Z" />
      <path d="M14.5 6.5v2M14.5 11.5v2M14.5 15.5v2" />
    </>
  )
};

function Icon({ name, size = 18 }) {
  return (
    <svg
      className="pos-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

function TicketView({ sale, cashier, onNewSale }) {
  return (
    <div className="pos-ticket-wrap">
      <div className="checkout-card checkout-success" role="status">
        <span className="checkout-icon" aria-hidden="true">✓</span>
        <h1 style={{ fontSize: '26px' }}>¡Venta cobrada!</h1>
        <p>Venta #{sale.id} registrada correctamente.</p>

        <div className="checkout-ticket">
          <div className="ticket-header">
            <img className="ticket-logo" src="/img/logo.png" alt="Dulcería García" />
            <strong>DULCERÍA GARCÍA</strong>
            <small>Sierra de San Bernardino #214</small>
            <small>Cumbres, 20175 Aguascalientes, Ags.</small>
            <small>Tel. (449) 191 5358</small>
            <small>Ticket de venta #{sale.id}</small>
            <small>{new Date().toLocaleString('es-MX')}</small>
          </div>
          <div className="ticket-body">
            {sale.items.map(item => (
              <div className="ticket-line" key={item.product_id}>
                <span>{item.quantity} × {item.product_name}</span>
                <strong>${Number(item.line_total).toFixed(2)}</strong>
              </div>
            ))}
          </div>
          <div className="ticket-totals">
            <div><span>Método de pago</span><strong>{sale.payment_method === 'tarjeta' ? 'Tarjeta' : sale.payment_method === 'transferencia' ? 'Transferencia' : 'Efectivo'}</strong></div>
            <div><span>Total</span><strong>${Number(sale.total).toFixed(2)}</strong></div>
            <div><span>Efectivo recibido</span><strong>${Number(sale.payment).toFixed(2)}</strong></div>
            <div className="ticket-change"><span>Cambio</span><strong>${Number(sale.change_due).toFixed(2)}</strong></div>
          </div>
          <div className="ticket-footer">
            <small>Atendió: {cashier}</small>
            <small>¡Gracias por su compra!</small>
          </div>
        </div>

        <div className="checkout-actions">
          <button type="button" className="button secondary" onClick={() => window.print()}><Icon name="print" size={16} /> Imprimir ticket</button>
          <button type="button" className="button primary" onClick={onNewSale}>Nueva venta</button>
        </div>
      </div>
    </div>
  );
}

export default function Pos() {
  const navigate = useNavigate();
  const token = localStorage.getItem('dg_token');
  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dg_user')) || {};
    } catch {
      return {};
    }
  });

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [saleForm, setSaleForm] = useState(emptySaleForm);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [processing, setProcessing] = useState(false);
  const [sale, setSale] = useState(null);
  const [daySummary, setDaySummary] = useState(null);
  const [showReturn, setShowReturn] = useState(false);
  const [view, setView] = useState('sell');
  const [heldTickets, setHeldTickets] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dg_pos_held')) || [];
    } catch {
      return [];
    }
  });
  const [showHeld, setShowHeld] = useState(false);
  const [returnSearch, setReturnSearch] = useState('');
  const [returnOrders, setReturnOrders] = useState([]);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [returnQuantities, setReturnQuantities] = useState({});
  const [returnReason, setReturnReason] = useState('');
  const [searchingReturns, setSearchingReturns] = useState(false);
  const [returnPeriod, setReturnPeriod] = useState('');
  const [returnMine, setReturnMine] = useState(false);
  const [returnPending, setReturnPending] = useState(false);
  const [folioInput, setFolioInput] = useState('');
  const [reprintedSale, setReprintedSale] = useState(null);
  const searchInputRef = useRef(null);

  const api = async (path, options = {}) => {
    const response = await fetch(path, {
      ...options,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Error en la operación.');
    return data;
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [productData, summaryData, categoryData] = await Promise.all([
          api('/api/products'),
          api('/api/pos/day-summary'),
          api('/api/categories')
        ]);
        if (cancelled) return;
        setProducts(productData);
        setCategories(categoryData);
        setDaySummary(summaryData);
      } catch (err) {
        if (!cancelled && /sesión/i.test(err.message)) {
          localStorage.removeItem('dg_token');
          localStorage.removeItem('dg_user');
          navigate('/login');
        }
        setError(err.message);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter(product => {
      const matchesCategory = !selectedCategory || String(product.category_id) === String(selectedCategory);
      const matchesSearch = !term ||
        product.name.toLowerCase().includes(term) ||
        product.code.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.sale_price * item.quantity, 0),
    [cart]
  );

  const addToCart = product => {
    setError('');
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          setError(`No hay más existencias de ${product.name}.`);
          return prevCart;
        }
        return prevCart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      if (product.stock < 1) {
        setError(`${product.name} no tiene existencias.`);
        return prevCart;
      }
      return [...prevCart, { id: product.id, name: product.name, sale_price: product.sale_price, stock: product.stock, quantity: 1 }];
    });
    searchInputRef.current?.focus();
  };

  const changeQuantity = (productId, delta) => {
    setCart(prevCart => {
      return prevCart
        .map(item => {
          if (item.id !== productId) return item;
          const next = item.quantity + delta;
          if (next > item.stock) {
            setError(`No hay más existencias de ${item.name}.`);
            return item;
          }
          return { ...item, quantity: next };
        })
        .filter(item => item.quantity > 0);
    });
  };

  const removeItem = productId => setCart(prevCart => prevCart.filter(item => item.id !== productId));

  const total = Number(cartTotal.toFixed(2));
  const paymentAmount = Number(saleForm.payment);
  const hasCash = saleForm.method === 'efectivo' && saleForm.payment.trim() !== '' && Number.isFinite(paymentAmount) && paymentAmount > 0;
  const change = hasCash ? Number((paymentAmount - total).toFixed(2)) : null;
  const cashShort = hasCash && paymentAmount < total;
  const canCharge = cart.length > 0 && (saleForm.method !== 'efectivo' || !hasCash || paymentAmount >= total);

  const chargeSale = async () => {
    setProcessing(true);
    setError('');
    setMessage('');
    try {
      const result = await api('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map(item => ({ product_id: item.id, quantity: item.quantity })),
          payment: saleForm.method === 'efectivo' ? paymentAmount : total,
          payment_method: saleForm.method
        })
      });
      setSale(result);
      setCart([]);
      setSaleForm(emptySaleForm);
      setDaySummary(await api('/api/pos/day-summary'));
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const searchReturnOrders = async (term, filters = {}) => {
    setSearchingReturns(true);
    try {
      const params = new URLSearchParams();
      if (term) params.set('search', term);
      const period = filters.period ?? returnPeriod;
      if (period) params.set('period', period);
      if (filters.mine ?? returnMine) params.set('mine', '1');
      if (filters.pending ?? returnPending) params.set('pending', '1');
      setReturnOrders(await api(`/api/orders?${params.toString()}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setSearchingReturns(false);
    }
  };

  const openReturnPanel = () => {
    setView('returns');
    setReturnSearch('');
    setSelectedReturn(null);
    setReturnQuantities({});
    setReturnReason('');
    setReturnPeriod('');
    setReturnMine(false);
    setReturnPending(false);
    searchReturnOrders('', { period: '', mine: false, pending: false });
  };

  const selectReturnOrder = order => {
    setSelectedReturn(order);
    setReturnQuantities({});
  };

  const changeReturnQuantity = (productId, delta, max) => {
    setReturnQuantities(prev => ({
      ...prev,
      [productId]: Math.min(max, Math.max(0, (prev[productId] ?? 0) + delta))
    }));
  };

  const totalToReturn = Object.values(returnQuantities).reduce((sum, qty) => sum + qty, 0);

  const persistHeld = list => {
    setHeldTickets(list);
    localStorage.setItem('dg_pos_held', JSON.stringify(list));
  };

  const holdTicket = () => {
    if (cart.length === 0) return;
    persistHeld([
      ...heldTickets,
      { id: Date.now(), saved_at: new Date().toISOString(), total: cartTotal, cart }
    ]);
    setCart([]);
    setMessage('Ticket guardado. Puedes atender a otro cliente y retomarlo cuando quieras.');
  };

  const openHeldTicket = ticket => {
    if (cart.length > 0) {
      persistHeld([
        ...heldTickets.filter(t => t.id !== ticket.id),
        { id: Date.now(), saved_at: new Date().toISOString(), total: cartTotal, cart }
      ]);
    } else {
      persistHeld(heldTickets.filter(t => t.id !== ticket.id));
    }
    setCart(ticket.cart);
    setShowHeld(false);
    setMessage(`Ticket de $${Number(ticket.total).toFixed(2)} recuperado en el ticket en curso.`);
  };

  const discardHeldTicket = ticket => {
    persistHeld(heldTickets.filter(t => t.id !== ticket.id));
  };

  const submitReturn = async event => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!selectedReturn || totalToReturn === 0) {
      setError('Selecciona al menos una unidad a devolver.');
      return;
    }
    if (!returnReason.trim()) {
      setError('Escribe el motivo de la devolución.');
      return;
    }
    setProcessing(true);
    try {
      for (const [productId, quantity] of Object.entries(returnQuantities)) {
        if (!quantity) continue;
        await api('/api/inventory/returns', {
          method: 'POST',
          body: JSON.stringify({
            order_id: selectedReturn.id,
            product_id: Number(productId),
            quantity,
            reason: returnReason.trim()
          })
        });
      }
      setMessage(`Devolución registrada correctamente en la venta #${selectedReturn.id}.`);
      setSelectedReturn(null);
      setReturnQuantities({});
      setReturnReason('');
      searchReturnOrders(returnSearch);
      setProducts(await api('/api/products'));
      setDaySummary(await api('/api/pos/day-summary'));
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const reprintTicket = async event => {
    event.preventDefault();
    setError('');
    setReprintedSale(null);
    try {
      const order = await api(`/api/orders/${folioInput.trim()}`);
      setReprintedSale({
        id: order.id,
        total: order.total,
        payment: order.payment ?? order.total,
        change_due: order.change_due ?? 0,
        cashier: order.user_name || '',
        items: order.items.map(item => ({
          product_id: item.product_id,
          product_name: item.product_name,
          quantity: item.quantity,
          line_total: item.unit_price * item.quantity
        }))
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('dg_token');
    localStorage.removeItem('dg_user');
    navigate('/login');
  };

  if (!token || !user.id) return <Navigate to="/login" replace />;

  if (sale) {
    return (
      <SiteLayout isAdmin>
        <div className="pos-page pos-sale-page">
          <TicketView sale={sale} cashier={user.name} onNewSale={() => setSale(null)} />
        </div>
      </SiteLayout>
    );
  }

  if (view === 'returns') {
    return (
      <SiteLayout isAdmin>
        <div className="pos-page">
          <div className="pos-user-bar">
            <span>Registrar devolución</span>
            <div className="pos-user-bar-actions">
              <button type="button" className="admin-back-btn" onClick={() => setView('sell')}>
                ← Regresar a vender
              </button>
              <button type="button" className="btn-cancel" onClick={logout}>Cerrar sesión</button>
            </div>
          </div>

          <div className="pos-returns-view">
            {error && <p className="form-error pos-alert" style={{ margin: '0 0 12px 0' }} role="alert">{error}</p>}
            {message && <p className="form-success pos-alert" style={{ margin: '0 0 12px 0' }} role="status">{message}</p>}
            <div className="admin-card">
              <h2 style={{ marginTop: 0 }}><Icon name="undo" size={24} /> Devolución de una venta registrada</h2>
              <p style={{ color: '#666', fontSize: '0.95rem', margin: '4px 0 18px 0' }}>
                Busca la venta por folio, producto o cajero. Solo se pueden devolver unidades de ventas ya cobradas.
              </p>

              <div className="pos-return-form" style={{ maxWidth: '640px' }}>
                {/* FILTROS PREDEFINIDOS */}
                <div className="pos-return-filters">
                  <button
                    type="button"
                    className={returnPeriod === '' && !returnMine && !returnPending ? 'active' : ''}
                    onClick={() => { setReturnPeriod(''); setReturnMine(false); setReturnPending(false); searchReturnOrders(returnSearch, { period: '', mine: false, pending: false }); }}
                  >
                    Todas
                  </button>
                  <button
                    type="button"
                    className={returnPeriod === 'day' ? 'active' : ''}
                    onClick={() => { setReturnPeriod('day'); searchReturnOrders(returnSearch, { period: 'day' }); }}
                  >
                    <Icon name="calendar" size={14} /> Hoy
                  </button>
                  <button
                    type="button"
                    className={returnPeriod === 'week' ? 'active' : ''}
                    onClick={() => { setReturnPeriod('week'); searchReturnOrders(returnSearch, { period: 'week' }); }}
                  >
                    <Icon name="calendar" size={14} /> Esta semana
                  </button>
                  <button
                    type="button"
                    className={returnMine ? 'active' : ''}
                    onClick={() => { setReturnMine(!returnMine); searchReturnOrders(returnSearch, { mine: !returnMine }); }}
                  >
                    <Icon name="user" size={14} /> Mis ventas
                  </button>
                  <button
                    type="button"
                    className={returnPending ? 'active' : ''}
                    onClick={() => { setReturnPending(!returnPending); searchReturnOrders(returnSearch, { pending: !returnPending }); }}
                  >
                    <Icon name="undo" size={14} /> Con productos por devolver
                  </button>
                </div>

                <div className="pos-return-search">
                  <input
                    type="search"
                    placeholder="Buscar venta por folio o producto..."
                    value={returnSearch}
                    onChange={e => { setReturnSearch(e.target.value); searchReturnOrders(e.target.value); }}
                  />
                </div>

                {searchingReturns && <small className="pos-return-hint">Buscando ventas…</small>}

                {!selectedReturn && (
                  <div className="pos-return-orders">
                    {returnOrders.length === 0 && !searchingReturns && (
                      <small className="pos-return-hint">No se encontraron ventas cobradas.</small>
                    )}
                    {returnOrders.map(order => (
                      <button type="button" key={order.id} className="pos-return-order" onClick={() => selectReturnOrder(order)}>
                        <span className="pos-return-folio">#{order.id}</span>
                        <span className="pos-return-order-info">
                          <strong>{order.items.map(item => item.product_name).join(', ')}</strong>
                          <small>{order.created_at ? order.created_at.replace('T', ' ').slice(0, 16) : ''} · Atendió: {order.user_name || '—'} · ${Number(order.total).toFixed(2)}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {selectedReturn && (
                  <div className="pos-return-detail">
                    <div className="pos-return-selected">
                      <strong>Venta #{selectedReturn.id}</strong>
                      <button type="button" className="pos-return-back" onClick={() => setSelectedReturn(null)}>← Cambiar venta</button>
                    </div>

                    {selectedReturn.items.map(item => {
                      const remaining = item.quantity - item.returned;
                      const qty = returnQuantities[item.product_id] ?? 0;
                      return (
                        <div className="pos-return-item" key={item.product_id}>
                          <div className="pos-return-item-info">
                            <strong>{item.product_name}</strong>
                            <small>Vendidas: {item.quantity} · Ya devueltas: {item.returned}</small>
                          </div>
                          <div className="pos-return-qty">
                            <button type="button" disabled={qty <= 0} onClick={() => changeReturnQuantity(item.product_id, -1, remaining)}>−</button>
                            <strong>{qty}</strong>
                            <button type="button" disabled={remaining <= 0 || qty >= remaining} onClick={() => changeReturnQuantity(item.product_id, 1, remaining)}>+</button>
                          </div>
                        </div>
                      );
                    })}

                    <input
                      value={returnReason}
                      onChange={e => setReturnReason(e.target.value)}
                      placeholder="Motivo (producto dañado, error de venta...)"
                    />

                    <div className="pos-return-actions">
                      <button type="button" className="button primary" disabled={totalToReturn === 0 || processing} onClick={submitReturn}>
                        {processing ? 'Registrando…' : `Devolver ${totalToReturn} unidad(es)`}
                      </button>
                      <button type="button" className="btn-cancel" onClick={() => setView('sell')}>Cancelar y regresar</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout isAdmin>
      <div className="pos-page">
        <div className="pos-user-bar">
          <span>Atendiendo: <strong>{user.name}</strong> <small>({user.role === 'admin' ? 'Administrador' : 'Cajero'})</small></span>
          <div className="pos-user-bar-actions">
            <button type="button" className="pos-bar-btn" onClick={openReturnPanel}>
              <Icon name="undo" size={16} /> Devoluciones
            </button>
            <button type="button" className="pos-bar-btn" onClick={() => setShowHeld(true)}>
              <Icon name="ticketHold" size={16} /> Tickets guardados {heldTickets.length > 0 && <span className="pos-held-count">{heldTickets.length}</span>}
            </button>
            <button type="button" className="btn-cancel" onClick={logout}>Cerrar sesión</button>
          </div>
        </div>

      {/* CORTE DE CAJA DEL DÍA (HU-14) */}
      <div className="pos-day-summary">
        <div className="pos-kpi">
          <small>Ventas hoy</small>
          <strong>{daySummary?.totals.sales_count ?? 0}</strong>
        </div>
        <div className="pos-kpi">
          <small>Cobrado hoy</small>
          <strong>${Number(daySummary?.totals.total_collected ?? 0).toFixed(2)}</strong>
        </div>
        <div className="pos-kpi kpi-cash">
          <small>Efectivo en caja</small>
          <strong>${Number(daySummary?.cash_expected ?? 0).toFixed(2)}</strong>
        </div>
        <div className="pos-kpi">
          <small>Últimas ventas</small>
          <span className="pos-recent-folios">
            {(daySummary?.recentSales ?? []).map(saleItem => (
              <code key={saleItem.id}>#{saleItem.id}</code>
            ))}
            {!daySummary?.recentSales.length && <small>Sin ventas aún</small>}
          </span>
        </div>
      </div>

      {error && <p className="form-error pos-alert" role="alert">{error}</p>}
      {message && <p className="form-success pos-alert" role="status">{message}</p>}

      <div className="pos-layout">
        {/* BUSCADOR Y PRODUCTOS */}
        <div className="pos-products-panel">
          <div className="pos-search">
            <Icon name="search" size={19} />
            <input
              ref={searchInputRef}
              type="search"
              placeholder="Escanea o busca por nombre o código..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          {/* FILTRO POR CATEGORÍAS */}
          <div className="pos-category-chips">
            <button
              type="button"
              className={selectedCategory === '' ? 'active' : ''}
              onClick={() => setSelectedCategory('')}
            >
              <Icon name="grid" size={15} /> Todos ({products.length})
            </button>
            {categories.map(category => {
              const count = products.filter(p => String(p.category_id) === String(category.id)).length;
              return (
                <button
                  type="button"
                  key={category.id}
                  className={String(selectedCategory) === String(category.id) ? 'active' : ''}
                  onClick={() => setSelectedCategory(category.id)}
                >
                  {category.name} ({count})
                </button>
              );
            })}
          </div>

          <div className="pos-product-grid">
            {filteredProducts.map(product => (
              <button
                type="button"
                key={product.id}
                className="pos-product-card"
                disabled={product.stock < 1}
                onClick={() => addToCart(product)}
              >
                {product.image
                  ? <img src={product.image.startsWith('/') || product.image.startsWith('http') ? product.image : `/${product.image}`} alt={product.name} onError={e => { e.target.style.display = 'none'; }} />
                  : <span className="pos-product-emoji">🍬</span>}
                <strong>{product.name}</strong>
                <small>{product.code}</small>
                <span className="pos-product-price">${Number(product.sale_price).toFixed(2)}</span>
                <small className={product.stock <= product.minimum_stock ? 'pos-stock-low' : ''}>
                  {product.stock < 1 ? 'Sin existencias' : `${product.stock} disp.`}
                </small>
              </button>
            ))}
            {filteredProducts.length === 0 && (
              <p className="pos-empty">No se encontraron productos.</p>
            )}
          </div>
        </div>

        {/* TICKET EN CURSO Y COBRO */}
        <aside className="pos-cart-panel">
          <h2>Ticket en curso</h2>

          <div className="pos-cart-items">
            {cart.length === 0 && <p className="pos-empty">Agrega productos con el buscador.</p>}
            {cart.map(item => (
              <div className="pos-cart-item" key={item.id}>
                <div className="pos-cart-item-info">
                  <strong>{item.name}</strong>
                  <small>${Number(item.sale_price).toFixed(2)} c/u</small>
                </div>
                <div className="pos-cart-item-controls">
                  <button type="button" onClick={() => changeQuantity(item.id, -1)}>−</button>
                  <strong>{item.quantity}</strong>
                  <button type="button" onClick={() => changeQuantity(item.id, 1)}>+</button>
                </div>
                <strong className="pos-cart-item-total">${(item.sale_price * item.quantity).toFixed(2)}</strong>
                <button type="button" className="pos-remove" aria-label={`Quitar ${item.name}`} onClick={() => removeItem(item.id)}>✕</button>
              </div>
            ))}
          </div>

          <div className="pos-total">
            <span>Total</span>
            <strong>${total.toFixed(2)}</strong>
          </div>

          {/* MÉTODO DE PAGO (HU-15) */}
          <div className="pos-payment-methods">
            {PAYMENT_METHODS.map(([value, label, iconName]) => (
              <button
                type="button"
                key={value}
                className={saleForm.method === value ? 'active' : ''}
                onClick={() => setSaleForm(prev => ({ ...prev, method: value }))}
              >
                <Icon name={iconName} size={17} />
                {label}
              </button>
            ))}
          </div>

          {saleForm.method === 'efectivo' && (
            <div className="pos-cash-input">
              <label>Efectivo recibido
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={saleForm.payment}
                  onChange={e => setSaleForm(prev => ({ ...prev, payment: e.target.value }))}
                />
              </label>
              {cashShort && <p className="form-error">El efectivo es menor al total.</p>}
              {change !== null && !cashShort && (
                <div className="pos-change">
                  <span>Cambio a entregar</span>
                  <strong>${change.toFixed(2)}</strong>
                </div>
              )}
            </div>
          )}

          <button className="button primary pos-charge" type="button" disabled={!canCharge || processing} onClick={chargeSale}>
            {processing ? 'Cobrando…' : `Cobrar $${total.toFixed(2)}`}
          </button>

          <button type="button" className="pos-hold-btn" disabled={cart.length === 0} onClick={holdTicket}>
            <Icon name="ticketHold" size={16} /> Guardar para otro cliente
          </button>

          {/* REIMPRESIÓN POR FOLIO (HU-16) */}
          <form className="pos-reprint" onSubmit={reprintTicket}>
            <label>Reimprimir ticket por folio
              <div className="pos-reprint-row">
                <input
                  type="number"
                  min="1"
                  placeholder="Ej. 12"
                  value={folioInput}
                  onChange={e => setFolioInput(e.target.value)}
                  required
                />
                <button type="submit" className="button secondary">Buscar</button>
              </div>
            </label>
          </form>
        </aside>
      </div>

      {/* MODAL DE TICKETS GUARDADOS */}
      {showHeld && (
        <div className="admin-modal-backdrop" onClick={() => setShowHeld(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ margin: 0, display:'flex', alignItems:'center', gap:'8px' }}><Icon name="ticketHold" size={20} /> Tickets guardados</h3>
              <button type="button" className="btn-cancel" style={{ padding: '6px 14px' }} onClick={() => setShowHeld(false)}>Cerrar</button>
            </div>
            {heldTickets.length === 0 ? (
              <p style={{ color: '#666' }}>No hay tickets guardados. Usa “Guardar para otro cliente” para aparcar una venta en curso.</p>
            ) : (
              <div className="pos-held-list">
                {heldTickets.map(ticket => (
                  <div className="pos-held-item" key={ticket.id}>
                    <div className="pos-held-info">
                      <strong>${Number(ticket.total).toFixed(2)}</strong>
                      <small>{ticket.cart.length} producto(s) · {ticket.saved_at ? new Date(ticket.saved_at).toLocaleString('es-MX') : ''}</small>
                      <small>{ticket.cart.map(item => `${item.quantity}× ${item.name}`).join(', ')}</small>
                    </div>
                    <div className="pos-held-actions">
                      <button type="button" className="button primary" onClick={() => openHeldTicket(ticket)}>Abrir</button>
                      <button type="button" className="btn-cancel" onClick={() => discardHeldTicket(ticket)}>Descartar</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL REIMPRESIÓN (HU-16) */}
      {reprintedSale && (
        <div className="admin-modal-backdrop" onClick={() => setReprintedSale(null)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ margin: 0 }}>Ticket #{reprintedSale.id}</h3>
              <button type="button" className="btn-cancel" style={{ padding: '6px 14px' }} onClick={() => setReprintedSale(null)}>Cerrar</button>
            </div>
            <div className="checkout-ticket">
              <div className="ticket-header">
                <img className="ticket-logo" src="/img/logo.png" alt="Dulcería García" />
                <strong>DULCERÍA GARCÍA</strong>
                <small>Sierra de San Bernardino #214</small>
                <small>Cumbres, 20175 Aguascalientes, Ags.</small>
                <small>Tel. (449) 191 5358</small>
                <small>Reimpresión de ticket #{reprintedSale.id}</small>
                <small>Atendió: {reprintedSale.cashier || '—'}</small>
              </div>
              <div className="ticket-body">
                {reprintedSale.items.map(item => (
                  <div className="ticket-line" key={item.product_id}>
                    <span>{item.quantity} × {item.product_name}</span>
                    <strong>${Number(item.line_total).toFixed(2)}</strong>
                  </div>
                ))}
              </div>
              <div className="ticket-totals">
                <div><span>Total</span><strong>${Number(reprintedSale.total).toFixed(2)}</strong></div>
                <div><span>Pago</span><strong>${Number(reprintedSale.payment).toFixed(2)}</strong></div>
                <div className="ticket-change"><span>Cambio</span><strong>${Number(reprintedSale.change_due).toFixed(2)}</strong></div>
              </div>
              <div className="ticket-footer">
                <small>¡Gracias por su compra!</small>
              </div>
            </div>
            <button type="button" className="button primary" style={{ width: '100%', marginTop: '12px' }} onClick={() => window.print()}>
              <Icon name="print" size={16} /> Imprimir
            </button>
          </div>
        </div>
      )}
      </div>
    </SiteLayout>
  );
}

