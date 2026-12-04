const config = require('../config/env');
const { pool } = require('../config/db');

function normalizePhoneForWhatsApp(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function isWhatsAppApiConfigured() {
  return Boolean(config.whatsapp.phoneNumberId && config.whatsapp.accessToken);
}

function buildManualWhatsAppLink(phone, message) {
  const normalized = normalizePhoneForWhatsApp(phone);
  if (!normalized || normalized.length < 8) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

function formatSupplierOrderMessage(order, items) {
  const itemLines = (items || [])
    .map((i) => {
      const name = i.productName || i.product_name;
      const variant = i.variantLabel || i.variant_label;
      const spice = i.selectedSpiceLevel || i.selected_spice_level || 'Standard';
      const qty = i.quantity || 1;
      const total = Number(i.lineTotal ?? i.line_total).toFixed(0);
      return `${name} – ${variant} – ₹${total}\nSpice Level: ${spice}\nQuantity: ${qty}`;
    })
    .join('\n\n');

  const fullAddress = `${order.delivery_address}, ${order.city}, ${order.state} - ${order.pin_code}`;

  return [
    'THE PICKLE JAR – NEW ORDER!',
    '',
    `Order ID: ${order.order_number}`,
    '',
    'Customer Details:',
    `Name: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`,
    '',
    'Order Items:',
    itemLines,
    '',
    `Subtotal: ₹${Number(order.subtotal).toFixed(0)}`,
    `Delivery: ₹${Number(order.delivery_charge).toFixed(0)}`,
    `Total: ₹${Number(order.total_amount).toFixed(0)}`,
    '',
    'Delivery Address:',
    fullAddress,
    '',
    'Please open the supplier dashboard to manage this order.',
  ].join('\n');
}

function formatCustomerOrderMessage(order, eventType) {
  const statusMessages = {
    ORDER_PLACED: `Thank you ${order.customer_name}! Your The Pickle Jar order ${order.order_number} (Total: ₹${Number(
      order.total_amount
    ).toFixed(0)}) has been placed. We will update you once the kitchen confirms it.`,
    CONFIRMED: `Good news ${order.customer_name}! Your The Pickle Jar order ${order.order_number} is confirmed and queued for preparation.`,
    REJECTED: `Hello ${order.customer_name}, unfortunately your The Pickle Jar order ${order.order_number} could not be accepted right now. Please contact us for details.`,
    PREPARING: `Your The Pickle Jar order ${order.order_number} is now being freshly prepared in our Andhra kitchen!`,
    DISPATCHED: `Your The Pickle Jar order ${order.order_number} has been dispatched! Estimated delivery: ${order.estimated_delivery}.`,
    DELIVERED: `Your The Pickle Jar order ${order.order_number} has been delivered. Royal Taste. Your Spice. Your Price.`,
    CANCELLED: `Your The Pickle Jar order ${order.order_number} has been cancelled.`,
  };
  return statusMessages[eventType] || `Order ${order.order_number} status: ${order.order_status}`;
}

async function callCloudApi({ toPhone, templateName, templateParams, textBody }) {
  const endpoint = `https://graph.facebook.com/${config.whatsapp.apiVersion}/${config.whatsapp.phoneNumberId}/messages`;

  const payload = config.whatsapp.useTemplates && templateName
    ? {
        messaging_product: 'whatsapp',
        to: toPhone,
        type: 'template',
        template: {
          name: templateName,
          language: { code: 'en' },
          components: templateParams?.length
            ? [
                {
                  type: 'body',
                  parameters: templateParams.map((val) => ({
                    type: 'text',
                    text: String(val),
                  })),
                },
              ]
            : undefined,
        },
      }
    : {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: toPhone,
        type: 'text',
        text: {
          preview_url: false,
          body: textBody,
        },
      };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.whatsapp.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.messages?.[0]?.id) {
    const errText =
      data?.error?.message || `WhatsApp Cloud API returned HTTP ${response.status}`;
    throw new Error(errText);
  }

  return data.messages[0].id;
}

async function dispatchAndLogNotification({
  orderId,
  recipientType,
  rawPhone,
  eventType,
  templateName,
  templateParams,
  messageBody,
}) {
  const normalizedPhone = normalizePhoneForWhatsApp(rawPhone);

  // Prevent duplicate notifications for the same (order_id, recipient_type, event_type)
  const [existing] = await pool.query(
    `SELECT id, status, provider_message_id FROM whatsapp_notification_logs
     WHERE order_id = ? AND recipient_type = ? AND event_type = ?`,
    [orderId, recipientType, eventType]
  );

  if (existing.length > 0 && ['SENT', 'DELIVERED'].includes(existing[0].status)) {
    return {
      skippedDuplicate: true,
      status: existing[0].status,
      providerMessageId: existing[0].provider_message_id,
    };
  }

  let logId = existing[0]?.id || null;
  if (!logId) {
    const [ins] = await pool.query(
      `INSERT INTO whatsapp_notification_logs
       (order_id, recipient_type, recipient_phone, event_type, template_name, message_body, provider, status)
       VALUES (?, ?, ?, ?, ?, ?, 'WHATSAPP_CLOUD_API', 'QUEUED')`,
      [orderId, recipientType, normalizedPhone || rawPhone || '', eventType, templateName || '', messageBody]
    );
    logId = ins.insertId;
  }

  if (!isWhatsAppApiConfigured()) {
    const errMsg =
      'WhatsApp Cloud API credentials (WHATSAPP_PHONE_NUMBER_ID / WHATSAPP_ACCESS_TOKEN) are not configured in backend .env.';
    await pool.query(
      `UPDATE whatsapp_notification_logs
       SET status = 'SKIPPED_NOT_CONFIGURED', error_message = ?
       WHERE id = ?`,
      [errMsg, logId]
    );
    return {
      sent: false,
      status: 'SKIPPED_NOT_CONFIGURED',
      error: errMsg,
      manualFallbackUrl: buildManualWhatsAppLink(normalizedPhone, messageBody),
    };
  }

  if (!normalizedPhone || normalizedPhone.length < 8) {
    const errMsg = 'Recipient WhatsApp phone number is missing or invalid.';
    await pool.query(
      `UPDATE whatsapp_notification_logs
       SET status = 'FAILED', error_message = ?
       WHERE id = ?`,
      [errMsg, logId]
    );
    return { sent: false, status: 'FAILED', error: errMsg, manualFallbackUrl: null };
  }

  try {
    const providerMessageId = await callCloudApi({
      toPhone: normalizedPhone,
      templateName,
      templateParams,
      textBody: messageBody,
    });

    await pool.query(
      `UPDATE whatsapp_notification_logs
       SET status = 'SENT', provider_message_id = ?, error_message = NULL, recipient_phone = ?
       WHERE id = ?`,
      [providerMessageId, normalizedPhone, logId]
    );

    return {
      sent: true,
      status: 'SENT',
      providerMessageId,
    };
  } catch (err) {
    await pool.query(
      `UPDATE whatsapp_notification_logs
       SET status = 'FAILED', error_message = ?, recipient_phone = ?
       WHERE id = ?`,
      [String(err.message).slice(0, 480), normalizedPhone, logId]
    );
    return {
      sent: false,
      status: 'FAILED',
      error: err.message,
      manualFallbackUrl: buildManualWhatsAppLink(normalizedPhone, messageBody),
    };
  }
}

async function notifySupplierNewOrder(order, items, settings) {
  if (settings && settings.whatsapp_supplier_notify_enabled === 0) {
    return null;
  }

  const messageBody = formatSupplierOrderMessage(order, items);
  const templateName =
    settings?.whatsapp_supplier_template || config.whatsapp.supplierTemplate;

  return dispatchAndLogNotification({
    orderId: order.id,
    recipientType: 'SUPPLIER',
    rawPhone: settings?.whatsapp_number || '',
    eventType: 'ORDER_PLACED',
    templateName,
    templateParams: [
      order.order_number,
      order.customer_name,
      order.customer_phone,
      Number(order.total_amount).toFixed(0),
    ],
    messageBody,
  });
}

async function notifyCustomerOrderEvent(order, eventType, settings) {
  if (!order.whatsapp_consent) {
    return null;
  }
  if (settings && settings.whatsapp_customer_notify_enabled === 0) {
    return null;
  }

  const messageBody = formatCustomerOrderMessage(order, eventType);
  const prefix =
    settings?.whatsapp_customer_template_prefix || config.whatsapp.customerTemplatePrefix;
  const templateName = `${prefix}_${eventType.toLowerCase()}`;

  return dispatchAndLogNotification({
    orderId: order.id,
    recipientType: 'CUSTOMER',
    rawPhone: order.customer_phone,
    eventType,
    templateName,
    templateParams: [order.customer_name, order.order_number, order.order_status],
    messageBody,
  });
}

async function retryNotificationLog(logId) {
  const [rows] = await pool.query(
    `SELECT l.*, o.order_number, o.customer_name, o.customer_phone, o.total_amount, o.order_status
     FROM whatsapp_notification_logs l
     JOIN orders o ON o.id = l.order_id
     WHERE l.id = ?`,
    [logId]
  );

  if (rows.length === 0) {
    const err = new Error('Notification log not found.');
    err.statusCode = 404;
    throw err;
  }

  const log = rows[0];
  if (['SENT', 'DELIVERED'].includes(log.status)) {
    return { skippedDuplicate: true, status: log.status };
  }

  const [settingsRows] = await pool.query('SELECT * FROM business_settings WHERE id = 1');
  const settings = settingsRows[0] || {};
  const targetPhone =
    log.recipient_type === 'SUPPLIER'
      ? settings.whatsapp_number || log.recipient_phone
      : log.recipient_phone || log.customer_phone;

  return dispatchAndLogNotification({
    orderId: log.order_id,
    recipientType: log.recipient_type,
    rawPhone: targetPhone,
    eventType: log.event_type,
    templateName: log.template_name,
    templateParams: [log.order_number, log.customer_name, Number(log.total_amount).toFixed(0)],
    messageBody: log.message_body,
  });
}

module.exports = {
  isWhatsAppApiConfigured,
  normalizePhoneForWhatsApp,
  buildManualWhatsAppLink,
  formatSupplierOrderMessage,
  formatCustomerOrderMessage,
  notifySupplierNewOrder,
  notifyCustomerOrderEvent,
  retryNotificationLog,
};
