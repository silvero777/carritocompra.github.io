const productos = [
  { id: 1, nombre: 'Mouse', precio: 50000 },
  { id: 2, nombre: 'Teclado', precio: 85000 },
  { id: 3, nombre: 'Monitor', precio: 320000 },
  { id: 4, nombre: 'Parlantes', precio: 95000 },
  { id: 5, nombre: 'Cámara Web', precio: 120000 },
  { id: 6, nombre: 'Auriculares', precio: 76000 }
];

const carritoKey = 'carrito';
let carrito = [];

const productosContainer = document.getElementById('productos');
const carritoContainer = document.getElementById('carrito');
const totalElement = document.getElementById('total');
const filtroInput = document.getElementById('filtro');
const vaciarCarritoBtn = document.getElementById('vaciarCarrito');
const generarPdfBtn = document.getElementById('generarPdf');

function cargarCarritoDesdeStorage() {
  localStorage.removeItem(carritoKey);
  carrito = [];
}

function guardarCarritoEnStorage() {
  localStorage.setItem(carritoKey, JSON.stringify(carrito));
}

function agregarCarrito(producto) {
  carrito.push(producto);
  guardarCarritoEnStorage();
  renderizarCarrito();
}

function eliminarProducto(id) {
  carrito = carrito.filter(item => item.id !== id);
  guardarCarritoEnStorage();
  renderizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  guardarCarritoEnStorage();
  renderizarCarrito();
}

function calcularTotal() {
  return carrito.reduce((total, item) => total + item.precio, 0);
}

function formatearPrecio(valor) {
  return valor.toLocaleString('es-CO', { style: 'currency', currency: 'COP' });
}

function crearProductoCard(producto) {
  const card = document.createElement('article');
  card.className = 'producto';

  const info = document.createElement('div');
  info.innerHTML = `<strong>${producto.nombre}</strong><br><small>ID ${producto.id}</small>`;

  const precio = document.createElement('div');
  precio.textContent = formatearPrecio(producto.precio);

  const btn = document.createElement('button');
  btn.textContent = 'Agregar al carrito';
  btn.addEventListener('click', () => agregarCarrito(producto));

  card.append(info, precio, btn);
  return card;
}

function renderizarProductos(productosFiltrados) {
  productosContainer.innerHTML = '';
  if (productosFiltrados.length === 0) {
    productosContainer.innerHTML = '<p>No se encontraron productos.</p>';
    return;
  }

  productosFiltrados.forEach(producto => {
    productosContainer.appendChild(crearProductoCard(producto));
  });
}

function renderizarCarrito() {
  carritoContainer.innerHTML = '';
  if (carrito.length === 0) {
    carritoContainer.innerHTML = '<p>El carrito está vacío.</p>';
  } else {
    carrito.forEach(item => {
      const itemCarrito = document.createElement('article');
      itemCarrito.className = 'item-carrito';

      const info = document.createElement('div');
      info.innerHTML = `<strong>${item.nombre}</strong><br><small>ID ${item.id}</small>`;

      const precio = document.createElement('div');
      precio.textContent = formatearPrecio(item.precio);

      const btnEliminar = document.createElement('button');
      btnEliminar.textContent = 'Eliminar';
      btnEliminar.addEventListener('click', () => eliminarProducto(item.id));

      itemCarrito.append(info, precio, btnEliminar);
      carritoContainer.appendChild(itemCarrito);
    });
  }

  totalElement.textContent = formatearPrecio(calcularTotal());
}

function filtrarProductos() {
  const termino = filtroInput.value.trim().toLowerCase();
  const filtrados = productos.filter(producto =>
    producto.nombre.toLowerCase().includes(termino)
  );
  renderizarProductos(filtrados);
}

function generarComprobantePdf() {
  if (carrito.length === 0) {
    alert('El carrito está vacío. Agrega productos antes de generar el comprobante.');
    return;
  }

  const jsPDFLib = window.jspdf?.jsPDF || window.jsPDF || window.jspdf?.default;
  if (!jsPDFLib) {
    alert('No se pudo cargar la librería jsPDF. Revisa la conexión o recarga la página.');
    return;
  }

  const doc = new jsPDFLib();
  const fecha = new Date().toLocaleString('es-CO');

  doc.setFontSize(18);
  doc.text('Comprobante de compra', 14, 22);
  doc.setFontSize(11);
  doc.text(`Fecha: ${fecha}`, 14, 32);
  doc.text(`Total: ${formatearPrecio(calcularTotal())}`, 14, 40);

  doc.setFontSize(12);
  doc.text('Productos:', 14, 52);

  let y = 60;
  carrito.forEach((item, index) => {
    doc.text(`${index + 1}. ${item.nombre} - ${formatearPrecio(item.precio)}`, 14, y);
    y += 8;
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  });

  doc.save('comprobante-de-compra.pdf');
}

filtroInput.addEventListener('input', filtrarProductos);
vaciarCarritoBtn.addEventListener('click', vaciarCarrito);
generarPdfBtn.addEventListener('click', generarComprobantePdf);

cargarCarritoDesdeStorage();
renderizarProductos(productos);
renderizarCarrito();
