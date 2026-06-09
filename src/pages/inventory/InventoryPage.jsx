import { Add } from '@mui/icons-material';
import { Box, Button, Grid, MenuItem, Paper, Stack, TextField } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/common/PageHeader.jsx';
import { createMovement, fetchMovements } from '../../store/slices/inventorySlice.js';
import { fetchProducts, updateProduct } from '../../store/slices/productsSlice.js';

export default function InventoryPage() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);
  const movements = useSelector((state) => state.inventory.movements);
  const [movement, setMovement] = useState({ productId: '', type: 'IN', quantity: 1, reason: 'Purchase' });

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchMovements());
  }, [dispatch]);

  const rows = useMemo(
    () => movements.map((item) => ({ ...item, productName: products.find((product) => product.id === item.productId)?.name || item.productId })),
    [movements, products]
  );

  async function saveMovement(event) {
    event.preventDefault();
    const product = products.find((item) => item.id === movement.productId);
    if (!product) return;
    const quantity = Number(movement.quantity) || 0;
    const nextStock = movement.type === 'OUT' ? product.stock - quantity : product.stock + quantity;
    await dispatch(createMovement({ ...movement, id: crypto.randomUUID(), quantity, date: new Date().toISOString() })).unwrap();
    await dispatch(updateProduct({ ...product, stock: Math.max(nextStock, 0) })).unwrap();
    setMovement({ productId: '', type: 'IN', quantity: 1, reason: 'Purchase' });
  }

  const columns = [
    { field: 'date', headerName: 'Date', flex: 1, minWidth: 180, valueFormatter: (value) => new Date(value).toLocaleString() },
    { field: 'productName', headerName: 'Product', flex: 1.2, minWidth: 180 },
    { field: 'type', headerName: 'Type', width: 100 },
    { field: 'quantity', headerName: 'Qty', width: 100 },
    { field: 'reason', headerName: 'Reason', flex: 1, minWidth: 160 }
  ];

  return (
    <>
      <PageHeader title="Inventory" subtitle="Track stock in, stock out, adjustments, and low-stock products." />
      <Paper component="form" variant="outlined" sx={{ p: 2, mb: 2 }} onSubmit={saveMovement}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField select fullWidth label="Product" value={movement.productId} onChange={(event) => setMovement({ ...movement, productId: event.target.value })}>
              {products.map((product) => <MenuItem key={product.id} value={product.id}>{product.name} · Stock {product.stock}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField select fullWidth label="Type" value={movement.type} onChange={(event) => setMovement({ ...movement, type: event.target.value })}>
              {['IN', 'OUT', 'ADJUSTMENT'].map((type) => <MenuItem key={type} value={type}>{type}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField fullWidth type="number" label="Quantity" value={movement.quantity} onChange={(event) => setMovement({ ...movement, quantity: event.target.value })} />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField fullWidth label="Reason" value={movement.reason} onChange={(event) => setMovement({ ...movement, reason: event.target.value })} />
          </Grid>
          <Grid item xs={12} md={1}>
            <Button type="submit" variant="contained" startIcon={<Add />} fullWidth sx={{ height: '100%' }}>Save</Button>
          </Grid>
        </Grid>
      </Paper>
      <Stack spacing={2}>
        <Box sx={{ height: 500 }}>
          <DataGrid rows={rows} columns={columns} disableRowSelectionOnClick />
        </Box>
      </Stack>
    </>
  );
}
