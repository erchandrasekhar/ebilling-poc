import { api } from './api.js';

export const inventoryService = {
  async movements() {
    const { data } = await api.get('/stockMovements');
    return data;
  },
  async createMovement(movement) {
    const { data } = await api.post('/stockMovements', movement);
    return data;
  }
};
