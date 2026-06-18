import { Box } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/common/PageHeader.jsx';
import { fetchInvoices } from '../../store/slices/invoicesSlice.js';
import { calculateCartTotals, formatCurrency } from '../../utils/billing.js';

export default function InvoiceHistoryPage() {
  const dispatch = useDispatch();
  const { items, status } = useSelector((state) => state.invoices);

  useEffect(() => {
    dispatch(fetchInvoices());
  }, [dispatch]);

  const rows = items.map((invoice) => {
    const fallbackTotals = calculateCartTotals(invoice.items || []);

    return {
      ...invoice,
      displayTaxable: invoice.taxable ?? fallbackTotals.taxable,
      displayCgst: invoice.cgst ?? fallbackTotals.cgst,
      displaySgst: invoice.sgst ?? fallbackTotals.sgst,
      displayTax: invoice.tax ?? fallbackTotals.tax
    };
  });

  const columns = [
    { field: 'invoiceNo', headerName: 'Invoice No', flex: 1, minWidth: 160 },
    { field: 'createdAt', headerName: 'Date', flex: 1, minWidth: 180, valueFormatter: (value) => new Date(value).toLocaleString() },
    { field: 'paymentMethod', headerName: 'Payment', flex: 0.8, minWidth: 130 },
    { field: 'subtotal', headerName: 'Subtotal', flex: 0.8, minWidth: 120, valueFormatter: (value) => formatCurrency(value) },
    { field: 'discount', headerName: 'Discount', flex: 0.8, minWidth: 120, valueFormatter: (value) => formatCurrency(value) },
    { field: 'displayTaxable', headerName: 'Taxable', flex: 0.8, minWidth: 120, valueFormatter: (value) => formatCurrency(value) },
    { field: 'displayCgst', headerName: 'CGST', flex: 0.7, minWidth: 100, valueFormatter: (value) => formatCurrency(value) },
    { field: 'displaySgst', headerName: 'SGST', flex: 0.7, minWidth: 100, valueFormatter: (value) => formatCurrency(value) },
    { field: 'displayTax', headerName: 'GST Included', flex: 0.8, minWidth: 130, valueFormatter: (value) => formatCurrency(value) },
    { field: 'grandTotal', headerName: 'Grand Total', flex: 0.9, minWidth: 140, valueFormatter: (value) => formatCurrency(value) }
  ];

  return (
    <>
      <PageHeader title="Invoice History" subtitle="Saved bills from POS transactions." />
      <Box sx={{ height: 560 }}>
        <DataGrid rows={rows} columns={columns} loading={status === 'loading'} disableRowSelectionOnClick />
      </Box>
    </>
  );
}
