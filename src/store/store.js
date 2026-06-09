import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './slices/cartSlice.js';
import customersReducer from './slices/customersSlice.js';
import inventoryReducer from './slices/inventorySlice.js';
import invoicesReducer from './slices/invoicesSlice.js';
import productsReducer from './slices/productsSlice.js';

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    customers: customersReducer,
    invoices: invoicesReducer,
    inventory: inventoryReducer
  }
});
