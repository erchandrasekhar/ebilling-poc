import { PointOfSale, ReceiptLong, Storefront, Style } from '@mui/icons-material';
import { Grid, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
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
    return { todaySales, monthlySales };
  }, [invoices, today]);

  const salesTrend = invoices.slice(-7).map((invoice) => ({
    name: invoice.invoiceNo.slice(-6),
    sales: invoice.grandTotal
  }));

  const productSales = products
    .map((product) => ({
      name: product.name,
      qty: invoices.flatMap((invoice) => invoice.items).filter((item) => item.id === product.id).reduce((sum, item) => sum + item.quantity, 0)
    }))
    .sort((first, second) => second.qty - first.qty)
    .slice(0, 6);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Sales, product catalog, and recent bills." />
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} lg={3}><MetricCard label="Today's Sales" value={formatCurrency(metrics.todaySales)} icon={<PointOfSale />} /></Grid>
        <Grid item xs={12} sm={6} lg={3}><MetricCard label="Monthly Sales" value={formatCurrency(metrics.monthlySales)} icon={<Storefront />} tone="secondary" /></Grid>
        <Grid item xs={12} sm={6} lg={3}><MetricCard label="Products" value={products.length} icon={<Style />} tone="success" /></Grid>
        <Grid item xs={12} sm={6} lg={3}><MetricCard label="Invoices" value={invoices.length} icon={<ReceiptLong />} tone="warning" /></Grid>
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
            <Typography variant="h6" sx={{ mb: 2 }}>Top Products by Sales</Typography>
            <ResponsiveContainer>
              <BarChart data={productSales}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" hide />
                <YAxis />
                <Tooltip />
                <Bar dataKey="qty" fill="#B85C38" radius={[4, 4, 0, 0]} />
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
      </Grid>
    </>
  );
}
