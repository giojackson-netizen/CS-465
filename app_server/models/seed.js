const db = require('./db');
const Trip = require('./travlr');
const trips = require('../../data/trips.json');

async function seed() {
  try {
    const records = trips.map(trip => new Trip(trip));
    await Promise.all(records.map(record => record.validate()));
    if (!records.length || new Set(records.map(row => row.code)).size !== records.length) {
      throw new Error('Expected at least one trip and a distinct code for every trip.');
    }
    await db.connect();
    await Trip.init();
    for (const trip of trips) {
      await Trip.updateOne({ code: trip.code }, { $set: trip }, { upsert: true, runValidators: true });
    }
    const saved = await Trip.find({ code: { $in: records.map(row => row.code) } })
      .select('-__v').sort({ code: 1 }).lean();
    if (saved.length !== records.length) throw new Error('Seed count mismatch');
    console.log(JSON.stringify(saved, null, 2));
    console.log('Verified seed records:', saved.length);
  } finally {
    await db.disconnect();
  }
}
seed().catch(error => { console.error(error.message); process.exitCode = 1; });
