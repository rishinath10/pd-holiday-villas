/**
 * A website booking starts as Pending and holds its dates while the guest and
 * host settle payment on WhatsApp. If the host has not confirmed it within this
 * window the dates are released, so an abandoned request cannot block a villa.
 */
export const PENDING_HOLD_HOURS = 48;

/** Mongo filter matching bookings that currently block their dates. */
export function blockingStatusFilter(now = new Date()) {
  const holdStart = new Date(now.getTime() - PENDING_HOLD_HOURS * 3_600_000);
  return {
    $or: [
      { status: { $in: ['Confirmed', 'Checked-In'] } },
      { status: 'Pending', createdAt: { $gte: holdStart } },
    ],
  };
}
