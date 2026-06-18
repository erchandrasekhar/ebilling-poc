import { Print, Search } from '@mui/icons-material';
import {
  Alert,
  Autocomplete,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import CartTable from '../../components/billing/CartTable.jsx';
import InvoicePrint from '../../components/billing/InvoicePrint.jsx';
import BarcodeScanner from '../../components/scanner/BarcodeScanner.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { productService } from '../../services/productService.js';
import { addToCart, clearCart, setCustomerId, setPaymentMethod } from '../../store/slices/cartSlice.js';
import { fetchCustomers } from '../../store/slices/customersSlice.js';
import { createInvoice } from '../../store/slices/invoicesSlice.js';
import { fetchProducts } from '../../store/slices/productsSlice.js';
import { calculateCartTotals, calculateItemTotals, createInvoiceNo, formatCurrency } from '../../utils/billing.js';

export default function BillingPage() {
  const dispatch = useDispatch();
  const { items: products } = useSelector((state) => state.products);
  const { items: customers } = useSelector((state) => state.customers);
  const cart = useSelector((state) => state.cart);
  const [notice, setNotice] = useState('');
  const [lastInvoice, setLastInvoice] = useState(null);

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchCustomers());
  }, [dispatch]);

  const totals = useMemo(() => calculateCartTotals(cart.items), [cart.items]);
  const invoiceCustomer = customers.find((item) => item.id === lastInvoice?.customerId);

  async function handleBarcodeScan(barcode) {
    const product = products.find((item) => item.barcode === barcode) || (await productService.findByBarcode(barcode));
    if (!product) {
      setNotice(`No product found for barcode ${barcode}`);
      return;
    }
    dispatch(addToCart(product));
    setNotice(`${product.name} added to cart`);
  }

  async function completeInvoice() {
    if (!cart.items.length) {
      setNotice('Cart is empty.');
      return;
    }

    const invoiceItems = cart.items.map((item) => {
      const line = calculateItemTotals(item);

      return {
        ...item,
        discountPercent: line.discountPercent,
        lineSubtotal: line.subtotal,
        discountAmount: line.discount,
        taxableAmount: line.taxable,
        taxAmount: line.tax,
        cgstAmount: line.cgst,
        sgstAmount: line.sgst,
        lineTotal: line.total
      };
    });

    const invoice = {
      id: crypto.randomUUID(),
      invoiceNo: createInvoiceNo(),
      customerId: cart.customerId,
      items: invoiceItems,
      subtotal: totals.subtotal,
      discount: totals.discount,
      taxable: totals.taxable,
      tax: totals.tax,
      cgst: totals.cgst,
      sgst: totals.sgst,
      grandTotal: totals.grandTotal,
      paymentMethod: cart.paymentMethod,
      createdAt: new Date().toISOString()
    };

    await dispatch(createInvoice(invoice)).unwrap();
    setLastInvoice(invoice);
    dispatch(clearCart());
    setNotice(`Invoice ${invoice.invoiceNo} saved.`);
  }

  return (
    <>
      <PageHeader title="POS Billing" subtitle="Scan barcodes, build a cart, collect payment, and print invoices." />
      <Grid container spacing={2}>
        <Grid item xs={12} lg={8}>
          <Stack spacing={2}>
            {notice && <Alert severity="info" onClose={() => setNotice('')}>{notice}</Alert>}
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Stack spacing={2}>
                <BarcodeScanner onScan={handleBarcodeScan} />
                <Autocomplete
                  options={products}
                  getOptionLabel={(option) => `${option.name} - ${option.sku} - ${option.barcode}`}
                  onChange={(_, value) => value && dispatch(addToCart(value))}
                  renderInput={(params) => <TextField {...params} label="Manual product search" InputProps={{ ...params.InputProps, startAdornment: <Search sx={{ mr: 1 }} /> }} />}
                />
              </Stack>
            </Paper>
            <Paper variant="outlined" sx={{ p: 2, overflowX: 'auto' }}>
              <CartTable items={cart.items} />
            </Paper>
          </Stack>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card variant="outlined">
            <CardContent>
              <Stack spacing={2}>
                <TextField select label="Customer" value={cart.customerId} onChange={(event) => dispatch(setCustomerId(event.target.value))}>
                  {customers.map((item) => <MenuItem key={item.id} value={item.id}>{item.name} - {item.mobile}</MenuItem>)}
                </TextField>
                <TextField select label="Payment Method" value={cart.paymentMethod} onChange={(event) => dispatch(setPaymentMethod(event.target.value))}>
                  {['Cash', 'UPI', 'Card', 'Split Payment'].map((method) => <MenuItem key={method} value={method}>{method}</MenuItem>)}
                </TextField>
                <Divider />
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between"><Typography>MRP Subtotal</Typography><Typography>{formatCurrency(totals.subtotal)}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between"><Typography>Discount</Typography><Typography>{formatCurrency(totals.discount)}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between"><Typography>Taxable Value</Typography><Typography>{formatCurrency(totals.taxable)}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between"><Typography>CGST</Typography><Typography>{formatCurrency(totals.cgst)}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between"><Typography>SGST</Typography><Typography>{formatCurrency(totals.sgst)}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between"><Typography>GST Included in Total</Typography><Typography>{formatCurrency(totals.tax)}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between"><Typography variant="h6">Amount Payable</Typography><Typography variant="h6">{formatCurrency(totals.grandTotal)}</Typography></Stack>
                </Stack>
                <Button variant="contained" size="large" onClick={completeInvoice}>
                  Generate Invoice
                </Button>
                <Button startIcon={<Print />} variant="outlined" disabled={!lastInvoice} onClick={() => window.print()}>
                  Print Last Invoice
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <InvoicePrint invoice={lastInvoice} customer={invoiceCustomer} />
    </>
  );
}
