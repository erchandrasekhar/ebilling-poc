import { Box, Divider, Stack, Typography } from '@mui/material';
import { calculateItemTotals, formatCurrency } from '../../utils/billing.js';

export default function InvoicePrint({ invoice, customer }) {
  if (!invoice) return null;

  const taxable = invoice.taxable ?? invoice.items.reduce((sum, item) => sum + calculateItemTotals(item).taxable, 0);
  const cgst = invoice.cgst ?? invoice.items.reduce((sum, item) => sum + calculateItemTotals(item).cgst, 0);
  const sgst = invoice.sgst ?? invoice.items.reduce((sum, item) => sum + calculateItemTotals(item).sgst, 0);
  const tax = invoice.tax ?? cgst + sgst;

  return (
    <Box id="invoice-print" sx={{ display: 'none', '@media print': { display: 'block' } }}>
      <Typography variant="h5">Retail Billing</Typography>
      <Typography>Invoice: {invoice.invoiceNo}</Typography>
      <Typography>Date: {new Date(invoice.createdAt).toLocaleString()}</Typography>
      <Typography>Customer: {customer?.name || 'Walk-In Customer'}</Typography>
      <Divider sx={{ my: 2 }} />
      {invoice.items.map((item) => {
        const fallbackLine = calculateItemTotals(item);
        const lineTotal = item.lineTotal ?? fallbackLine.total;
        const discountAmount = item.discountAmount ?? fallbackLine.discount;
        const taxableAmount = item.taxableAmount ?? fallbackLine.taxable;
        const cgstAmount = item.cgstAmount ?? fallbackLine.cgst;
        const sgstAmount = item.sgstAmount ?? fallbackLine.sgst;

        return (
          <Stack key={item.id} spacing={0.25} sx={{ mb: 1 }}>
            <Stack direction="row" justifyContent="space-between">
              <Typography>{item.name} x {item.quantity}</Typography>
              <Typography>{formatCurrency(lineTotal)}</Typography>
            </Stack>
            {Number(discountAmount) > 0 && (
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="caption">Discount {item.discountPercent ?? fallbackLine.discountPercent}%</Typography>
                <Typography variant="caption">-{formatCurrency(discountAmount)}</Typography>
              </Stack>
            )}
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="caption">Taxable Value</Typography>
              <Typography variant="caption">{formatCurrency(taxableAmount)}</Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="caption">CGST @ {Number(item.gst || 0) / 2}%</Typography>
              <Typography variant="caption">{formatCurrency(cgstAmount)}</Typography>
            </Stack>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="caption">SGST @ {Number(item.gst || 0) / 2}%</Typography>
              <Typography variant="caption">{formatCurrency(sgstAmount)}</Typography>
            </Stack>
          </Stack>
        );
      })}
      <Divider sx={{ my: 2 }} />
      <Stack spacing={0.5}>
        <Stack direction="row" justifyContent="space-between"><Typography>Subtotal</Typography><Typography>{formatCurrency(invoice.subtotal)}</Typography></Stack>
        <Stack direction="row" justifyContent="space-between"><Typography>Discount</Typography><Typography>{formatCurrency(invoice.discount)}</Typography></Stack>
        <Stack direction="row" justifyContent="space-between"><Typography>Taxable Value</Typography><Typography>{formatCurrency(taxable)}</Typography></Stack>
        <Stack direction="row" justifyContent="space-between"><Typography>CGST</Typography><Typography>{formatCurrency(cgst)}</Typography></Stack>
        <Stack direction="row" justifyContent="space-between"><Typography>SGST</Typography><Typography>{formatCurrency(sgst)}</Typography></Stack>
        <Stack direction="row" justifyContent="space-between"><Typography>GST Included</Typography><Typography>{formatCurrency(tax)}</Typography></Stack>
        <Stack direction="row" justifyContent="space-between"><Typography fontWeight={700}>Grand Total</Typography><Typography fontWeight={700}>{formatCurrency(invoice.grandTotal)}</Typography></Stack>
      </Stack>
    </Box>
  );
}
