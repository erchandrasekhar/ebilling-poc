export function clampDiscountPercent(value) {
  return Math.min(Math.max(Number(value) || 0, 0), 100);
}

export function roundCurrency(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

export function calculateItemTotals(item) {
  const quantity = Math.max(Number(item.quantity) || 1, 1);
  const price = Number(item.sellingPrice) || 0;
  const subtotal = roundCurrency(price * quantity);
  const discountPercent = clampDiscountPercent(item.discountPercent);
  const discount = roundCurrency(subtotal * (discountPercent / 100));
  const total = roundCurrency(Math.max(subtotal - discount, 0));
  const gstRate = Math.max(Number(item.gst) || 0, 0);
  const taxable = roundCurrency(gstRate ? total / (1 + gstRate / 100) : total);
  const tax = roundCurrency(total - taxable);
  const cgst = roundCurrency(tax / 2);
  const sgst = roundCurrency(tax - cgst);

  return {
    subtotal,
    discountPercent,
    discount,
    gstRate,
    taxable,
    tax,
    cgst,
    sgst,
    total
  };
}

export function calculateCartTotals(items) {
  const totals = items.reduce(
    (sum, item) => {
      const line = calculateItemTotals(item);
      sum.subtotal += line.subtotal;
      sum.discount += line.discount;
      sum.taxable += line.taxable;
      sum.tax += line.tax;
      sum.cgst += line.cgst;
      sum.sgst += line.sgst;
      return sum;
    },
    { subtotal: 0, discount: 0, taxable: 0, tax: 0, cgst: 0, sgst: 0 }
  );

  const grandTotal = roundCurrency(totals.subtotal - totals.discount);

  return {
    subtotal: roundCurrency(totals.subtotal),
    discount: roundCurrency(totals.discount),
    taxable: roundCurrency(totals.taxable),
    tax: roundCurrency(totals.tax),
    cgst: roundCurrency(totals.cgst),
    sgst: roundCurrency(totals.sgst),
    grandTotal
  };
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
}

export function createInvoiceNo() {
  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  return `INV-${stamp}`;
}
