const CHECKOUT_DRAFT_KEY = 'rr_checkout_draft_v1';

export function normalizeWhatsAppNumber(rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits || !/^[1-9]\d{9,14}$/.test(digits)) return null;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppUrl(rawNumber, message) {
  const digits = normalizeWhatsAppNumber(rawNumber);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function openWhatsAppConversation({
  whatsappNumber,
  message,
  onMissingNumber,
}) {
  const url = buildWhatsAppUrl(whatsappNumber, message);
  if (!url) {
    if (onMissingNumber) {
      onMissingNumber(
        'WhatsApp business number is not configured yet. Please set it in Admin > Business Settings.'
      );
    }
    return false;
  }
  const win = window.open(url, '_blank', 'noopener,noreferrer');
  if (!win) {
    window.location.href = url;
  }
  return true;
}

export function getCheckoutDraft() {
  try {
    const raw = localStorage.getItem(CHECKOUT_DRAFT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveCheckoutDraft(draft) {
  try {
    localStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft || {}));
  } catch {
    // Ignore storage errors
  }
}

function formatPaymentMethodLabel(paymentMethod) {
  if (paymentMethod === 'ONLINE_RAZORPAY') return 'Online Payment (Razorpay)';
  if (paymentMethod === 'UPI') return 'UPI / Online on Delivery';
  return 'Cash on Delivery (COD)';
}

export function buildWhatsAppOrderMessage({
  customerDetails = {},
  items = [],
  subtotal = 0,
  deliveryCharge = 0,
  discountAmount = 0,
  couponCode = '',
  finalTotal = 0,
  paymentMethod = 'COD',
}) {
  const name = String(customerDetails.customerName || '').trim();
  const phone = String(customerDetails.customerPhone || '').trim();
  const addressParts = [
    customerDetails.deliveryAddress,
    customerDetails.city,
    customerDetails.state,
    customerDetails.pinCode,
  ]
    .map((part) => String(part || '').trim())
    .filter(Boolean);
  const fullAddress = addressParts.join(', ');

  const itemLines = items.map((item, idx) => {
    const qty = Number(item.quantity || 1);
    const unitPrice = Number(item.price || 0);
    const lineTotal = unitPrice * qty;
    const optionBits = [item.variantLabel, item.selectedSpiceLevel].filter(Boolean).join(', ');
    const title = optionBits ? `${item.name} (${optionBits})` : item.name;
    return [
      `${idx + 1}. ${title}`,
      `   - Quantity: ${qty}`,
      `   - Individual Price: ₹${unitPrice.toFixed(0)}`,
      `   - Total Price: ₹${lineTotal.toFixed(0)}`,
    ].join('\n');
  });

  const summaryLines = [`- Subtotal: ₹${Number(subtotal || 0).toFixed(2)}`];
  if (Number(discountAmount || 0) > 0) {
    summaryLines.push(
      `- Discount${couponCode ? ` (${couponCode})` : ''}: -₹${Number(discountAmount).toFixed(2)}`
    );
  }
  summaryLines.push(
    `- Delivery Charges: ${Number(deliveryCharge || 0) === 0 ? 'FREE' : `₹${Number(deliveryCharge).toFixed(2)}`}`
  );
  summaryLines.push(`- Final Total Amount: ₹${Number(finalTotal || 0).toFixed(2)}`);

  return [
    'THE PICKLE JAR – NEW ORDER',
    '',
    'Customer Details:',
    `- Customer Name: ${name || 'To be shared on WhatsApp'}`,
    `- Mobile Number: ${phone || 'To be shared on WhatsApp'}`,
    `- Delivery Address: ${fullAddress || 'To be shared on WhatsApp'}`,
    '',
    'Order Details:',
    ...itemLines,
    '',
    'Order Summary:',
    ...summaryLines,
    '',
    'Payment Details:',
    `- Selected Payment Method: ${formatPaymentMethodLabel(paymentMethod)}`,
    '- Order Type: WhatsApp Order',
  ].join('\n');
}
