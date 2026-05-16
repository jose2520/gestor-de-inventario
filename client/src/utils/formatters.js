/**
 * Formatea valores como Pesos Colombianos (sin conversión).
 * Asume que `amount` ya está en COP y solo aplica formato local.
 */
export function formatCurrency(amount) {
  const precio = Number(amount);

  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 2
  }).format(precio);
}
