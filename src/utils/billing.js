export function calculateCartTotals(items, discountType = 'percent', discountValue = 0) {
  const subtotal = items.reduce((sum, item) => sum + item.sellingPrice * item.quantity, 0);
  const discount =
    discountType === 'flat'
      ? Math.min(Number(discountValue) || 0, subtotal)
      : subtotal * ((Number(discountValue) || 0) / 100);
  const taxable = Math.max(subtotal - discount, 0);
  const tax = items.reduce((sum, item) => {
    const itemTotal = item.sellingPrice * item.quantity;
    const itemShare = subtotal ? itemTotal / subtotal : 0;
    return sum + taxable * itemShare * ((Number(item.gst) || 0) / 100);
  }, 0);
  return {
    subtotal,
    discount,
    tax,
    grandTotal: taxable + tax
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
