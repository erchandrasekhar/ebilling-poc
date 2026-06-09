import { Inventory2, PointOfSale, ReportProblem, Storefront } from '@mui/icons-material';
import { Box, Grid, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import MetricCard from '../../components/common/MetricCard.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { fetchInvoices } from '../../store/slices/invoicesSlice.js';
import { fetchProducts } from '../../store/slices/productsSlice.js';
import { formatCurrency } from '../../utils/billing.js';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.products.items);
  const invoices = useSelector((state) => state.invoices.items);

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchInvoices());
  }, [dispatch]);

  const today = new Date().toDateString();
  const metrics = useMemo(() => {
    const todaySales = invoices
      .filter((invoice) => new Date(invoice.createdAt).toDateString() === today)
      .reduce((sum, invoice) => sum + invoice.grandTotal, 0);
    const monthlySales = invoices
      .filter((invoice) => new Date(invoice.createdAt).getMonth() === new Date().getMonth())
      .reduce((sum, invoice) => sum + invoice.grandTotal, 0);
    const inventoryValue = products.reduce((sum, product) => sum + product.purchasePrice * product.stock, 0);
    const lowStock = products.filter((product) => product.stock <= product.minStock);
    return { todaySales, monthlySales, inventoryValue, lowStock };
  }, [invoices, products, today]);

  const salesTrend = invoices.slice(-7).map((invoice) => ({
    name: invoice.invoiceNo.slice(-6),
    sales: invoice.grandTotal
  }));

  const topProducts = products
    .map((product) => ({
      name: product.name,
      stock: product.stock
    }))
    .slice(0, 6);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Sales, inventory health, low stock alerts, and recent bills." />
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} lg={2.4}><MetricCard label="Today's Sales" value={formatCurrency(metrics.todaySales)} icon={<PointOfSale />} /></Grid>
        <Grid item xs={12} sm={6} lg={2.4}><MetricCard label="Monthly Sales" value={formatCurrency(metrics.monthlySales)} icon={<Storefront />} tone="secondary" /></Grid>
        <Grid item xs={12} sm={6} lg={2.4}><MetricCard label="Products" value={products.length} icon={<Inventory2 />} tone="success" /></Grid>
        <Grid item xs={12} sm={6} lg={2.4}><MetricCard label="Inventory Value" value={formatCurrency(metrics.inventoryValue)} icon={<Inventory2 />} tone="warning" /></Grid>
        <Grid item xs={12} sm={6} lg={2.4}><MetricCard label="Low Stock" value={metrics.lowStock.length} icon={<ReportProblem />} tone="error" /></Grid>
        <Grid item xs={12} lg={7}>
          <Paper variant="outlined" sx={{ p: 2, height: 340 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Sales Trend</Typography>
            <ResponsiveContainer>
              <LineChart data={salesTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Line type="monotone" dataKey="sales" stroke="#146C94" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} lg={5}>
          <Paper variant="outlined" sx={{ p: 2, height: 340 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>Top Products by Stock</Typography>
            <ResponsiveContainer>
              <BarChart data={topProducts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip />
                <Bar dataKey="stock" fill="#B85C38" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} lg={7}>
          <Paper variant="outlined" sx={{ p: 2, overflowX: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Recent Bills</Typography>
            <Table size="small">
              <TableHead><TableRow><TableCell>Invoice</TableCell><TableCell>Payment</TableCell><TableCell align="right">Total</TableCell></TableRow></TableHead>
              <TableBody>{invoices.slice(0, 5).map((invoice) => <TableRow key={invoice.id}><TableCell>{invoice.invoiceNo}</TableCell><TableCell>{invoice.paymentMethod}</TableCell><TableCell align="right">{formatCurrency(invoice.grandTotal)}</TableCell></TableRow>)}</TableBody>
            </Table>
          </Paper>
        </Grid>
        <Grid item xs={12} lg={5}>
          <Paper variant="outlined" sx={{ p: 2, overflowX: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 1 }}>Low Stock Products</Typography>
            <Stack spacing={1}>{metrics.lowStock.map((product) => <Box key={product.id} sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography>{product.name}</Typography><Typography>{product.stock} left</Typography></Box>)}</Stack>
          </Paper>
        </Grid>
      </Grid>
    </>
  );
}
