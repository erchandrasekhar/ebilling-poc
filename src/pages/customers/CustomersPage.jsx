import { Add, Delete, Edit } from '@mui/icons-material';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Paper, Stack, TextField, Tooltip } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/common/PageHeader.jsx';
import { createCustomer, deleteCustomer, fetchCustomers, updateCustomer } from '../../store/slices/customersSlice.js';

const emptyCustomer = { name: '', mobile: '', address: '' };

export default function CustomersPage() {
  const dispatch = useDispatch();
  const customers = useSelector((state) => state.customers.items);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(emptyCustomer);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchCustomers());
  }, [dispatch]);

  const rows = customers.filter((customer) =>
    [customer.name, customer.mobile, customer.address].some((value) => String(value).toLowerCase().includes(search.toLowerCase()))
  );

  async function saveCustomer(event) {
    event.preventDefault();
    const payload = { ...draft, id: draft.id || crypto.randomUUID() };
    await dispatch(draft.id ? updateCustomer(payload) : createCustomer(payload)).unwrap();
    setOpen(false);
    setDraft(emptyCustomer);
  }

  const columns = [
    { field: 'name', headerName: 'Customer', flex: 1, minWidth: 180 },
    { field: 'mobile', headerName: 'Mobile', flex: 0.8, minWidth: 140 },
    { field: 'address', headerName: 'Address', flex: 1.3, minWidth: 220 },
    {
      field: 'actions',
      headerName: '',
      width: 110,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row">
          <Tooltip title="Edit">
            <IconButton size="small" onClick={() => { setDraft(row); setOpen(true); }}><Edit fontSize="small" /></IconButton>
          </Tooltip>
          {row.id !== 'cust-walk-in' && (
            <Tooltip title="Delete">
              <IconButton color="error" size="small" onClick={() => dispatch(deleteCustomer(row.id))}><Delete fontSize="small" /></IconButton>
            </Tooltip>
          )}
        </Stack>
      )
    }
  ];

  return (
    <>
      <PageHeader
        title="Customers"
        subtitle="Maintain customer details and search purchase contacts."
        actions={<Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>Add Customer</Button>}
      />
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <TextField fullWidth label="Search customers" value={search} onChange={(event) => setSearch(event.target.value)} />
      </Paper>
      <Box sx={{ height: 520 }}>
        <DataGrid rows={rows} columns={columns} disableRowSelectionOnClick />
      </Box>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={saveCustomer}>
          <DialogTitle>{draft.id ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField label="Name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
              <TextField label="Mobile" value={draft.mobile} onChange={(event) => setDraft({ ...draft, mobile: event.target.value })} required />
              <TextField label="Address" value={draft.address} onChange={(event) => setDraft({ ...draft, address: event.target.value })} multiline minRows={3} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
}
