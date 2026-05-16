import './styles/globals.css';
import { ProductService } from './services/productService.js';
import { renderProducts } from './components/productDOM.js';
import { inicializarPDF } from './utils/pdf.js';
import { PAGE_SIZE } from './config/api.js';

/**
 * Referencias a elementos DOM usados en la interfaz.
 * Estas referencias se reutilizan en las funciones de renderizado
 * y en los manejadores de eventos.
 */
const elements = {
  productForm: document.getElementById('product-form'),
  productSubmitButton: document.getElementById('product-form')?.querySelector('button[type="submit"]'),
  btnCancel: document.getElementById('btn-cancel'),
  btnExportPdf: document.getElementById('btn-export-pdf'),
  nombreInput: document.getElementById('nombre'),
  precioInput: document.getElementById('precio'),
  stockInput: document.getElementById('stock'),
  descripcionInput: document.getElementById('descripcion'),
  inventoryList: document.getElementById('inventory-list'),
  statTotal: document.getElementById('stat-total'),
  statValue: document.getElementById('stat-value'),
  statLow: document.getElementById('stat-low'),
  paginationInfo: document.getElementById('pagination-info'),
  prevPageButton: document.getElementById('prev-page'),
  nextPageButton: document.getElementById('next-page'),
  formTitle: document.getElementById('form-title'),
  searchInput: document.querySelector('input[placeholder="Buscar en el catálogo..."]')
};

/**
 * Estado global de la aplicación.
 */
const state = {
  products: [],
  filteredProducts: [],
  currentPage: 1,
  editingId: null
};

/**
 * Devuelve la lista actual de productos que se debe mostrar,
 * priorizando el filtro si hay una búsqueda activa.
 */
function getCurrentProductList() {
  return state.filteredProducts.length ? state.filteredProducts : state.products;
}

/**
 * Llama al renderizado de la lista y ajusta la página actual
 * si la página seleccionada queda fuera del rango válido.
 */
function callRender() {
  const currentList = getCurrentProductList();
  const totalPages = renderProducts(currentList, state.currentPage, elements);
  state.currentPage = Math.max(1, Math.min(state.currentPage, totalPages));
}

/**
 * Consulta los productos del backend y actualiza el estado local.
 */
async function fetchProducts() {
  try {
    state.products = await ProductService.getAll();
    state.filteredProducts = [];
    state.currentPage = 1;
    callRender();
  } catch (error) {
    console.error('Error al cargar productos:', error);
  }
}

/**
 * Restablece el formulario a su estado inicial para crear un nuevo producto.
 */
function resetForm() {
  state.editingId = null;
  if (elements.formTitle) {
    elements.formTitle.textContent = 'Detalles del Producto';
  }
  elements.productForm?.reset();
  if (elements.productSubmitButton) {
    elements.productSubmitButton.textContent = 'Guardar Producto';
  }
}

/**
 * Controla el envío del formulario para crear o editar productos.
 * Valida los campos principales y llama al servicio correspondiente.
 */
async function handleSubmit(event) {
  event.preventDefault();

  const nombre = elements.nombreInput.value.trim();
  const precio = parseFloat(elements.precioInput.value);
  const stock = parseInt(elements.stockInput.value, 10);
  const descripcion = elements.descripcionInput.value.trim();

  if (!nombre || Number.isNaN(precio) || Number.isNaN(stock)) {
    alert('Por favor completa el nombre, precio y stock.');
    return;
  }

  const productData = { nombre, precio, stock, descripcion };

  try {
    if (state.editingId) {
      await ProductService.update(state.editingId, productData);
    } else {
      await ProductService.create(productData);
    }
    await fetchProducts();
    resetForm();
  } catch (error) {
    console.error('Error al guardar el producto:', error);
  }
}

/**
 * Maneja las acciones de editar y eliminar desde la lista de productos.
 */
function handleActions(event) {
  const button = event.target.closest('button');
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;
  if (!action || !id) return;

  if (action === 'edit') {
    const product = getCurrentProductList().find(item => String(item.id) === String(id));
    if (!product) return;

    state.editingId = product.id;
    elements.nombreInput.value = product.nombre;
    elements.precioInput.value = product.precio;
    elements.stockInput.value = product.stock;
    elements.descripcionInput.value = product.descripcion;
    if (elements.formTitle) {
      elements.formTitle.textContent = 'Editar Producto';
    }
    if (elements.productSubmitButton) {
      elements.productSubmitButton.textContent = 'Actualizar Producto';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (action === 'delete') {
    if (!confirm('¿Estás seguro que deseas eliminar este producto?')) return;
    ProductService.delete(id)
      .then(() => fetchProducts())
      .catch(error => console.error('Error al eliminar producto:', error));
  }
}

/**
 * Filtra productos por nombre o descripción según el texto ingresado.
 */
function filterProducts(event) {
  const query = event.target.value.toLowerCase().trim();
  state.filteredProducts = state.products.filter(product =>
    product.nombre.toLowerCase().includes(query) ||
    product.descripcion.toLowerCase().includes(query)
  );
  state.currentPage = 1;
  callRender();
}

/**
 * Cambia la página de resultados hacia adelante o atrás.
 */
function changePage(direction) {
  const currentList = getCurrentProductList();
  const totalPages = Math.max(1, Math.ceil(currentList.length / PAGE_SIZE));
  state.currentPage = Math.min(Math.max(1, state.currentPage + direction), totalPages);
  callRender();
}

// Configura los escuchadores de eventos solo si los elementos existen.
if (elements.productForm) {
  elements.productForm.addEventListener('submit', handleSubmit);
}
if (elements.btnCancel) {
  elements.btnCancel.addEventListener('click', resetForm);
}
if (elements.inventoryList) {
  elements.inventoryList.addEventListener('click', handleActions);
}
if (elements.searchInput) {
  elements.searchInput.addEventListener('input', filterProducts);
}
if (elements.prevPageButton) {
  elements.prevPageButton.addEventListener('click', () => changePage(-1));
}
if (elements.nextPageButton) {
  elements.nextPageButton.addEventListener('click', () => changePage(1));
}
if (elements.btnExportPdf) {
  inicializarPDF(elements.btnExportPdf, getCurrentProductList);
}

// Carga inicial de productos al arrancar la aplicación.
fetchProducts();
