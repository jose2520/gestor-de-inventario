/**
 * Componentes responsables de la presentación de la tabla de productos.
 * Contiene funciones de render, actualización de estado de paginación
 * y cálculos de estadísticas visibles en pantalla.
 */
import { formatCurrency } from '../utils/formatters.js';
import { PAGE_SIZE } from '../config/api.js';

/**
 * Aplica el estado visual y de deshabilitado a un botón de paginación.
 * @param {HTMLElement} button Botón de paginación.
 * @param {boolean} disabled Indica si el botón debe estar deshabilitado.
 */
export function setButtonState(button, disabled) {
  if (!button) return;
  button.disabled = disabled;
  button.classList.toggle('text-slate-300', disabled);
  button.classList.toggle('text-indigo-600', !disabled);
  button.classList.toggle('cursor-not-allowed', disabled);
  button.classList.toggle('border-slate-100', disabled);
  button.classList.toggle('border-slate-200', !disabled);
  button.classList.toggle('bg-white', !disabled);
  button.classList.toggle('hover:bg-slate-50', !disabled);
}

/**
 * Actualiza los totales del panel superior según la lista visible.
 * @param {Array} items Productos visibles en el listado.
 * @param {Object} elements Referencias DOM de los contadores.
 */
export function updateStats(items, elements) {
  if (!elements) return;

  const total = items.length;
  const value = items.reduce((acc, item) => acc + item.precio * item.stock, 0);
  const lowStock = items.filter(item => item.stock <= 5).length;

  elements.statTotal.textContent = total;
  elements.statValue.textContent = formatCurrency(value);
  elements.statLow.textContent = lowStock;
}

/**
 * Actualiza el texto de paginación en el footer.
 * @param {HTMLElement} paginationInfo Elemento donde se muestra la información.
 * @param {number} start Índice inicial de la página actual.
 * @param {number} end Índice final de la página actual.
 * @param {number} totalCount Total de productos disponibles.
 */
export function updatePaginationInfo(paginationInfo, start, end, totalCount) {
  if (!paginationInfo) return;

  if (totalCount === 0) {
    paginationInfo.textContent = `Mostrando 0 de 0 productos`;
    return;
  }

  paginationInfo.textContent = `Mostrando ${start} a ${end} de ${totalCount} productos`;
}

/**
 * Genera el HTML de una fila de producto para la tabla.
 * @param {Object} product Producto que se mostrará en la fila.
 */
function createProductRow(product) {
  return `
    <tr class="hover:bg-slate-50/30 transition-colors group">
      <td class="px-8 py-6">
        <div class="flex flex-col">
          <span class="font-bold text-slate-900">${product.nombre}</span>
          <span class="text-xs text-slate-400 mt-1 line-clamp-1 max-w-[300px]">${product.descripcion}</span>
        </div>
      </td>
      <td class="px-8 py-6 text-center">
        <span class="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-tight border border-emerald-100">${product.stock} unidades</span>
      </td>
      <td class="px-8 py-6 text-center font-bold text-slate-900">${formatCurrency(product.precio)}</td>
      <td class="px-8 py-6 text-right">
        <div class="flex justify-end gap-3">
          <button type="button" data-action="edit" data-id="${product.id}" class="w-10 h-10 flex items-center justify-center text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all border border-transparent hover:border-indigo-100" title="Editar">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
          <button type="button" data-action="delete" data-id="${product.id}" class="w-10 h-10 flex items-center justify-center text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100" title="Eliminar">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

/**
 * Renderiza la página actual de productos y actualiza el estado de la paginación.
 * @param {Array} items Lista de productos a mostrar.
 * @param {number} currentPage Página actual seleccionada.
 * @param {Object} elements Referencias a elementos DOM necesarios.
 */
export function renderProducts(items, currentPage, elements) {
  elements.inventoryList.innerHTML = '';

  const totalCount = items.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const normalizedPage = Math.min(Math.max(1, currentPage), totalPages);

  if (totalCount === 0) {
    elements.inventoryList.innerHTML = `
      <tr>
        <td colspan="4" class="px-8 py-10 text-center text-slate-500">No hay productos registrados.</td>
      </tr>
    `;
    updateStats(items, elements);
    updatePaginationInfo(elements.paginationInfo, 0, 0, totalCount);
    setButtonState(elements.prevPageButton, true);
    setButtonState(elements.nextPageButton, true);
    return totalPages;
  }

  const startIndex = (normalizedPage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, totalCount);
  const pageItems = items.slice(startIndex, endIndex);

  elements.inventoryList.innerHTML = pageItems.map(createProductRow).join('');

  updateStats(items, elements);
  updatePaginationInfo(elements.paginationInfo, startIndex + 1, endIndex, totalCount);
  setButtonState(elements.prevPageButton, normalizedPage === 1);
  setButtonState(elements.nextPageButton, normalizedPage === totalPages);

  return totalPages;
}
