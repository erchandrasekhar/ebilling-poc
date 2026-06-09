import { Grid, Paper, Stack, Typography } from '@mui/material';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import MetricCard from '../../components/common/MetricCard.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { fetchInvoices } from '../../store/slices/invoicesSlice.js';
import { fetchProducts } from '../../store/slices/productsSlice.js';
import { formatCurrency } from '../../utils/billing.js';

export default function ReportsPage() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);
  const invoices = useSelector((state) => state.invoices.items);

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchInvoices());
  }, [dispatch]);

  const salesTotal = invoices.reduce((sum, invoice) => sum + invoice.grandTotal, 0);
  const lowStock = products.filter((product) => product.stock <= product.minStock);
  const stockValue = products.reduce((sum, product) => sum + product.stock * product.purchasePrice, 0);
  const productSales = products.map((product) => ({
    name: product.name,
    qty: invoices.flatMap((invoice) => invoice.items).filter((item) => item.id === product.id).reduce((sum, item) => sum + item.quantity, 0)
  }));

  return (
    <>
      <PageHeader title="Reports" subtitle="Sales, low stock, current stock, and product-wise sales summaries." />
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}><MetricCard label="Total Sales" value={formatCurrency(salesTotal)} /></Grid>
        <Grid item xs={12} md={4}><MetricCard label="Inventory Value" value={formatCurrency(stockValue)} tone="secondary" /></Grid>
        <Grid item xs={12} md={4}><MetricCard label="Low Stock Items" value={lowStock.length} tone="warning" /></Grid>
        <Grid item xs={12} lg={8}>
          <Paper variant="outlined" sx={{ p: 2, height: 360 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Product Wise Sales</Typography>
            <ResponsiveContainer>
              <BarChart data={productSales}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip />
                <Bar dataKey="qty" fill="#146C94" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Low Stock</Typography>
            <Stack spacing={1}>
              {lowStock.map((product) => (
                <Stack key={product.id} direction="row" justifyContent="space-between">
                  <Typography>{product.name}</Typography>
                  <Typography>{product.stock} / min {product.minStock}</Typography>
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}
