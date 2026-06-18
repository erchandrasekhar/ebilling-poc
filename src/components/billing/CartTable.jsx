import { Add, Delete, Remove } from '@mui/icons-material';
import {
  IconButton,
  InputAdornment,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { decrementItem, incrementItem, removeFromCart, updateItemDiscount, updateQuantity } from '../../store/slices/cartSlice.js';
import { calculateItemTotals, formatCurrency } from '../../utils/billing.js';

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
          <TableCell align="center">Discount</TableCell>
          <TableCell align="right">Total</TableCell>
          <TableCell align="right" />
        </TableRow>
      </TableHead>
      <TableBody>
        {items.map((item) => {
          const line = calculateItemTotals(item);

          return (
            <TableRow key={item.id}>
              <TableCell>
                <Typography fontWeight={700}>{item.name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {item.sku} - GST {item.gst}% included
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
              <TableCell align="right">
                <Typography>{formatCurrency(item.sellingPrice)}</Typography>
                <Typography variant="caption" color="text.secondary">
                  Incl. GST
                </Typography>
              </TableCell>
              <TableCell align="center">
                <TextField
                  value={item.discountPercent ?? 0}
                  type="number"
                  size="small"
                  onChange={(event) => dispatch(updateItemDiscount({ id: item.id, discountPercent: event.target.value }))}
                  InputProps={{ endAdornment: <InputAdornment position="end">%</InputAdornment> }}
                  inputProps={{ min: 0, max: 100, step: 0.01, style: { textAlign: 'right', width: 58 } }}
                />
                {line.discount > 0 && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    -{formatCurrency(line.discount)}
                  </Typography>
                )}
              </TableCell>
              <TableCell align="right">
                <Typography>{formatCurrency(line.total)}</Typography>
                <Typography variant="caption" color="text.secondary">
                  Taxable {formatCurrency(line.taxable)} | GST incl. {formatCurrency(line.tax)}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Tooltip title="Remove">
                  <IconButton color="error" size="small" onClick={() => dispatch(removeFromCart(item.id))}>
                    <Delete fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
