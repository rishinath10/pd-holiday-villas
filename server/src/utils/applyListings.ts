import Villa from '../models/Villa.js';
import { listings, LISTING_CONTENT_VERSION } from '../data/listings.js';

/**
 * Writes the listing content from data/listings.ts to each villa whose stored
 * contentVersion is older than LISTING_CONTENT_VERSION. Runs once per version,
 * so later edits made in the admin dashboard survive restarts.
 *
 * Only listing content is written: price, iCal sources and the export token are
 * never touched.
 */
export async function applyListingContent(): Promise<void> {
  for (const { slug, ...content } of listings) {
    const res = await Villa.updateOne(
      { slug, contentVersion: { $lt: LISTING_CONTENT_VERSION } },
      { $set: { ...content, contentVersion: LISTING_CONTENT_VERSION } }
    );
    if (res.modifiedCount) console.log(`Listing content v${LISTING_CONTENT_VERSION} applied: ${slug}`);
  }
}
