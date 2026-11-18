document.addEventListener('DOMContentLoaded', () => {
    // Cargar el carrito desde localStorage (compatible con el formato antiguo)
    const carrito = (JSON.parse(localStorage.getItem('carrito')) || []).map(p => ({
        nombre: p.nombre,
        precio: p.precio,
        imagen: p.imagen || null,
        cantidad: p.cantidad || 1
    }));

    // Catálogo persistente nombre -> imagen, alimentado por cada página visitada
    construirCatalogoImagenes();
    // Recuperar imágenes faltantes desde el catálogo
    carrito.forEach(p => { p.imagen = p.imagen || obtenerImagenCatalogo(p.nombre); });

    actualizarCarrito(carrito);

    // Agregar evento a los botones de "Añadir al carro"
    document.querySelectorAll('.carro').forEach(button => {
        button.addEventListener('click', e => {
            e.preventDefault();
            const preview = button.closest('.preview');
            const nombreProducto = preview.querySelector('h3').innerText.trim();
            const precioProducto = parseFloat(preview.querySelector('.precio').innerText.replace('$', ''));
            const imagenProducto = preview.querySelector('img')?.getAttribute('src') || null;

            // Si el producto ya está en el carrito, solo aumenta la cantidad
            const existente = carrito.find(p => p.nombre === nombreProducto);
            if (existente) {
                existente.cantidad++;
                if (!existente.imagen && imagenProducto) existente.imagen = imagenProducto;
            } else {
                carrito.push({ nombre: nombreProducto, precio: precioProducto, imagen: imagenProducto, cantidad: 1 });
            }

            guardarYActualizar(carrito);
        });
    });

    // Evento para cerrar el carrito
    document.getElementById('cerrar-carrito').addEventListener('click', () => {
        document.querySelector('.carrito-compra').classList.remove('mostrar');
    });
});

function guardarYActualizar(carrito) {
    localStorage.setItem('carrito', JSON.stringify(carrito));
    actualizarCarrito(carrito);
}

// Catálogo persistente de imágenes: recorre las tarjetas de la página actual
// y guarda nombre -> ruta de imagen en localStorage. Así el carrito siempre
// puede mostrar la foto, sin importar en qué página se abra.
function construirCatalogoImagenes() {
    const catalogo = JSON.parse(localStorage.getItem('catalogo-imagenes')) || {};
    const normalizar = s => s.replace(/\s+/g, ' ').trim().toLowerCase();
    document.querySelectorAll('.product, .producto').forEach(card => {
        const titulo = card.querySelector('h3, h1');
        const img = card.querySelector('img');
        if (titulo && img?.getAttribute('src')) {
            catalogo[normalizar(titulo.innerText)] = img.getAttribute('src');
        }
    });
    localStorage.setItem('catalogo-imagenes', JSON.stringify(catalogo));
}

function obtenerImagenCatalogo(nombre) {
    const catalogo = JSON.parse(localStorage.getItem('catalogo-imagenes')) || {};
    return catalogo[nombre.replace(/\s+/g, ' ').trim().toLowerCase()] || null;
}

// Busca la imagen del producto entre las tarjetas de la página actual
function buscarImagen(nombre) {
    const normalizar = s => s.replace(/\s+/g, ' ').trim().toLowerCase();
    const tarjeta = [...document.querySelectorAll('.product, .producto')].find(card =>
        [...card.querySelectorAll('h3, h1')].some(h => normalizar(h.innerText) === normalizar(nombre))
    );
    return tarjeta?.querySelector('img')?.getAttribute('src') || null;
}

function actualizarCarrito(carrito) {
    const itemsCarrito = document.querySelector('.items-carrito');
    itemsCarrito.innerHTML = ''; // Limpiar el contenido actual

    let subtotal = 0;
    let unidades = 0;

    carrito.forEach((producto, index) => {
        const item = document.createElement('div');
        item.classList.add('item-carrito');

        const imagen = producto.imagen || buscarImagen(producto.nombre) || obtenerImagenCatalogo(producto.nombre);
        if (imagen) producto.imagen = imagen;

        item.innerHTML = `
            <div class="item-imagen">
                ${imagen
                    ? `<img src="${imagen}" alt="${producto.nombre}">`
                    : `<span class="item-imagen-fallback">🍬</span>`}
            </div>
            <div class="item-info">
                <p class="item-nombre">${producto.nombre}</p>
                <p class="item-precio-unit">$${producto.precio.toFixed(2)} c/u</p>
            </div>
            <div class="item-controles">
                <button class="item-btn item-menos" data-index="${index}" aria-label="Quitar uno">−</button>
                <span class="item-cantidad">${producto.cantidad}</span>
                <button class="item-btn item-mas" data-index="${index}" aria-label="Agregar uno">+</button>
                <button class="item-btn item-eliminar" data-index="${index}" aria-label="Eliminar producto">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" width="13" height="13"><path d="M18 6l-12 12"/><path d="M6 6l12 12"/></svg>
                </button>
            </div>
        `;
        itemsCarrito.appendChild(item);

        subtotal += producto.precio * producto.cantidad;
        unidades += producto.cantidad;
    });

    // Actualizar el subtotal
    document.getElementById('total-carrito').innerText = `$${subtotal.toFixed(2)}`;

    // Actualizar el contador de productos en el ícono del carrito
    const contador = document.querySelector('.contador-carrito');
    if (contador) {
        contador.textContent = unidades;
        contador.classList.toggle('visible', unidades > 0);
    }

    // Botones −, + y ✕ de cada item
    itemsCarrito.querySelectorAll('.item-menos').forEach(button => {
        button.addEventListener('click', e => {
            e.stopPropagation();
            const i = button.getAttribute('data-index');
            carrito[i].cantidad--;
            if (carrito[i].cantidad <= 0) carrito.splice(i, 1);
            guardarYActualizar(carrito);
        });
    });
    itemsCarrito.querySelectorAll('.item-mas').forEach(button => {
        button.addEventListener('click', e => {
            e.stopPropagation(); // Evita que el clic se tome como "fuera del carrito"
            carrito[button.getAttribute('data-index')].cantidad++;
            guardarYActualizar(carrito);
        });
    });
    itemsCarrito.querySelectorAll('.item-eliminar').forEach(button => {
        button.addEventListener('click', e => {
            e.stopPropagation();
            carrito.splice(button.getAttribute('data-index'), 1);
            guardarYActualizar(carrito);
        });
    });
}
