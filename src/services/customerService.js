import { api } from './api.js';

export const customerService = {
  async list() {
    const { data } = await api.get('/customers');
    return data;
  },
  async create(customer) {
    const { data } = await api.post('/customers', customer);
    return data;
  },
  async update(customer) {
    const { data } = await api.put(`/customers/${customer.id}`, customer);
    return data;
  },
  async remove(id) {
    await api.delete(`/customers/${id}`);
    return id;
  }
};
