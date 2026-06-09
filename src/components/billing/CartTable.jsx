import { Add, Delete, Remove } from '@mui/icons-material';
import { IconButton, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import { useDispatch } from 'react-redux';
import { decrementItem, incrementItem, removeFromCart, updateQuantity } from '../../store/slices/cartSlice.js';
import { formatCurrency } from '../../utils/billing.js';

export default function CartTable({ items }) {
  const dispatch = useDispatch();

  if (!items.length) {
    return <Typography color="text.secondary">Scan or search products to begin billing.</Typography>;
  }

  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Item</TableCell>
          <TableCell align="center">Qty</TableCell>
          <TableCell align="right">Price</TableCell>
          <TableCell align="right">Total</TableCell>
          <TableCell align="right" />
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell>
              <Typography fontWeight={700}>{item.name}</Typography>
              <Typography variant="caption" color="text.secondary">
                {item.sku} · GST {item.gst}%
              </Typography>
            </TableCell>
            <TableCell align="center">
              <Stack direction="row" spacing={0.5} justifyContent="center" alignItems="center">
                <IconButton size="small" onClick={() => dispatch(decrementItem(item.id))}>
                  <Remove fontSize="small" />
                </IconButton>
                <TextField
                  value={item.quantity}
                  type="number"
                  size="small"
                  onChange={(event) => dispatch(updateQuantity({ id: item.id, quantity: event.target.value }))}
                  inputProps={{ min: 1, style: { textAlign: 'center', width: 42 } }}
                />
                <IconButton size="small" onClick={() => dispatch(incrementItem(item.id))}>
                  <Add fontSize="small" />
                </IconButton>
              </Stack>
            </TableCell>
            <TableCell align="right">{formatCurrency(item.sellingPrice)}</TableCell>
            <TableCell align="right">{formatCurrency(item.sellingPrice * item.quantity)}</TableCell>
            <TableCell align="right">
              <Tooltip title="Remove">
                <IconButton color="error" size="small" onClick={() => dispatch(removeFromCart(item.id))}>
                  <Delete fontSize="small" />
                </IconButton>
              </Tooltip>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
