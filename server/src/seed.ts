import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import Villa from './models/Villa.js';
import AdminUser from './models/AdminUser.js';
import { listings, LISTING_CONTENT_VERSION } from './data/listings.js';

// Starting nightly rates for a fresh database only. Live prices are managed
// in the admin dashboard and are never overwritten by a deploy.
const STARTING_PRICES: Record<string, number> = {
  'the-bay-beachfront-villa': 3200,
  'bella-vista-beachfront-villa': 2800,
  'sounds-of-the-sea-seafront-villa': 2200,
  'nuri-holiday-villa': 1200,
  'birds-nest-holiday-villa': 1200,
};

const villasData = listings.map((l) => ({
  ...l,
  pricePerNight: STARTING_PRICES[l.slug] ?? 1000,
  contentVersion: LISTING_CONTENT_VERSION,
}));

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI is required');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB');

  // Seed villas
  for (const data of villasData) {
    const existing = await Villa.findOne({ slug: data.slug });
    if (existing) {
      console.log(`Villa "${data.title}" already exists, skipping.`);
      continue;
    }

    await Villa.create({
      ...data,
      icalImportUrls: [],
      icalExportToken: crypto.randomBytes(24).toString('hex'),
    });
    console.log(`Seeded villa: ${data.title}`);
  }

  // Seed admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@pdholidayvillas.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'changeme123';

  const existingAdmin = await AdminUser.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await AdminUser.create({
      email: adminEmail,
      passwordHash,
      name: 'Manager Jeff',
      role: 'admin',
      oauthProviders: [],
    });
    console.log(`Seeded admin user: ${adminEmail}`);
  } else {
    console.log('Admin user already exists, skipping.');
  }

  console.log('Seed complete!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
