import type { Booking } from '../types';

/** The host's WhatsApp number, in international format without "+". */
export const HOST_WHATSAPP = '60123552585';

/** Hours a website booking holds its dates before the host confirms (mirrors the server). */
export const PENDING_HOLD_HOURS = 48;

/** Turns a phone number as guests type it (012-345 6789, +60 12…) into wa.me form. */
export function toWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) return `60${digits.slice(1)}`;
  return digits;
}

export function waLink(number: string, text: string): string {
  return `https://wa.me/${toWhatsAppNumber(number)}?text=${encodeURIComponent(text)}`;
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-MY', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const villaTitleOf = (b: Booking) => (typeof b.villa === 'object' ? b.villa.title : '');

const rm = (n: number) => `RM${n.toLocaleString('en-MY')}`;

/** The summary a guest sends the host right after booking on the website. */
export function guestBookingMessage(b: Booking): string {
  const lines = [
    'Hi PD Holiday Villas, I just booked on your website. Please confirm and send me the payment details.',
    '',
    `*Booking ref:* ${b.bookingRef}`,
    `*Villa:* ${villaTitleOf(b)}`,
    `*Check-in:* ${fmtDate(b.checkIn)}`,
    `*Check-out:* ${fmtDate(b.checkOut)}`,
    `*Nights:* ${b.nights}`,
    `*Guests:* ${b.guests}`,
    '',
    // Older bookings may carry a cleaning fee; new ones do not.
    ...(b.cleaningFee ? [`Stay: ${rm(b.totalPrice - b.cleaningFee)}`, `Cleaning fee: ${rm(b.cleaningFee)}`] : []),
    `*Total: ${rm(b.totalPrice)}*`,
    `Refundable security deposit: ${rm(b.securityDeposit)}`,
    '',
    `*Name:* ${b.guestName}`,
    `*Phone:* ${b.guestPhone}`,
    `*Email:* ${b.guestEmail}`,
  ];
  if (b.specialRequests) lines.push(`*Requests:* ${b.specialRequests}`);
  return lines.join('\n');
}

/** The host's reply asking the guest to pay; the host adds bank details before sending. */
export function hostPaymentMessage(b: Booking): string {
  return [
    `Hi ${b.guestName.split(' ')[0]}, thank you for booking ${villaTitleOf(b)} with PD Holiday Villas!`,
    '',
    `Booking ref: ${b.bookingRef}`,
    `${fmtDate(b.checkIn)} → ${fmtDate(b.checkOut)} (${b.nights} night${b.nights === 1 ? '' : 's'}), ${b.guests} guests`,
    `Total: ${rm(b.totalPrice)}`,
    `Refundable security deposit: ${rm(b.securityDeposit)}`,
    '',
    `Your dates are held for ${PENDING_HOLD_HOURS} hours. To confirm, please transfer to:`,
    '',
    '',
    'and send us the receipt here. Thank you!',
  ].join('\n');
}

/** The host's message once payment is received and the booking is confirmed. */
export function hostConfirmedMessage(b: Booking): string {
  return [
    `Hi ${b.guestName.split(' ')[0]}, payment received — your booking is confirmed! 🎉`,
    '',
    `Booking ref: ${b.bookingRef}`,
    `Villa: ${villaTitleOf(b)}`,
    `Check-in: ${fmtDate(b.checkIn)}, from 3:00 PM`,
    `Check-out: ${fmtDate(b.checkOut)}, by 12:00 PM`,
    '',
    'We will send the location and check-in details closer to your stay. See you in Port Dickson!',
  ].join('\n');
}

/** Hours left on a Pending booking's hold, or 0 once it has lapsed. */
export function holdHoursLeft(b: Booking, now = Date.now()): number {
  const ends = new Date(b.createdAt).getTime() + PENDING_HOLD_HOURS * 3_600_000;
  return Math.max(0, Math.ceil((ends - now) / 3_600_000));
}
