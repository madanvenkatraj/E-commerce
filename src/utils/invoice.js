import { formatDate, formatPrice } from './format';

// Builds the plain-text invoice for ONE order. Only the order passed in is used.
export const buildInvoiceText = (o) => {
  const lines = [
    'ShopEase - Invoice',
    '==================',
    `Order ID: ${o.id}`,
    `Order date: ${formatDate(o.date)}`,
    `Status: ${o.status}`,
    `Paid by: ${o.payment}`,
    `Ship to: ${o.address}`,
    '',
    'Items',
    '-----',
    ...o.items.map((it) => `${it.name} | Qty ${it.qty} | ${formatPrice(it.price)} each | ${formatPrice(it.price * it.qty)}`),
    '',
    `Total: ${formatPrice(o.total)}`,
    '',
  ];
  return lines.join('\n');
};

// Downloads the invoice for one order as a .txt file, entirely in the browser.
export const downloadInvoice = (o) => {
  const blob = new Blob([buildInvoiceText(o)], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `invoice-${o.id}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Revoke after the browser has taken the click, so the download is not cancelled.
  setTimeout(() => URL.revokeObjectURL(url), 0);
};
