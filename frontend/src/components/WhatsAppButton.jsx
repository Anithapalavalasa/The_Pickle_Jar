import { FaWhatsapp } from 'react-icons/fa';
import { useStorefront } from '../context/StorefrontContext';
import { useCart } from '../context/CartContext';
import {
  buildWhatsAppOrderMessage,
  getCheckoutDraft,
  openWhatsAppConversation,
} from '../utils/whatsapp';
import './WhatsAppButton.css';

export default function WhatsAppButton() {
  const { settings } = useStorefront();
  const {
    items,
    subtotal,
    coupon,
    discountAmount,
    deliveryCharge,
    finalTotal,
    showToast,
  } = useCart();

  const handleClick = () => {
    const businessName = settings.business_name || 'THE PICKLE JAR';

    if (items && items.length > 0) {
      const draft = getCheckoutDraft();
      const message = buildWhatsAppOrderMessage({
        customerDetails: {
          customerName: draft.customerName || '',
          customerPhone: draft.customerPhone || '',
          deliveryAddress: draft.deliveryAddress || '',
          city: draft.city || '',
          state: draft.state || '',
          pinCode: draft.pinCode || '',
        },
        items,
        subtotal,
        deliveryCharge,
        discountAmount,
        couponCode: coupon?.code || '',
        finalTotal,
        paymentMethod: draft.paymentMethod || 'COD',
      });

      const opened = openWhatsAppConversation({
        whatsappNumber: settings.whatsapp_number,
        message,
        onMissingNumber: showToast,
      });

      if (opened) {
        showToast(
          'WhatsApp opened with your selected items. Please send the message to place your order.'
        );
      }
      return;
    }

    const message = `Hello ${businessName}! I would like to know more about your homemade Andhra pickles, spice powders, and curries.`;
    openWhatsAppConversation({
      whatsappNumber: settings.whatsapp_number,
      message,
      onMissingNumber: showToast,
    });
  };

  return (
    <button
      type="button"
      className="floating-whatsapp-btn"
      onClick={handleClick}
      aria-label="Order or Chat on WhatsApp"
      title={
        items.length > 0
          ? `Send ${items.length} selected item(s) on WhatsApp`
          : 'Order or Chat on WhatsApp'
      }
    >
      <FaWhatsapp />
      <span className="whatsapp-tooltip">
        {items.length > 0 ? `Order ${items.length} Item(s) on WhatsApp` : 'Order on WhatsApp'}
      </span>
    </button>
  );
}
