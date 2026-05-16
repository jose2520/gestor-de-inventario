/**
 * Utilidades para generar un reporte imprimible del inventario.
 * El HTML se construye en una nueva ventana y se envía a la impresora.
 */
import { formatCurrency } from './formatters.js';

/**
 * Construye las filas de la tabla con los datos de cada producto.
 * @param {Array} products Lista de productos a exportar.
 */
function buildTableRows(products) {
  return products
    .map((product, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${product.nombre}</td>
        <td>${product.descripcion || '-'}</td>
        <td>${product.stock}</td>
        <td>${formatCurrency(product.precio)}</td>
      </tr>
    `)
    .join('');
}

/**
 * Genera el HTML completo para la vista de impresión.
 * Incluye los datos del inventario, totales y estilos.
 * @param {Array} products Lista de productos a exportar.
 */
function buildPrintHtml(products) {
  const date = new Date().toLocaleString('es-ES');
  const rows = buildTableRows(products);
  const totalValue = products.reduce((sum, item) => sum + item.precio * item.stock, 0);

  return `
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>Reporte de Inventario</title>
        <style>
          body { font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 15px; color: #0f172a; background: #f8fafc; }
          .page { background: #ffffff; border-radius: 18px; padding: 20px; box-shadow: 0 12px 48px rgba(15, 23, 42, 0.10); }
          .header { display: flex; align-items: center; gap: 11px; margin-bottom: 16px; }
          .brand-icon { width: 36px; height: 36px; background: #4338ca; border-radius: 11px; display: grid; place-items: center; box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.10); }
          .brand-icon svg { width: 18px; height: 18px; color: #ffffff; }
          .brand-title h1 { margin: 0; font-size: 18px; font-weight: 900; letter-spacing: -0.03em; }
          .brand-title p { margin: 4px 0 0; font-size: 8px; text-transform: uppercase; letter-spacing: 0.12em; color: #6366f1; font-weight: 800; }
          .meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
          .meta-card { flex: 1; min-width: 115px; background: #eef2ff; border: 1px solid #e0e7ff; border-radius: 11px; padding: 10px 11px; }
          .meta-card strong { display: block; font-size: 14px; color: #0f172a; margin-bottom: 4px; }
          .meta-card span { font-size: 9px; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; }
          table { width: 100%; border-collapse: collapse; margin-top: 18px; background: #ffffff; }
          th, td { padding: 9px 10px; border-bottom: 1px solid #e2e8f0; }
          th { text-align: left; background: #eef2ff; color: #1e3a8a; font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
          td { font-size: 10px; color: #334155; }
          tbody tr:hover { background: rgba(59, 130, 246, 0.04); }
          tfoot td { padding-top: 10px; font-weight: 700; }
          .footer { margin-top: 18px; font-size: 9px; color: #64748b; }
          @media print {
            body { background: #ffffff; padding: 0; }
            .page { box-shadow: none; border-radius: 0; padding: 10px; }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <div class="brand-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 2C4.895 2 4 2.895 4 4v16c0 1.105.895 2 2 2h12c1.105 0 2-.895 2-2V8l-6-6H6zm7 1.5L18.5 9H13V3.5zM8 11h8v2H8v-2zm0 4h4v2H8v-2z" />
              </svg>
            </div>
            <div class="brand-title">
              <h1>StockMaster</h1>
              <p>Gestión de Inventario</p>
            </div>
          </div>

          <div class="meta">
            <div class="meta-card">
              <strong>${products.length}</strong>
              <span>Total productos</span>
            </div>
            <div class="meta-card">
              <strong>${formatCurrency(totalValue)}</strong>
              <span>Valor inventario</span>
            </div>
            <div class="meta-card">
              <strong>${date}</strong>
              <span>Fecha de exportación</span>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Producto</th>
                <th>Descripción</th>
                <th>Stock</th>
                <th>Precio unitario</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3"></td>
                <td>Total</td>
                <td>${formatCurrency(totalValue)}</td>
              </tr>
            </tfoot>
          </table>

          <p class="footer">Reporte generado por StockMaster. Revisa los valores antes de archivar o compartir.</p>
        </div>
        <script>
          window.onload = function() {
            window.print();
            setTimeout(() => window.close(), 250);
          };
        </script>
      </body>
    </html>
  `;
}

/**
 * Abre una nueva ventana con el HTML de impresión generado
 * y lanza la acción de impresión.
 * @param {Array} products Productos a exportar.
 */
export function exportProductsToPdf(products) {
  const exportWindow = window.open('', '_blank');
  if (!exportWindow) {
    alert('No se pudo abrir la ventana para exportar el PDF. Revisa el bloqueador de ventanas emergentes.');
    return;
  }

  exportWindow.document.open();
  exportWindow.document.write(buildPrintHtml(products));
  exportWindow.document.close();
}

/**
 * Vincula el botón de exportar con la función que obtiene la lista actual de productos.
 * @param {HTMLElement} button Botón que dispara la exportación.
 * @param {Function} getProducts Función que devuelve los productos visibles.
 */
export function inicializarPDF(button, getProducts) {
  if (!button || typeof getProducts !== 'function') return;

  button.addEventListener('click', () => {
    const products = getProducts();
    exportProductsToPdf(products);
  });
}
