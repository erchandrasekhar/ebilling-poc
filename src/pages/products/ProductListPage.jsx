import { Add, Delete, Download, Edit, Search } from '@mui/icons-material';
import {
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Tooltip
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader.jsx';
import { deleteProduct, fetchProducts } from '../../store/slices/productsSlice.js';
import { exportCsv } from '../../utils/exportCsv.js';
import { formatCurrency } from '../../utils/billing.js';

export default function ProductListPage() {
  const dispatch = useDispatch();
  const { items, status } = useSelector((state) => state.products);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))];
  const brands = [...new Set(items.map((item) => item.brand).filter(Boolean))];

  const rows = useMemo(() => {
    const term = search.toLowerCase();
    return items.filter((item) => {
      const matchesText = [item.name, item.sku, item.barcode].some((value) => String(value).toLowerCase().includes(term));
      return matchesText && (!category || item.category === category) && (!brand || item.brand === brand);
    });
  }, [brand, category, items, search]);

  const columns = [
    { field: 'name', headerName: 'Product', flex: 1.4, minWidth: 180 },
    { field: 'barcode', headerName: 'Barcode', flex: 1, minWidth: 140 },
    { field: 'sku', headerName: 'SKU', flex: 0.8, minWidth: 110 },
    { field: 'category', headerName: 'Category', flex: 0.8, minWidth: 120 },
    { field: 'brand', headerName: 'Brand', flex: 0.8, minWidth: 120 },
    { field: 'size', headerName: 'Size', width: 80 },
    { field: 'color', headerName: 'Color', width: 100 },
    { field: 'sellingPrice', headerName: 'Price', width: 120, valueFormatter: (value) => formatCurrency(value) },
    {
      field: 'stock',
      headerName: 'Stock',
      width: 120,
      renderCell: ({ row }) => <Chip size="small" color={row.stock <= row.minStock ? 'warning' : 'success'} label={row.stock} />
    },
    {
      field: 'actions',
      headerName: '',
      sortable: false,
      width: 110,
      renderCell: ({ row }) => (
        <Stack direction="row">
          <Tooltip title="Edit product">
            <IconButton component={Link} to={`/products/${row.id}/edit`} size="small">
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete product">
            <IconButton size="small" color="error" onClick={() => dispatch(deleteProduct(row.id))}>
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      )
    }
  ];

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Search, filter, export, and maintain barcode-ready garment inventory."
        actions={
          <Stack direction="row" spacing={1}>
            <Button startIcon={<Download />} variant="outlined" onClick={() => exportCsv('products.csv', rows)}>
              Export
            </Button>
            <Button startIcon={<Add />} variant="contained" component={Link} to="/products/new">
              Add Product
            </Button>
          </Stack>
        }
      />
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            label="Search name, SKU, barcode"
            fullWidth
            InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
          />
          <FormControl fullWidth>
            <InputLabel>Category</InputLabel>
            <Select value={category} label="Category" onChange={(event) => setCategory(event.target.value)}>
              <MenuItem value="">All</MenuItem>
              {categories.map((value) => <MenuItem key={value} value={value}>{value}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Brand</InputLabel>
            <Select value={brand} label="Brand" onChange={(event) => setBrand(event.target.value)}>
              <MenuItem value="">All</MenuItem>
              {brands.map((value) => <MenuItem key={value} value={value}>{value}</MenuItem>)}
            </Select>
          </FormControl>
        </Stack>
      </Paper>
      <Box sx={{ height: 560 }}>
        <DataGrid rows={rows} columns={columns} loading={status === 'loading'} disableRowSelectionOnClick />
      </Box>
    </>
  );
}
