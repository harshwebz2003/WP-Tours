/**
 * WP Tours & Travels — WhatsApp Utilities
 */

const WHATSAPP_NUMBER = '94711275414';

/**
 * Generate a WhatsApp deep link
 */
export function generateWhatsAppLink(message: string): string {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
}

/**
 * Format booking details into a user-friendly WhatsApp message
 */
export function formatBookingMessage(booking: any): string {
  const statusEmoji = booking.status === 'CONFIRMED' ? '✅' : '⏳';
  const paymentEmoji = booking.paymentStatus === 'PAID' ? '💵 Paid' : '❌ Unpaid';
  
  let detailsText = '';
  if (booking.package) {
    detailsText = `🌅 Tour Package: ${booking.package.name} (${booking.package.duration} Days)`;
  } else if (booking.hotel) {
    detailsText = `🏨 Hotel Stay: ${booking.hotel.name} in ${booking.hotel.city}`;
  } else if (booking.transport) {
    detailsText = `🚗 Transport: ${booking.transport.name} (${booking.transport.type})`;
  }

  const startDateStr = new Date(booking.startDate).toLocaleDateString('en-US', {
    dateStyle: 'medium',
  });
  const endDateStr = new Date(booking.endDate).toLocaleDateString('en-US', {
    dateStyle: 'medium',
  });

  return `*WP Tours & Travels* 🇱🇰
🌍 premium Sri Lanka Travel Booking

Hello ${booking.user?.name || 'Customer'},
Your booking has been received and processed!

*Booking Summary:*
------------------------------------
🎫 Booking Ref: ${booking.bookingRef}
${detailsText}
📅 Dates: ${startDateStr} to ${endDateStr}
👥 Guests: ${booking.guests}
💰 Final Price: $${booking.finalPrice.toFixed(2)}
⚖️ Status: ${statusEmoji} ${booking.status}
💳 Payment: ${paymentEmoji}
------------------------------------

Thank you for choosing WP Tours & Travels. We provide reliable, safe, and comfortable services across Sri Lanka.

For assistance or details, reply here or contact us at +94 711 275 414 (Available 24/7).`;
}

/**
 * Helper to generate confirmation link for sharing
 */
export function getBookingWhatsAppUrl(booking: any): string {
  const msg = formatBookingMessage(booking);
  return generateWhatsAppLink(msg);
}
