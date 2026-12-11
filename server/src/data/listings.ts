/**
 * Listing content for the five villas, taken from the owner's own Airbnb
 * listings (December 2026). This is the source of truth for everything a guest
 * reads about a villa: capacity, rooms, description, amenities, rules, photos
 * and the Airbnb rating shown on the site.
 *
 * Prices and iCal settings are deliberately NOT here: they are managed in the
 * admin dashboard and must never be reset by a deploy.
 *
 * Bump LISTING_CONTENT_VERSION after editing this file. On the next server
 * start, applyListingContent() writes these fields to every villa whose stored
 * contentVersion is older, once.
 */

export const LISTING_CONTENT_VERSION = 5;

const HOST = {
  name: 'PD Holiday Villas',
  avatarUrl: '/logo-sm.png',
  superhost: false,
  responseRate: 'Usually replies within 15 mins',
};

/**
 * Photos live in client/public/villas/<folder>/NN.webp (plus sm/ and xs/ copies).
 * Photos are cached for a year, so a replaced gallery goes in a new folder.
 */
function photos(folder: string, title: string, count: number, coverIndex = 1) {
  const order = [coverIndex, ...Array.from({ length: count }, (_, i) => i + 1).filter((n) => n !== coverIndex)];
  return order.map((n, i) => ({
    url: `/villas/${folder}/${String(n).padStart(2, '0')}.webp`,
    alt: `${title}, photo ${i + 1} of ${count}`,
  }));
}

export interface ListingContent {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  fullDescription: string;
  category: 'Beachfront' | 'Ocean View' | 'Private Pool' | 'Family Chalet' | 'Romantic Escape';
  badgeCategory: string;
  sleepsCount: number;
  bedrooms: number;
  bathrooms: number;
  bedsSummary: string;
  rating: number;
  reviewsCount: number;
  securityDeposit: number;
  images: { url: string; alt: string }[];
  amenities: string[];
  highlights: string[];
  houseRules: string[];
  checkInTime: string;
  checkOutTime: string;
  location: string;
  distanceToBeach: string;
  host: typeof HOST;
  airbnbUrl: string;
}

const DEPOSIT_NOTE = (amount: number) =>
  `A refundable security deposit of RM${amount.toLocaleString()} is required before check-in and returned in full if there is no damage.`;

export const listings: ListingContent[] = [
  {
    slug: 'the-bay-beachfront-villa',
    title: 'The Bay Beachfront Villa',
    tagline: 'Private seafront villa with direct beach access, a big pool with a children’s section, and room for large family gatherings.',
    description: 'Private seafront villa with direct beach access, pool and BBQ area. Up to 26 guests.',
    fullDescription:
      'The Bay is a private seafront holiday villa with direct access to the beach — the perfect place for families and friends looking for an action-packed or relaxing coastal escape. ' +
      'It is a truly exclusive holiday home, suitable for large family gatherings and small events, with an amazing Port Dickson sea view. ' +
      'The private pool has a separate children’s section, and the covered seafront BBQ and dining area seats a big group. ' +
      'A community park is right outside, and the PD Clock Tower area is about an 8-minute walk away. Up to 26 guests.',
    category: 'Beachfront',
    badgeCategory: 'SEAFRONT · UP TO 26 PAX',
    sleepsCount: 26,
    bedrooms: 5,
    bathrooms: 7,
    bedsSummary: '',
    rating: 5.0,
    reviewsCount: 2,
    securityDeposit: 1000,
    images: photos('the-bay-beachfront-villa', 'The Bay Beachfront Villa', 64, 9),
    amenities: [
      'Direct beach access', 'Private pool with children’s section', 'Seafront BBQ grill and outdoor dining area',
      'Big kitchen with cooking basics', 'Smart TV', 'Free Wi-Fi', 'Dedicated workspace', 'Air conditioning',
      'Outdoor shower', 'Hair dryer', 'Iron', 'Fire extinguisher', 'First aid kit', 'Free parking on premises',
    ],
    highlights: [
      'Seafront villa with direct access to the beach',
      'Private pool with a separate children’s section',
      'Covered seafront BBQ and dining area for big groups',
      'About an 8-minute walk to the PD Clock Tower area',
    ],
    houseRules: [
      'No smoking, including vaping and e-cigarettes',
      'No pets',
      'Commercial photography and filming allowed',
      DEPOSIT_NOTE(1000),
    ],
    checkInTime: 'After 3:00 PM',
    checkOutTime: 'Before 12:00 PM',
    location: 'Port Dickson town seafront, near the PD Clock Tower',
    distanceToBeach: 'Direct beach access',
    host: HOST,
    airbnbUrl: 'https://www.airbnb.com/rooms/1111217174047540352',
  },
  {
    slug: 'bella-vista-beachfront-villa',
    title: 'Bella Vista Beachfront Villa',
    tagline: 'Beachfront villa on Port Dickson’s coastline with a deep private pool, fenced garden and outdoor kitchen.',
    description: 'Beachfront villa with private pool, fenced garden and outdoor kitchen. Up to 26 guests.',
    fullDescription:
      'Situated along Port Dickson’s coastline, Bella Vista is the perfect place for families and friends seeking an action-packed or relaxing coastal escape. ' +
      'It is a truly exclusive holiday home, suitable for large family gatherings and small events, with Port Dickson beach as the backdrop. ' +
      'The private pool sits in a fully fenced garden alongside an outdoor kitchen and BBQ area, and the villa has six bedrooms with 11 beds. Up to 26 guests.',
    category: 'Beachfront',
    badgeCategory: 'BEACHFRONT · UP TO 26 PAX',
    sleepsCount: 26,
    bedrooms: 6,
    bathrooms: 6,
    bedsSummary: '11 beds across 6 bedrooms',
    rating: 4.88,
    reviewsCount: 26,
    securityDeposit: 1000,
    images: photos('bella-vista-beachfront-villa', 'Bella Vista Beachfront Villa', 52),
    amenities: [
      'Beachfront with beach view', 'Private pool', 'Private fenced garden', 'Private outdoor kitchen', 'BBQ grill and utensils',
      'Outdoor dining area', 'Private patio or balcony', 'Kitchen with oven, gas stove, microwave and dishwasher',
      'Refrigerator and freezer', 'Rice maker, toaster, kettle and coffee', 'Dining table',
      'Free washer in unit', 'Towels, bed linen and toiletries', 'Extra pillows and blankets', 'Room-darkening shades',
      'Air conditioning and ceiling fans', 'TV', 'Free Wi-Fi', 'Dedicated workspace', 'Books and reading material',
      'Window guards', 'Outdoor shower', 'Fire extinguisher', 'First aid kit', 'Free parking on premises',
    ],
    highlights: [
      'Beachfront villa with direct beach access',
      'Deep, spacious private pool that guests single out in reviews',
      'Fully fenced garden with outdoor kitchen and BBQ area',
      'Rated 4.88 from 26 Airbnb reviews',
    ],
    houseRules: [
      'No smoking, including vaping and e-cigarettes',
      'No pets',
      'The pool is about 1.5 m deep and has no gate or lock — please supervise children',
      DEPOSIT_NOTE(1000),
    ],
    checkInTime: '3:00 PM – 7:00 PM',
    checkOutTime: 'Before 12:00 PM',
    location: 'Port Dickson coastline',
    distanceToBeach: 'Beachfront',
    host: HOST,
    airbnbUrl: 'https://www.airbnb.com/rooms/52976174',
  },
  {
    slug: 'sounds-of-the-sea-seafront-villa',
    title: 'Sound of the Sea Seafront Villa',
    tagline: 'Seaside villa with breathtaking ocean and sunset views, beach access, a private pool and sea-view terraces.',
    description: 'Seaside villa with ocean views, beach access, private pool and BBQ. Pets welcome.',
    fullDescription:
      'Nestled along the coastline, Sound of the Sea offers breathtaking ocean views, beach access, sunset views and real comfort. ' +
      'Each room blends modern amenities with coastal charm, giving you a retreat for relaxation. ' +
      'Swim in the private pool set in a big lawn above the sea, cook in the fully equipped kitchen or fire up the BBQ, and enjoy your meals on the sea-view terrace. ' +
      'Perfect for family holidays, romantic getaways or exclusive events. Glory Beach Resort’s park is about a 10-minute walk away.',
    category: 'Ocean View',
    badgeCategory: 'SEA VIEW · PETS WELCOME',
    sleepsCount: 16,
    bedrooms: 4,
    bathrooms: 4,
    bedsSummary: '',
    rating: 5.0,
    reviewsCount: 2,
    securityDeposit: 1000,
    images: photos('sounds-of-the-sea-seafront-villa', 'Sound of the Sea Seafront Villa', 37),
    amenities: [
      'Beach access from the property', 'Private pool', 'Sea-view balcony and terraces', 'BBQ grill and utensils',
      'Fully equipped kitchen with cooking basics', 'Freezer', 'Bread maker', 'Air conditioning and ceiling fans', 'TV',
      'Free Wi-Fi and ethernet connection', 'Dedicated workspace', 'Hair dryer', 'Iron and drying rack', 'Wardrobe and hangers',
      'Fire extinguisher', 'First aid kit', 'Free parking on premises', 'Pets allowed (1 maximum)', 'Host greets you',
    ],
    highlights: [
      'Ocean and sunset views from the terraces and balcony',
      'Beach access right from the property',
      'Private pool, BBQ area and fully equipped kitchen',
      'A group of 15 praised the comfortable beds, pool and sea-view balcony',
    ],
    houseRules: [
      'Quiet hours 11:00 PM – 7:00 AM',
      'Pets allowed, 1 maximum',
      'The villa has stairs',
      'Commercial photography and filming allowed',
      DEPOSIT_NOTE(1000),
    ],
    checkInTime: 'After 3:00 PM',
    checkOutTime: 'Before 12:00 PM',
    location: 'Port Dickson coast, near Glory Beach Resort',
    distanceToBeach: 'Beach access from the property',
    host: HOST,
    airbnbUrl: 'https://www.airbnb.com/rooms/1172349812279950018',
  },
  {
    slug: 'nuri-holiday-villa',
    title: 'The Nuri Holiday Villa',
    tagline: 'Exclusive five-bedroom Balinese-inspired villa with a private pool, poolside gazebo and total privacy, two minutes from the beach.',
    description: 'Private five-bedroom Balinese-inspired villa with pool and gazebo, 2-minute walk to the beach.',
    fullDescription:
      'The Nuri is an exclusive luxury villa with a private pool and a poolside gazebo in Port Dickson. ' +
      'It is curated with high-grade Balinese décor to give you a peaceful, unconventional kind of luxury. ' +
      'A private five-bedroom villa with complete privacy, set in a walled garden with its own swimming pool — and just a 2-minute walk to the beach. ' +
      'Parks and dining options are close by.',
    category: 'Family Chalet',
    badgeCategory: 'BALINESE · PRIVATE POOL',
    sleepsCount: 16,
    bedrooms: 5,
    bathrooms: 4,
    bedsSummary: 'Beds: 2 king, 3 queen, plus floor mattresses',
    rating: 4.68,
    reviewsCount: 59,
    securityDeposit: 500,
    images: photos('nuri-holiday-villa-2026', 'The Nuri Holiday Villa', 39),
    amenities: [
      'Private pool', 'Poolside gazebo', 'Private fenced garden', 'BBQ grill', 'Patio or balcony',
      'Kitchen with refrigerator, microwave and cooking basics', 'Air conditioning', 'TV', 'Free Wi-Fi', 'Dedicated workspace',
      'Towels, bed linen and toiletries', 'Hot water', 'Hair dryer', 'Iron', 'Fire extinguisher', 'First aid kit',
      'Private entrance', 'Parking for 2 cars, plus free street parking', 'Host greets you',
    ],
    highlights: [
      'Private pool and poolside gazebo in a walled garden',
      'Balinese-inspired décor throughout',
      '2-minute walk to the beach',
      'Rated 4.68 from 59 Airbnb reviews — guests praise how clean and spacious it is',
    ],
    houseRules: [
      'No smoking, including vaping and e-cigarettes',
      'No pets',
      'No parties or events',
      'Quiet hours 10:00 PM – 9:00 AM',
      'No durians inside the villa — they may be eaten by the pool (RM200 clean-up charge if the smell is found indoors)',
      'Please keep furniture where you find it; damage is chargeable',
      'The pool is about 1.4–1.5 m deep — bring floats for children who cannot swim',
      'Parking on the premises is for 2 cars; street parking is free',
      'Not suitable for infants under 2',
      DEPOSIT_NOTE(500),
    ],
    checkInTime: '3:00 PM – 8:00 PM',
    checkOutTime: 'Before 12:00 PM',
    location: 'Port Dickson',
    distanceToBeach: '2-min walk to the beach',
    host: HOST,
    airbnbUrl: 'https://www.airbnb.com/rooms/41271038',
  },
  {
    slug: 'birds-nest-holiday-villa',
    title: 'Bird’s Nest Holiday Villa',
    tagline: 'Totally private four-bedroom Balinese-inspired bungalow with its own pool and garden, a minute’s walk from the beach.',
    description: 'Private four-bedroom Balinese-inspired bungalow with pool and garden, a minute from the beach.',
    fullDescription:
      'The Bird’s Nest is a totally private property: a bungalow with four Balinese-inspired master bedrooms, a charming retreat for families who want to experience the calm and peacefulness of beach life. ' +
      'The bungalow is a minute’s walk to the beach and has its own private swimming pool in a well-maintained garden for endless carefree hours. ' +
      'Privacy assured — you have the entire bungalow. The PD Clock Tower Recreation Centre is about a 5-minute walk away.',
    category: 'Private Pool',
    badgeCategory: 'BALINESE BUNGALOW',
    sleepsCount: 14,
    bedrooms: 4,
    bathrooms: 4,
    bedsSummary: 'Beds: 1 king, 3 queen, plus floor mattresses',
    rating: 4.65,
    reviewsCount: 68,
    securityDeposit: 500,
    images: photos('birds-nest-holiday-villa-2026', 'Bird’s Nest Holiday Villa', 48),
    amenities: [
      'Private pool', 'Landscaped garden', 'Patio or balcony', 'Kitchen with cooking basics, dishes and cutlery',
      '42" HDTV with Netflix', 'Air conditioning', 'Free Wi-Fi', 'Dedicated workspace', 'Towels, bed linen and toiletries',
      'Hair dryer', 'Shampoo', 'Iron', 'Fire extinguisher', 'First aid kit', 'Private entrance', 'Free parking on premises',
    ],
    highlights: [
      'Totally private bungalow with four master bedrooms',
      'Private pool in a well-kept tropical garden',
      'A minute’s walk to the beach, 5 minutes to the PD Clock Tower',
      'Rated 4.65 from 68 Airbnb reviews',
    ],
    houseRules: [
      'Families only — no parties or gatherings',
      'No smoking, including vaping and e-cigarettes',
      'No pets',
      'Quiet hours 10:00 PM – 9:00 AM',
      'No durians or strong-smelling food in the fridge',
      'Cooking outdoors in the designated area only',
      'The pool is about 1.2 m deep — please supervise children near the balconies, stairs and pool',
      'Not suitable for infants under 2',
      DEPOSIT_NOTE(500),
    ],
    checkInTime: 'After 3:00 PM',
    checkOutTime: 'Before 12:00 PM',
    location: 'Port Dickson, near the PD Clock Tower',
    distanceToBeach: '1-min walk to the beach',
    host: HOST,
    airbnbUrl: 'https://www.airbnb.com/rooms/43703068',
  },
];
