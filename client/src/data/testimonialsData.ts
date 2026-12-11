import type { GuestReview } from '../types';

/**
 * Real guest reviews from the villas' Airbnb listings, quoted word for word
 * ("…" marks where a long review was shortened). Collected December 2026.
 * Only add reviews a guest actually wrote; never edit their words.
 */
export const GUEST_REVIEWS: GuestReview[] = [
  {
    id: 'thebay-hairul-2026-01',
    guestName: 'Hairul',
    villaId: 'the-bay-beachfront-villa',
    villaTitle: 'The Bay Beachfront Villa',
    rating: 5,
    reviewDate: 'January 2026',
    quote: 'Nice private villa. Excellent scenery. Suitable for family gathering. … Great swimming pools, both for children and adults. Equipped with barbeque stove using gas, big fridge, big kitchen, smart tv, living area. … We really enjoyed staying in.',
    sourceUrl: 'https://www.airbnb.com/rooms/1111217174047540352/reviews',
  },
  {
    id: 'soundofsea-adrian-2024-09',
    guestName: 'Adrian',
    villaId: 'sounds-of-the-sea-seafront-villa',
    villaTitle: 'Sound of the Sea Seafront Villa',
    rating: 5,
    reviewDate: 'September 2024',
    quote: 'Our group of 15 had an incredible stay … The beds were spacious and extremely comfortable … The swimming pool was well-maintained … But the highlight of our stay was undoubtedly the outdoor balcony, offering breathtaking views of the sea.',
    sourceUrl: 'https://www.airbnb.com/rooms/1172349812279950018/reviews',
  },
  {
    id: 'nuri-hillary-2024-06',
    guestName: 'Hillary',
    villaId: 'nuri-holiday-villa',
    villaTitle: 'The Nuri Holiday Villa',
    rating: 5,
    reviewDate: 'June 2024',
    quote: 'Everything was squeaky clean. Hard to find airbnb that is clean nowadays. When we checked in, there was a person showing us all the bedroom, all the toilets and where all the amenities are. … the beach is walking distance only. … Overall a very memorable stay!!',
    sourceUrl: 'https://www.airbnb.com/rooms/41271038/reviews',
  },
  {
    id: 'bellavista-haslinda-2022-09',
    guestName: 'Haslinda',
    villaId: 'bella-vista-beachfront-villa',
    villaTitle: 'Bella Vista Beachfront Villa',
    rating: 5,
    reviewDate: 'September 2022',
    quote: 'We enjoyed staying at this beautiful beachfront villa. The villa was clean and beds were comfy with hotel grade linen. Plenty of towels provided. There was enough parking space for all our cars. … Our favourite seafood restaurant is just a few minutes walk from the villa.',
    sourceUrl: 'https://www.airbnb.com/rooms/52976174/reviews',
  },
  {
    id: 'birdsnest-randolph-2022-07',
    guestName: 'Randolph',
    villaId: 'birds-nest-holiday-villa',
    villaTitle: 'Bird’s Nest Holiday Villa',
    rating: 5,
    reviewDate: 'July 2022',
    quote: 'The bird’s nest is a great location for friends and family. 5 mins away from a beach and very close to PD waterfront as well. Jeff and team are very welcoming and will be on standby to solve any issue that may arise.',
    sourceUrl: 'https://www.airbnb.com/rooms/43703068/reviews',
  },
  {
    id: 'nuri-nazihah-2022-07',
    guestName: 'Nazihah',
    villaId: 'nuri-holiday-villa',
    villaTitle: 'The Nuri Holiday Villa',
    rating: 5,
    reviewDate: 'July 2022',
    quote: 'Jeff was a great host! Responded very quickly, and was very accommodating to our needs/requests. Check-in instructions were super detailed and helpful. The Nuri was very clean. We could not have asked for a better location.',
    sourceUrl: 'https://www.airbnb.com/rooms/41271038/reviews',
  },
  {
    id: 'bellavista-kelvin-2022-04',
    guestName: 'Kelvin',
    villaId: 'bella-vista-beachfront-villa',
    villaTitle: 'Bella Vista Beachfront Villa',
    rating: 5,
    reviewDate: 'April 2022',
    quote: 'Host was very friendly and responsive. Property is as advertised, location is perfect with restaurants and groceries nearby. We had a near perfect staycation over the weekend, alternating between the pool and beautiful beach which is right at the doorstep.',
    sourceUrl: 'https://www.airbnb.com/rooms/52976174/reviews',
  },
  {
    id: 'birdsnest-norezreena-2020-07',
    guestName: 'Nor Ezreena',
    villaId: 'birds-nest-holiday-villa',
    villaTitle: 'Bird’s Nest Holiday Villa',
    rating: 5,
    reviewDate: 'July 2020',
    quote: 'Jeff’s place is super amazing! He is a great host, very helpful and tolerant with our requests. The house is sparkling clean. The pool is big, very enjoyable for big families. The house is also very near to the beach.',
    sourceUrl: 'https://www.airbnb.com/rooms/43703068/reviews',
  },
];
