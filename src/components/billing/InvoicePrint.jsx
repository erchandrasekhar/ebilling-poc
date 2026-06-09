import { Box, Divider, Stack, Typography } from '@mui/material';
import { formatCurrency } from '../../utils/billing.js';

export default function InvoicePrint({ invoice, customer }) {
  if (!invoice) return null;

  return (
    <Box id="invoice-print" sx={{ display: 'none', '@media print': { display: 'block' } }}>
      <Typography variant="h5">Retail Billing & Inventory</Typography>
      <Typography>Invoice: {invoice.invoiceNo}</Typography>
      <Typography>Date: {new Date(invoice.createdAt).toLocaleString()}</Typography>
      <Typography>Customer: {customer?.name || 'Walk-In Customer'}</Typography>
      <Divider sx={{ my: 2 }} />
      {invoice.items.map((item) => (
        <Stack key={item.id} direction="row" justifyContent="space-between">
          <Typography>{item.name} x {item.quantity}</Typography>
          <Typography>{formatCurrency(item.sellingPrice * item.quantity)}</Typography>
        </Stack>
      ))}
      <Divider sx={{ my: 2 }} />
      <Stack spacing={0.5}>
        <Stack direction="row" justifyContent="space-between"><Typography>Subtotal</Typography><Typography>{formatCurrency(invoice.subtotal)}</Typography></Stack>
        <Stack direction="row" justifyContent="space-between"><Typography>Discount</Typography><Typography>{formatCurrency(invoice.discount)}</Typography></Stack>
        <Stack direction="row" justifyContent="space-between"><Typography>GST</Typography><Typography>{formatCurrency(invoice.tax)}</Typography></Stack>
        <Stack direction="row" justifyContent="space-between"><Typography fontWeight={700}>Grand Total</Typography><Typography fontWeight={700}>{formatCurrency(invoice.grandTotal)}</Typography></Stack>
      </Stack>
    </Box>
  );
}
