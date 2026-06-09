import { Button, Grid, MenuItem, Paper, Stack, TextField } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';

const defaults = {
  barcode: '',
  sku: '',
  name: '',
  category: '',
  brand: '',
  size: '',
  color: '',
  purchasePrice: 0,
  sellingPrice: 0,
  gst: 5,
  stock: 0,
  minStock: 5
};

export default function ProductForm({ initialValues, onSubmit, isSaving }) {
  const { control, handleSubmit } = useForm({
    defaultValues: initialValues || defaults
  });

  const numberFields = ['purchasePrice', 'sellingPrice', 'gst', 'stock', 'minStock'];

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Stack component="form" spacing={3} onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2}>
          {[
            ['barcode', 'Barcode'],
            ['sku', 'SKU'],
            ['name', 'Product Name'],
            ['brand', 'Brand'],
            ['size', 'Size'],
            ['color', 'Color'],
            ['purchasePrice', 'Purchase Price'],
            ['sellingPrice', 'Selling Price'],
            ['gst', 'GST %'],
            ['stock', 'Stock'],
            ['minStock', 'Min Stock']
          ].map(([name, label]) => (
            <Grid item xs={12} sm={6} md={4} key={name}>
              <Controller
                name={name}
                control={control}
                rules={{ required: ['barcode', 'sku', 'name'].includes(name) ? `${label} is required` : false }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    fullWidth
                    type={numberFields.includes(name) ? 'number' : 'text'}
                    label={label}
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                    onChange={(event) =>
                      field.onChange(numberFields.includes(name) ? Number(event.target.value) : event.target.value)
                    }
                  />
                )}
              />
            </Grid>
          ))}
          <Grid item xs={12} sm={6} md={4}>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <TextField {...field} select fullWidth label="Category">
                  {['Shirts', 'T-Shirts', 'Jeans', 'Kurtas', 'Jackets', 'Accessories'].map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </Grid>
        </Grid>
        <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
          <Button href="/products" color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={isSaving}>
            Save Product
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
