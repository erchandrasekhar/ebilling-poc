import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { productService } from '../../services/productService.js';

export const fetchProducts = createAsyncThunk('products/fetchProducts', productService.list);
export const createProduct = createAsyncThunk('products/createProduct', productService.create);
export const updateProduct = createAsyncThunk('products/updateProduct', productService.update);
export const deleteProduct = createAsyncThunk('products/deleteProduct', productService.remove);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    status: 'idle',
    error: null
  },
  reducers: {
    reduceStock(state, action) {
      action.payload.forEach((cartItem) => {
        const product = state.items.find((item) => item.id === cartItem.id);
        if (product) product.stock = Math.max(product.stock - cartItem.quantity, 0);
      });
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      });
  }
});

export const { reduceStock } = productsSlice.actions;
export default productsSlice.reducer;
