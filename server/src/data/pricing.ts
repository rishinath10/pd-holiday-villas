/**
 * Nightly rates. A night is the date you sleep there (checkout day is free).
 *
 * - base: weekdays and normal weekends (the villa's pricePerNight)
 * - peak: the night before a public holiday, and the Friday and Saturday
 *   nights of any weekend that touches a public holiday (a holiday on Friday,
 *   Saturday, Sunday or Monday)
 *
 * Peak nights are stored as per-date prices, so they show and can be edited
 * in the admin pricing calendar. Bump PRICING_VERSION to apply a change here
 * on the next deploy; it overwrites the base price and these dates' prices.
 */
export const PRICING_VERSION = 1;

export const RATES: Record<string, { base: number; peak: number }> = {
  'the-bay-beachfront-villa': { base: 2800, peak: 3200 },
  'bella-vista-beachfront-villa': { base: 2800, peak: 3200 },
  'sounds-of-the-sea-seafront-villa': { base: 2200, peak: 2500 },
  'birds-nest-holiday-villa': { base: 1500, peak: 1700 },
  'nuri-holiday-villa': { base: 1500, peak: 1700 },
};

/**
 * Public holidays observed in Negeri Sembilan, including replacement days.
 * The 2027 dates are provisional (not yet gazetted, Islamic dates depend on
 * moon sighting): check them against the official list when it is out.
 */
export const PUBLIC_HOLIDAYS: [string, string][] = [
  ['2026-12-25', "Christmas"],
  ['2027-01-01', "New Year"],
  ['2027-01-06', "Israk & Mikraj"],
  ['2027-01-14', "YDPB Negeri Sembilan's birthday"],
  ['2027-01-22', "Thaipusam"],
  ['2027-02-06', "Chinese New Year"],
  ['2027-02-07', "Chinese New Year"],
  ['2027-02-08', "Chinese New Year (replacement)"],
  ['2027-03-10', "Hari Raya Aidilfitri"],
  ['2027-03-11', "Hari Raya Aidilfitri"],
  ['2027-05-01', "Labour Day"],
  ['2027-05-17', "Hari Raya Haji"],
  ['2027-05-20', "Wesak"],
  ['2027-06-06', "Awal Muharram"],
  ['2027-06-07', "Agong's birthday"],
  ['2027-08-15', "Prophet Muhammad's birthday"],
  ['2027-08-16', "Prophet Muhammad's birthday (replacement)"],
  ['2027-08-31', "Merdeka"],
  ['2027-09-16', "Malaysia Day"],
  ['2027-10-28', "Deepavali"],
  ['2027-12-25', "Christmas"],
  ['2027-12-26', "Israk & Mikraj"],
  ['2027-12-27', "Israk & Mikraj (replacement)"],
];

/** Peak nights derived from PUBLIC_HOLIDAYS with the rule above. */
export const PEAK_NIGHTS: { date: string; label: string }[] = [
  { date: '2026-12-24', label: "Eve of Christmas" }, // Thu
  { date: '2026-12-25', label: "Long weekend: Christmas" }, // Fri
  { date: '2026-12-26', label: "Long weekend: Christmas" }, // Sat
  { date: '2026-12-31', label: "Eve of New Year" }, // Thu
  { date: '2027-01-01', label: "Long weekend: New Year" }, // Fri
  { date: '2027-01-02', label: "Long weekend: New Year" }, // Sat
  { date: '2027-01-05', label: "Eve of Israk & Mikraj" }, // Tue
  { date: '2027-01-13', label: "Eve of YDPB Negeri Sembilan's birthday" }, // Wed
  { date: '2027-01-21', label: "Eve of Thaipusam" }, // Thu
  { date: '2027-01-22', label: "Long weekend: Thaipusam" }, // Fri
  { date: '2027-01-23', label: "Long weekend: Thaipusam" }, // Sat
  { date: '2027-02-05', label: "Long weekend: Chinese New Year" }, // Fri
  { date: '2027-02-06', label: "Long weekend: Chinese New Year" }, // Sat
  { date: '2027-02-07', label: "Eve of Chinese New Year (replacement)" }, // Sun
  { date: '2027-03-09', label: "Eve of Hari Raya Aidilfitri" }, // Tue
  { date: '2027-03-10', label: "Eve of Hari Raya Aidilfitri" }, // Wed
  { date: '2027-04-30', label: "Long weekend: Labour Day" }, // Fri
  { date: '2027-05-01', label: "Long weekend: Labour Day" }, // Sat
  { date: '2027-05-14', label: "Long weekend: Hari Raya Haji" }, // Fri
  { date: '2027-05-15', label: "Long weekend: Hari Raya Haji" }, // Sat
  { date: '2027-05-16', label: "Eve of Hari Raya Haji" }, // Sun
  { date: '2027-05-19', label: "Eve of Wesak" }, // Wed
  { date: '2027-06-04', label: "Long weekend: Awal Muharram" }, // Fri
  { date: '2027-06-05', label: "Long weekend: Awal Muharram" }, // Sat
  { date: '2027-06-06', label: "Eve of Agong's birthday" }, // Sun
  { date: '2027-08-13', label: "Long weekend: Prophet Muhammad's birthday" }, // Fri
  { date: '2027-08-14', label: "Long weekend: Prophet Muhammad's birthday" }, // Sat
  { date: '2027-08-15', label: "Eve of Prophet Muhammad's birthday (replacement)" }, // Sun
  { date: '2027-08-30', label: "Eve of Merdeka" }, // Mon
  { date: '2027-09-15', label: "Eve of Malaysia Day" }, // Wed
  { date: '2027-10-27', label: "Eve of Deepavali" }, // Wed
  { date: '2027-12-24', label: "Long weekend: Christmas" }, // Fri
  { date: '2027-12-25', label: "Long weekend: Christmas" }, // Sat
  { date: '2027-12-26', label: "Eve of Israk & Mikraj (replacement)" }, // Sun
];
