import { api, buildSearchParams } from './api.js';

export const productService = {
  async list(filters = {}) {
    const { data } = await api.get('/products', { params: buildSearchParams(filters) });
    return data;
  },
  async get(id) {
    const { data } = await api.get(`/products/${id}`);
    return data;
  },
  async create(product) {
    const { data } = await api.post('/products', product);
    return data;
  },
  async update(product) {
    const { data } = await api.put(`/products/${product.id}`, product);
    return data;
  },
  async remove(id) {
    await api.delete(`/products/${id}`);
    return id;
  },
  async search(term) {
    const products = await this.list();
    const value = term.trim().toLowerCase();
    return products.filter((product) =>
      [product.name, product.sku, product.barcode, product.brand, product.category]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(value))
    );
  },
  async findByBarcode(barcode) {
    const { data } = await api.get('/products', { params: { barcode } });
    return data[0] || null;
  }
};
