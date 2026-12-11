import React, { useRef } from 'react';
import { Star, MapPin, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { GUEST_REVIEWS } from '../data/testimonialsData';
import type { Villa } from '../types';

interface Props {
  onSelectVilla: (villa: Villa) => void;
  villas: Villa[];
}

export const GuestExperiencesSection: React.FC<Props> = ({ onSelectVilla, villas }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const cardWidth = scrollRef.current.querySelector('div')?.offsetWidth || 340;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -cardWidth - 20 : cardWidth + 20, behavior: 'smooth' });
  };

  return (
    <section className="px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full py-6 sm:py-10">
      <div className="flex items-end justify-between mb-6 sm:mb-8">
        <div>
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#def1f4] text-[#006a68] text-[10px] sm:text-xs font-bold uppercase tracking-wider mb-3">Airbnb Guest Reviews</span>
          <h2 className="font-['League_Spartan',sans-serif] text-2xl sm:text-4xl font-bold text-[#1A2A2B]">What Our Guests Say</h2>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <button onClick={() => scroll('left')} aria-label="Previous reviews" className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-[#FF7E5F] hover:bg-[#FF7E5F]/5 flex items-center justify-center transition-colors text-slate-500 hover:text-[#FF7E5F]">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button onClick={() => scroll('right')} aria-label="Next reviews" className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-[#FF7E5F] hover:bg-[#FF7E5F]/5 flex items-center justify-center transition-colors text-slate-500 hover:text-[#FF7E5F]">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 -mx-3 px-3 sm:-mx-0 sm:px-0 no-scrollbar"
      >
        {GUEST_REVIEWS.map((r) => (
          <div key={r.id} className="bg-[#FFF9F5] rounded-2xl p-5 border border-orange-100/50 shadow-soft flex flex-col shrink-0 w-[300px] sm:w-[340px] snap-start">
            <div className="flex items-center gap-3 mb-3">
              <div aria-hidden="true" className="w-10 h-10 rounded-full bg-[#ffdad2] text-[#a53b22] font-bold flex items-center justify-center">{r.guestName.charAt(0)}</div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-sm text-[#1A2A2B] truncate">{r.guestName}</h3>
                <p className="text-[11px] text-slate-500">Airbnb review · {r.reviewDate}</p>
              </div>
              <div className="flex items-center gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className={`w-3 h-3 ${i < Math.round(r.rating) ? 'fill-[#FFB800] text-[#FFB800]' : 'text-slate-200'}`} />
                ))}
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed flex-1">“{r.quote}”</p>
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-orange-100/50 text-[11px] text-slate-500">
              <button
                onClick={() => { const v = villas.find((v) => v.slug === r.villaId); if (v) onSelectVilla(v); }}
                className="flex items-center gap-1 py-1.5 hover:text-[#FF7E5F] transition-colors"
              >
                <MapPin className="w-3 h-3" />{r.villaTitle}
              </button>
              <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-[#FF7E5F] transition-colors">
                On Airbnb<ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
