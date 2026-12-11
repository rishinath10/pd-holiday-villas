import React from 'react';
import { X, CheckCircle, Calendar, Users, MapPin, ShieldCheck, MessageCircle } from 'lucide-react';
import { useModal } from '../hooks/useModal';
import type { Booking } from '../types';
import { HOST_WHATSAPP, PENDING_HOLD_HOURS, guestBookingMessage, waLink } from '../lib/whatsapp';

interface Props {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

export const BookingConfirmationModal: React.FC<Props> = ({ booking, isOpen, onClose }) => {
  useModal(isOpen, onClose);
  if (!isOpen || !booking) return null;

  const villaTitle = typeof booking.villa === 'object' ? booking.villa.title : '';
  const checkInDate = new Date(booking.checkIn).toLocaleDateString('en-MY', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const checkOutDate = new Date(booking.checkOut).toLocaleDateString('en-MY', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

  const whatsappUrl = waLink(HOST_WHATSAPP, guestBookingMessage(booking));


  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#FFF9F5] rounded-3xl shadow-2xl overflow-hidden animate-modal-slide-up p-6 sm:p-8">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100"><X className="w-5 h-5" /></button>

        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </div>
          <h2 className="font-['League_Spartan',sans-serif] text-2xl font-bold text-[#1A2A2B]">Your dates are on hold</h2>
          <p className="text-sm text-slate-600">We’ve held these dates for you for {PENDING_HOLD_HOURS} hours. Send your booking summary on WhatsApp and we’ll reply with payment details to confirm it.</p>

          <div className="bg-white rounded-2xl p-4 border border-orange-100/50 text-left space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase">Booking Reference</span>
              <span className="font-mono font-bold text-[#FF7E5F] text-lg">{booking.bookingRef}</span>
            </div>
            <div className="flex items-center gap-2 text-sm"><MapPin className="w-4 h-4 text-[#FF7E5F] shrink-0" />{villaTitle}</div>
            <div className="flex items-center gap-2 text-sm"><Calendar className="w-4 h-4 text-[#2EB5B2] shrink-0" />{checkInDate} — {checkOutDate} ({booking.nights} nights)</div>
            <div className="flex items-center gap-2 text-sm"><Users className="w-4 h-4 text-[#FFB800] shrink-0" />{booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}</div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="font-bold">Total</span>
              <span className="font-bold text-lg">RM{booking.totalPrice.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />Security deposit: RM{booking.securityDeposit} (refundable)</div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-base transition-all shadow-md flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-5 h-5" />
            Send booking on WhatsApp
          </a>

          <div className="bg-emerald-50 rounded-xl p-3 text-xs text-emerald-800 border border-emerald-200">
            WhatsApp didn’t open? Tap the green button. We usually reply within 15 minutes. Keep your booking reference to look up your booking later.
          </div>

          <button onClick={onClose} className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-all text-sm">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
