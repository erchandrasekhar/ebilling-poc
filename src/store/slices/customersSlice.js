import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { customerService } from '../../services/customerService.js';

export const fetchCustomers = createAsyncThunk('customers/fetchCustomers', customerService.list);
export const createCustomer = createAsyncThunk('customers/createCustomer', customerService.create);
export const updateCustomer = createAsyncThunk('customers/updateCustomer', customerService.update);
export const deleteCustomer = createAsyncThunk('customers/deleteCustomer', customerService.remove);

const customersSlice = createSlice({
  name: 'customers',
  initialState: {
    items: [],
    status: 'idle'
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomers.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(createCustomer.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      .addCase(updateCustomer.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(deleteCustomer.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
      });
  }
});

export default customersSlice.reducer;
