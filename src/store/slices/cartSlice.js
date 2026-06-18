import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    paymentMethod: 'Cash',
    customerId: 'cust-walk-in'
  },
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ ...product, quantity: 1, discountPercent: 0 });
      }
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload;
      const item = state.items.find((cartItem) => cartItem.id === id);
      if (item) item.quantity = Math.max(Number(quantity) || 1, 1);
    },
    updateItemDiscount(state, action) {
      const { id, discountPercent } = action.payload;
      const item = state.items.find((cartItem) => cartItem.id === id);
      if (item) {
        item.discountPercent = Math.min(Math.max(Number(discountPercent) || 0, 0), 100);
      }
    },
    incrementItem(state, action) {
      const item = state.items.find((cartItem) => cartItem.id === action.payload);
      if (item) item.quantity += 1;
    },
    decrementItem(state, action) {
      const item = state.items.find((cartItem) => cartItem.id === action.payload);
      if (item) item.quantity = Math.max(item.quantity - 1, 1);
    },
    setPaymentMethod(state, action) {
      state.paymentMethod = action.payload;
    },
    setCustomerId(state, action) {
      state.customerId = action.payload;
    },
    clearCart(state) {
      state.items = [];
      state.paymentMethod = 'Cash';
      state.customerId = 'cust-walk-in';
    }
  }
});

export const {
  addToCart,
  clearCart,
  decrementItem,
  incrementItem,
  removeFromCart,
  setCustomerId,
  setPaymentMethod,
  updateItemDiscount,
  updateQuantity
} = cartSlice.actions;
export default cartSlice.reducer;
