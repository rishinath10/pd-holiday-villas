import Villa from '../models/Villa.js';
import DatePrice from '../models/DatePrice.js';
import { PRICING_VERSION, RATES, PEAK_NIGHTS } from '../data/pricing.js';

/**
 * Applies data/pricing.ts once per PRICING_VERSION: sets each villa's base
 * price and writes the peak-night prices. Prices changed in the admin
 * dashboard afterwards are kept until the version is bumped again.
 */
export async function applyPricing(): Promise<void> {
  const villas = await Villa.find({
    slug: { $in: Object.keys(RATES) },
    $or: [{ pricingVersion: { $lt: PRICING_VERSION } }, { pricingVersion: { $exists: false } }],
  });

  for (const villa of villas) {
    const rate = RATES[villa.slug];
    await DatePrice.bulkWrite(
      PEAK_NIGHTS.map(({ date }) => ({
        updateOne: {
          filter: { villa: villa._id, date: new Date(date) },
          update: { $set: { villa: villa._id, date: new Date(date), price: rate.peak, label: 'holiday' } },
          upsert: true,
        },
      }))
    );
    await Villa.updateOne(
      { _id: villa._id },
      { $set: { pricePerNight: rate.base, pricingVersion: PRICING_VERSION } }
    );
    console.log(
      `Pricing v${PRICING_VERSION} applied: ${villa.slug} base RM${rate.base}, peak RM${rate.peak} on ${PEAK_NIGHTS.length} nights`
    );
  }
}
