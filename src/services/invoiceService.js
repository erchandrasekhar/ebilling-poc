import { api } from './api.js';

export const invoiceService = {
  async list() {
    const { data } = await api.get('/invoices');
    return data;
  },
  async create(invoice) {
    const { data } = await api.post('/invoices', invoice);
    return data;
  }
};
