import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { invoiceService } from '../../services/invoiceService.js';

export const fetchInvoices = createAsyncThunk('invoices/fetchInvoices', invoiceService.list);
export const createInvoice = createAsyncThunk('invoices/createInvoice', invoiceService.create);

const invoicesSlice = createSlice({
  name: 'invoices',
  initialState: {
    items: [],
    status: 'idle'
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvoices.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(createInvoice.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      });
  }
});

export default invoicesSlice.reducer;
