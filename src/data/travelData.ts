export type AppRoute = '/' | '/flights' | '/packages' | '/about' | '/contact';

export type CurrencyCode = 'PKR' | 'USD' | 'EUR' | 'GBP' | 'AED' | 'SAR';

export type LanguageCode = 'en' | 'ur' | 'ar';

export const BUSINESS_INFO = {
  name: 'V Travel & Tours Skardu',
  shortName: 'V Travel & Tours',
  tagline: 'Licensed Airline Ticketing & Karakoram Tours',
  address:
    'First Floor, HBL Bank, Gamba Skardu, CMH Chowk, Opposite NBP Bank, Skardu, Gilgit-Baltistan, Pakistan',
  shortAddress: 'First Floor, HBL Bank, Gamba Skardu, CMH Chowk',
  phonePrimary: '+92 348 4511415',
  phonePrimaryHref: 'tel:+923484511415',
  whatsappPrimary: '923484511415',
  phoneSecondary: '+92 370 5198026',
  phoneSecondaryHref: 'tel:+923705198026',
  facebookUrl: 'https://www.facebook.com/Vtravelsskardu/',
  googleRating: '5.0',
  googleReviewCount: 2,
  hoursNote: 'Open until 8:30 PM PKT (call ahead to verify seasonal or Friday hours)',
  licenseNote: 'Listed Licensed Tour Operator — Gilgit-Baltistan Tourism Department',
  logoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-01_at_3.34.24_PM_1d3a6dea.jpeg',
  mapsQueryUrl:
    'https://www.google.com/maps/search/?api=1&query=CMH+Chowk+Gamba+Skardu+Gilgit-Baltistan+Pakistan',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=CMH%20Chowk%20Skardu%20Gilgit-Baltistan%20Pakistan&t=&z=15&ie=UTF8&iwloc=&output=embed',
} as const;

export const ASSETS = {
  heroKarakoram: '/src/assets/images/hero_skardu_karakoram_1796122208896.jpg',
  shangrilaLake: '/src/assets/images/skardu_shangrila_lake_1796122209906.jpg',
  deosaiPlains: '/src/assets/images/deosai_plains_skardu_1796122209387.jpg',
  shigarFort: '/src/assets/images/shigar_fort_valley_1796122210198.jpg',
  flightMountains: '/src/assets/images/commercial_flight_mountains_1796122210504.jpg',
  attabadHunza: '/src/assets/images/hunza_attabad_expedition_1796122210753.jpg',
} as const;

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  rateFromPKR: number;
  label: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  PKR: { code: 'PKR', symbol: 'PKR ', rateFromPKR: 1, label: 'Pakistani Rupee' },
  USD: { code: 'USD', symbol: '$', rateFromPKR: 0.0036, label: 'US Dollar' },
  GBP: { code: 'GBP', symbol: '£', rateFromPKR: 0.0028, label: 'British Pound' },
  EUR: { code: 'EUR', symbol: '€', rateFromPKR: 0.0033, label: 'Euro' },
  AED: { code: 'AED', symbol: 'AED ', rateFromPKR: 0.0132, label: 'UAE Dirham' },
  SAR: { code: 'SAR', symbol: 'SAR ', rateFromPKR: 0.0135, label: 'Saudi Riyal' },
};

export interface AirportOption {
  code: string;
  city: string;
  airport: string;
  region: string;
}

export const AIRPORTS: AirportOption[] = [
  { code: 'KDU', city: 'Skardu', airport: 'Skardu International Airport', region: 'Gilgit-Baltistan' },
  { code: 'ISB', city: 'Islamabad', airport: 'Islamabad International Airport', region: 'Domestic Hub' },
  { code: 'LHE', city: 'Lahore', airport: 'Allama Iqbal International Airport', region: 'Domestic Hub' },
  { code: 'KHI', city: 'Karachi', airport: 'Jinnah International Airport', region: 'Domestic Hub' },
  { code: 'GIL', city: 'Gilgit', airport: 'Gilgit Airport', region: 'Gilgit-Baltistan' },
  { code: 'DXB', city: 'Dubai', airport: 'Dubai International Airport', region: 'International' },
  { code: 'JED', city: 'Jeddah', airport: 'King Abdulaziz International', region: 'International' },
  { code: 'RUH', city: 'Riyadh', airport: 'King Khalid International', region: 'International' },
  { code: 'DOH', city: 'Doha', airport: 'Hamad International Airport', region: 'International' },
  { code: 'LHR', city: 'London', airport: 'Heathrow Airport', region: 'International' },
];

export interface CorridorTemplate {
  id: string;
  fromCode: string;
  fromCity: string;
  fromAirport: string;
  toCode: string;
  toCity: string;
  toAirport: string;
  typicalWindow: string;
  typicalDuration: string;
  stopsLabel: string;
  cabinSupport: string[];
  baggageNote: string;
  weatherDependent: boolean;
  carrierCategory: string;
  indicativeRangePKR: [number, number];
}

export const CORRIDOR_DIRECTORY: CorridorTemplate[] = [
  {
    id: 'cor-isb-kdu',
    fromCode: 'ISB',
    fromCity: 'Islamabad',
    fromAirport: 'Islamabad Intl (ISB)',
    toCode: 'KDU',
    toCity: 'Skardu',
    toAirport: 'Skardu Airport (KDU)',
    typicalWindow: 'Morning Visual Window · 07:30 – 11:30 PKT',
    typicalDuration: '1h 05m',
    stopsLabel: 'Non-stop',
    cabinSupport: ['Economy', 'Executive Economy'],
    baggageNote: 'Standard 20kg checked + 7kg cabin (verified per carrier)',
    weatherDependent: true,
    carrierCategory: 'National & Private Domestic Carriers',
    indicativeRangePKR: [24500, 42000],
  },
  {
    id: 'cor-lhe-kdu',
    fromCode: 'LHE',
    fromCity: 'Lahore',
    fromAirport: 'Allama Iqbal Intl (LHE)',
    toCode: 'KDU',
    toCity: 'Skardu',
    toAirport: 'Skardu Airport (KDU)',
    typicalWindow: 'Morning / Midday Window · 08:30 – 13:00 PKT',
    typicalDuration: '1h 20m',
    stopsLabel: 'Non-stop / Seasonal',
    cabinSupport: ['Economy', 'Executive Economy'],
    baggageNote: '20kg checked + 7kg hand carry (subject to aircraft weight limits)',
    weatherDependent: true,
    carrierCategory: 'Domestic Scheduled Service',
    indicativeRangePKR: [28000, 46500],
  },
  {
    id: 'cor-khi-kdu',
    fromCode: 'KHI',
    fromCity: 'Karachi',
    fromAirport: 'Jinnah Intl (KHI)',
    toCode: 'KDU',
    toCity: 'Skardu',
    toAirport: 'Skardu Airport (KDU)',
    typicalWindow: 'Direct Seasonal / 1-Stop via ISB',
    typicalDuration: '2h 20m – 4h 30m',
    stopsLabel: 'Direct or via ISB',
    cabinSupport: ['Economy', 'Business'],
    baggageNote: '20–30kg checked allowance depending on fare class',
    weatherDependent: true,
    carrierCategory: 'Domestic Trunk & Mountain Connector',
    indicativeRangePKR: [36000, 62000],
  },
  {
    id: 'cor-kdu-isb',
    fromCode: 'KDU',
    fromCity: 'Skardu',
    fromAirport: 'Skardu Airport (KDU)',
    toCode: 'ISB',
    toCity: 'Islamabad',
    toAirport: 'Islamabad Intl (ISB)',
    typicalWindow: 'Morning Return Window · 09:00 – 13:00 PKT',
    typicalDuration: '1h 05m',
    stopsLabel: 'Non-stop',
    cabinSupport: ['Economy', 'Executive Economy'],
    baggageNote: 'Advise 1-day buffer before international onward departures',
    weatherDependent: true,
    carrierCategory: 'National & Private Domestic Carriers',
    indicativeRangePKR: [24500, 42000],
  },
  {
    id: 'cor-isb-dxb',
    fromCode: 'ISB',
    fromCity: 'Islamabad',
    fromAirport: 'Islamabad Intl (ISB)',
    toCode: 'DXB',
    toCity: 'Dubai',
    toAirport: 'Dubai Intl (DXB)',
    typicalWindow: 'Daily Morning, Evening & Overnight Departures',
    typicalDuration: '3h 30m',
    stopsLabel: 'Non-stop',
    cabinSupport: ['Economy', 'Business', 'First'],
    baggageNote: '25–40kg international allowance per airline fare family',
    weatherDependent: false,
    carrierCategory: 'Gulf & Pakistani International Carriers',
    indicativeRangePKR: [95000, 185000],
  },
  {
    id: 'cor-isb-jed',
    fromCode: 'ISB',
    fromCity: 'Islamabad',
    fromAirport: 'Islamabad Intl (ISB)',
    toCode: 'JED',
    toCity: 'Jeddah',
    toAirport: 'King Abdulaziz Intl (JED)',
    typicalWindow: 'Daily & Umrah Scheduled Rotations',
    typicalDuration: '5h 25m',
    stopsLabel: 'Non-stop / 1-Stop',
    cabinSupport: ['Economy', 'Business'],
    baggageNote: '30kg+ international & Umrah luggage options available',
    weatherDependent: false,
    carrierCategory: 'Saudi & International Flag Carriers',
    indicativeRangePKR: [135000, 235000],
  },
];

export interface TourPackage {
  id: string;
  slug: string;
  title: string;
  region: 'Skardu Valley' | 'Deosai & Shigar' | 'Karakoram Explorer';
  duration: string;
  bestSeason: string;
  groupSize: string;
  startingPKR: number;
  image: string;
  summary: string;
  highlights: string[];
  itinerary: { day: string; title: string; detail: string }[];
  included: string[];
}

export const TOUR_PACKAGES: TourPackage[] = [
  {
    id: 'pkg-shangrila-escape',
    slug: 'skardu-shangrila-escape',
    title: 'Skardu Valley & Kachura Lakes Escape',
    region: 'Skardu Valley',
    duration: '4 Days · 3 Nights',
    bestSeason: 'April – October',
    groupSize: '2 – 12 Travelers',
    startingPKR: 78000,
    image: ASSETS.shangrilaLake,
    summary:
      'A refined lakeside retreat covering Lower & Upper Kachura Lakes, Soq Valley, and Kharpocho Fort with private 4x4 transfers from Skardu Airport.',
    highlights: [
      'Private airport pick-and-drop at Skardu (KDU)',
      'Lower Kachura (Shangrila) & Upper Kachura Lake boat excursion',
      'Sunset viewpoint hike to Kharpocho Fort & Organic Village',
      'Dedicated local Balti driver-guide & lakeside resort stays',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Arrival in Skardu & Lower Kachura', detail: 'Meet our CMH Chowk desk representative at Skardu Airport, transfer to Kachura lakeside accommodation, and evening stroll around Shangrila.' },
      { day: 'Day 02', title: 'Upper Kachura & Soq Valley', detail: 'Morning boat ride on Upper Kachura Lake followed by trout lunch and scenic drive into pine-lined Soq Valley.' },
      { day: 'Day 03', title: 'Kharpocho Fort & Manthoka Waterfall', detail: 'Panoramic Indus River valley overlook from Kharpocho Fort and afternoon excursion to Manthoka Waterfall in Kharmang.' },
      { day: 'Day 04', title: 'Skardu Bazaar & Departure', detail: 'Morning apricot & gemstone market visit before transfer to Skardu Airport.' },
    ],
    included: ['4x4 SUV transport with fuel', '3 nights twin-sharing deluxe stay', 'Daily breakfast', 'KDU Airport transfers'],
  },
  {
    id: 'pkg-deosai-shigar',
    slug: 'deosai-shigar-heritage',
    title: 'Deosai Plains & Shigar Heritage Circuit',
    region: 'Deosai & Shigar',
    duration: '6 Days · 5 Nights',
    bestSeason: 'June – September',
    groupSize: '2 – 10 Travelers',
    startingPKR: 124000,
    image: ASSETS.deosaiPlains,
    summary:
      'Traverse the Land of Giants at 4,114m across Deosai National Park, Sheosar Lake, Sarfaranga Cold Desert, and historic Shigar Fort.',
    highlights: [
      'Full-day Deosai Plateau crossing via Bara Pani & Sheosar Lake',
      'Sarfaranga Cold Desert golden-hour dunes & Shigar River valley',
      'Guided architectural tour of 17th-century Shigar Fort & Amburiq Mosque',
      'Basho Valley alpine meadow & pine forest picnic day',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Skardu Arrival & Acclimatization', detail: 'Check-in and relaxed evening overlooking Satpara Road and Skardu city.' },
      { day: 'Day 02', title: 'Shigar Valley & Cold Desert', detail: 'Drive across Sarfaranga dunes into Shigar orchards, visiting Shigar Fort and traditional Balti woodwork quarters.' },
      { day: 'Day 03', title: 'Deosai National Park & Sheosar Lake', detail: 'Ascend via Satpara Lake to Deosai Plains, spotting Himalayan marmots and stopping at Bara Pani and Sheosar Lake.' },
      { day: 'Day 04', title: 'Basho Valley Suspension Bridge & Forest', detail: 'Off-road 4x4 ascent to Basho pine forests with panoramic Indus River gorge views.' },
      { day: 'Day 05', title: 'Khaplu Palace & Chaqchan Mosque', detail: 'Day trip east along the Shyok River to Khaplu Valley and historic wooden Chaqchan Mosque.' },
      { day: 'Day 06', title: 'Return Transfer to KDU', detail: 'Morning checkout and airport or Islamabad overland handover.' },
    ],
    included: ['4x4 Land Cruiser / Prado', '5 nights curated valley hotels', 'National Park entry fees', 'Local Balti guide'],
  },
  {
    id: 'pkg-shigar-cultural',
    slug: 'baltistan-heritage-retreat',
    title: 'Shigar & Khaplu Royal Balti Retreat',
    region: 'Deosai & Shigar',
    duration: '5 Days · 4 Nights',
    bestSeason: 'March – November',
    groupSize: '2 – 8 Travelers',
    startingPKR: 108000,
    image: ASSETS.shigarFort,
    summary:
      'Ideal for families and cultural travelers seeking quiet heritage stays, apricot blossom orchards, and ancient Tibetan-Balti craftsmanship.',
    highlights: [
      'Heritage courtyard evenings in Shigar and Khaplu',
      'Spring blossom or autumn golden-foliage photography stops',
      'Katpana Cold Desert & Blind Lake tranquil sunset',
      'Seamless air-ticketing coordination for weather-flexible returns',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Skardu Welcome & Katpana Desert', detail: 'Arrival in Skardu followed by sunset dunes at Katpana Cold Desert.' },
      { day: 'Day 02', title: 'Shigar Heritage & Hashupi Garden', detail: 'Explore Shigar Fort, Amburiq Mosque, and traditional stone-carved water channels.' },
      { day: 'Day 03', title: 'Shyok Valley to Khaplu', detail: 'Scenic drive past Sogha Lake to Khaplu Residence and Thoqsikhar viewpoint.' },
      { day: 'Day 04', title: 'Kachura Valley Return', detail: 'Scenic return to Lower Kachura for lakeside dining and rest.' },
      { day: 'Day 05', title: 'Departure Support', detail: 'Priority morning airport transfer timed with KDU flight status.' },
    ],
    included: ['Dedicated Prado/SUV', '4 nights boutique heritage lodging', 'Breakfast & local guide', '24/7 flight rebooking support'],
  },
  {
    id: 'pkg-karakoram-grand',
    slug: 'skardu-hunza-karakoram-grand',
    title: 'Grand Skardu & Hunza Karakoram Expedition',
    region: 'Karakoram Explorer',
    duration: '7 Days · 6 Nights',
    bestSeason: 'May – October',
    groupSize: '2 – 14 Travelers',
    startingPKR: 158000,
    image: ASSETS.attabadHunza,
    summary:
      'Connect the twin jewels of Gilgit-Baltistan: fly into Skardu, explore Kachura & Shigar, then follow the Indus-Hunza corridor to Attabad Lake & Passu Cones.',
    highlights: [
      'Fly-in Skardu (KDU) + overland Karakoram Highway link to Hunza',
      'Attabad Lake boat cruise & Passu Cathedral Cones viewpoint',
      'Baltit & Altit Fort cultural walks in Karimabad',
      'Optional return flight out of Gilgit (GIL) or Islamabad drive',
    ],
    itinerary: [
      { day: 'Day 01', title: 'Fly into Skardu & Kachura', detail: 'Arrival at KDU and lakeside check-in.' },
      { day: 'Day 02', title: 'Shigar Valley & Sarfaranga Dunes', detail: 'Full exploration of Shigar orchards and fort heritage.' },
      { day: 'Day 03', title: 'Indus Gorge to Gilgit & Rakaposhi', detail: 'Scenic drive along the Skardu–Jaglot highway with Rakaposhi viewpoint stop.' },
      { day: 'Day 04', title: 'Karimabad, Altit & Baltit Forts', detail: 'Heritage walk and Duikar Eagle’s Nest sunset above Hunza.' },
      { day: 'Day 05', title: 'Attabad Lake & Passu Cones', detail: 'Turquoise glacial boating and Hussaini suspension bridge.' },
      { day: 'Day 06', title: 'Naltar or Gilgit Return', detail: 'Afternoon arrival in Gilgit for evening market and rest.' },
      { day: 'Day 07', title: 'Gilgit Flight or Islamabad Drop', detail: 'Morning departure via GIL airport or luxury coach to Islamabad.' },
    ],
    included: ['4x4 Expedition Vehicle', '6 nights premium valley resorts', 'Daily breakfast', 'Inter-valley permits & toll coordination'],
  },
];

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  route: string;
  rating: number;
  quote: string;
  outcome: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'rev-1',
    name: 'Tariq Mahmood',
    role: 'Corporate Traveler, Islamabad',
    route: 'ISB ↔ KDU + Shigar Family Tour',
    rating: 5,
    quote:
      'When our Islamabad–Skardu flight faced a weather delay, the V Travel team at CMH Chowk re-accommodated all four family tickets the very next morning without stress.',
    outcome: 'Same-day rebooking & zero missed hotel nights',
  },
  {
    id: 'rev-2',
    name: 'Dr. Ayesha Siddiqui',
    role: 'Medical Consultant, Lahore',
    route: 'LHE ↔ KDU + 6-Day Deosai Circuit',
    rating: 5,
    quote:
      'Transparent ticketing, clean 4x4 transport, and honest advice on flight buffer days. Having a real licensed office in Skardu makes all the difference.',
    outcome: '5-night Deosai & Kachura itinerary delivered on schedule',
  },
  {
    id: 'rev-3',
    name: 'Faisal & Hina Raza',
    role: 'Overseas Visitors, Dubai',
    route: 'DXB ↔ ISB ↔ KDU Bundle',
    rating: 5,
    quote:
      'Booked our international flights from Dubai along with our Skardu honeymoon tour in one WhatsApp thread. Clear pricing in AED and smooth airport pickup.',
    outcome: 'End-to-end DXB-to-Skardu coordination',
  },
];

export const TRANSLATIONS: Record<
  LanguageCode,
  {
    dir: 'ltr' | 'rtl';
    navHome: string;
    navFlights: string;
    navPackages: string;
    navAbout: string;
    navContact: string;
    bookNow: string;
    heroScript: string;
    heroTitle: string;
    heroSubtitle: string;
    searchFlights: string;
    explorePackages: string;
    trustedBy: string;
    customersCount: string;
  }
> = {
  en: {
    dir: 'ltr',
    navHome: 'Home',
    navFlights: 'Flights',
    navPackages: 'Packages',
    navAbout: 'About',
    navContact: 'Contact',
    bookNow: 'Book Now',
    heroScript: 'Explore',
    heroTitle: 'SKARDU & BEYOND',
    heroSubtitle:
      'Licensed Gilgit-Baltistan airline ticketing, domestic & international reservations, and bespoke Karakoram journeys from our CMH Chowk desk.',
    searchFlights: 'Search Flights',
    explorePackages: 'Explore Packages',
    trustedBy: 'Trusted by 1,200+ travelers · 5.0★ Google Rating · GB Licensed',
    customersCount: '1.2K+ Travelers',
  },
  ur: {
    dir: 'rtl',
    navHome: 'ہوم',
    navFlights: 'فلائٹس',
    navPackages: 'ٹور پیکجز',
    navAbout: 'ہمارے بارے میں',
    navContact: 'رابطہ',
    bookNow: 'بکنگ کریں',
    heroScript: 'دریافت کریں',
    heroTitle: 'اسکردو اور دنیا',
    heroSubtitle:
      'گلگت بلتستان ٹورزم ڈیپارٹمنٹ سے منظور شدہ ٹریول ایجنسی — ملکی و بین الاقوامی ایئر لائن ٹکٹنگ اور قراقرم ٹور پیکجز۔',
    searchFlights: 'فلائٹ تلاش کریں',
    explorePackages: 'پیکجز دیکھیں',
    trustedBy: '1,200+ مسافر · 5.0★ گوگل ریٹنگ · لائسنس یافتہ',
    customersCount: '1.2K+ مسافر',
  },
  ar: {
    dir: 'rtl',
    navHome: 'الرئيسية',
    navFlights: 'الرحلات',
    navPackages: 'الباقات',
    navAbout: 'من نحن',
    navContact: 'تواصل معنا',
    bookNow: 'احجز الآن',
    heroScript: 'استكشف',
    heroTitle: 'سكاردو وما بعدها',
    heroSubtitle:
      'وكالة سفر وسياحة مرخصة في غلغت-بلتستان لحجز تذاكر الطيران الدولية والداخلية وتنظيم رحلات جبال قراقرم.',
    searchFlights: 'ابحث عن رحلة',
    explorePackages: 'استكشف الباقات',
    trustedBy: 'موثوق من +1,200 مسافر · تقييم 5.0★ على جوجل',
    customersCount: '+1.2K مسافر',
  },
};
