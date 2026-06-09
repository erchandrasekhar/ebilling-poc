import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { inventoryService } from '../../services/inventoryService.js';

export const fetchMovements = createAsyncThunk('inventory/fetchMovements', inventoryService.movements);
export const createMovement = createAsyncThunk('inventory/createMovement', inventoryService.createMovement);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState: {
    movements: [],
    status: 'idle'
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovements.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.movements = action.payload;
      })
      .addCase(createMovement.fulfilled, (state, action) => {
        state.movements.unshift(action.payload);
      });
  }
});

export default inventorySlice.reducer;
