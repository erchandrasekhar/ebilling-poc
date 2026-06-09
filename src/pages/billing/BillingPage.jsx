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
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import BarcodeScanner from '../../components/scanner/BarcodeScanner.jsx';
import CartTable from '../../components/billing/CartTable.jsx';
import InvoicePrint from '../../components/billing/InvoicePrint.jsx';
import PageHeader from '../../components/common/PageHeader.jsx';
import { productService } from '../../services/productService.js';
import { addToCart, clearCart, setCustomerId, setDiscount, setPaymentMethod } from '../../store/slices/cartSlice.js';
import { fetchCustomers } from '../../store/slices/customersSlice.js';
import { createInvoice } from '../../store/slices/invoicesSlice.js';
import { fetchProducts, updateProduct } from '../../store/slices/productsSlice.js';
import { calculateCartTotals, createInvoiceNo, formatCurrency } from '../../utils/billing.js';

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

  const totals = useMemo(
    () => calculateCartTotals(cart.items, cart.discountType, cart.discountValue),
    [cart.discountType, cart.discountValue, cart.items]
  );
  const customer = customers.find((item) => item.id === cart.customerId);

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

    const invoice = {
      id: crypto.randomUUID(),
      invoiceNo: createInvoiceNo(),
      customerId: cart.customerId,
      items: cart.items,
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      grandTotal: totals.grandTotal,
      paymentMethod: cart.paymentMethod,
      createdAt: new Date().toISOString()
    };

    await dispatch(createInvoice(invoice)).unwrap();
    await Promise.all(
      cart.items.map((cartItem) => {
        const product = products.find((item) => item.id === cartItem.id);
        return product ? dispatch(updateProduct({ ...product, stock: Math.max(product.stock - cartItem.quantity, 0) })).unwrap() : null;
      })
    );
    setLastInvoice(invoice);
    dispatch(clearCart());
    setNotice(`Invoice ${invoice.invoiceNo} saved. Stock has been updated.`);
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
                  getOptionLabel={(option) => `${option.name} · ${option.sku} · ${option.barcode}`}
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
                  {customers.map((item) => <MenuItem key={item.id} value={item.id}>{item.name} · {item.mobile}</MenuItem>)}
                </TextField>
                <ToggleButtonGroup
                  exclusive
                  fullWidth
                  value={cart.discountType}
                  onChange={(_, value) => value && dispatch(setDiscount({ type: value, value: cart.discountValue }))}
                >
                  <ToggleButton value="percent">Percent</ToggleButton>
                  <ToggleButton value="flat">Flat</ToggleButton>
                </ToggleButtonGroup>
                <TextField
                  type="number"
                  label="Discount"
                  value={cart.discountValue}
                  onChange={(event) => dispatch(setDiscount({ type: cart.discountType, value: event.target.value }))}
                />
                <TextField select label="Payment Method" value={cart.paymentMethod} onChange={(event) => dispatch(setPaymentMethod(event.target.value))}>
                  {['Cash', 'UPI', 'Card', 'Split Payment'].map((method) => <MenuItem key={method} value={method}>{method}</MenuItem>)}
                </TextField>
                <Divider />
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between"><Typography>Subtotal</Typography><Typography>{formatCurrency(totals.subtotal)}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between"><Typography>Discount</Typography><Typography>{formatCurrency(totals.discount)}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between"><Typography>GST</Typography><Typography>{formatCurrency(totals.tax)}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between"><Typography variant="h6">Total</Typography><Typography variant="h6">{formatCurrency(totals.grandTotal)}</Typography></Stack>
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
      <InvoicePrint invoice={lastInvoice} customer={customer} />
    </>
  );
}
