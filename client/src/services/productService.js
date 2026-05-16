import axios from 'axios';
import { API_BASE } from '../config/api.js';

/**
 * Servicio de productos que centraliza las llamadas al backend.
 */
export const ProductService = {
  /**
   * Obtiene todos los productos registrados.
   * Devuelve un array vacío si la respuesta no contiene una lista válida.
   */
  async getAll() {
    const response = await axios.get(`${API_BASE}/productos`);
    return Array.isArray(response.data) ? response.data : [];
  },

  /**
   * Crea un nuevo producto en el backend.
   * @param {Object} productData Los datos del producto a crear.
   */
  async create(productData) {
    return await axios.post(`${API_BASE}/productos`, productData);
  },

  /**
   * Actualiza un producto existente según su id.
   * @param {string|number} id Identificador del producto.
   * @param {Object} productData Datos actualizados del producto.
   */
  async update(id, productData) {
    return await axios.put(`${API_BASE}/productos/${id}`, productData);
  },

  /**
   * Elimina un producto por su id.
   * @param {string|number} id Identificador del producto.
   */
  async delete(id) {
    return await axios.delete(`${API_BASE}/productos/${id}`);
  }
};
