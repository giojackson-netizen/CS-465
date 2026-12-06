const db = require('../models/db');
const Trip = require('../models/travlr');

const tripFields = [
  'code', 'name', 'length', 'start', 'resort',
  'perPerson', 'image', 'description'
];

function readTrip(body) {
  const trip = {};

  for (const field of tripFields) {
    const value = body?.[field];

    if (field === 'perPerson' && typeof value === 'number') {
      trip[field] = String(value);
    } else if (typeof value === 'string' && value.trim()) {
      trip[field] = value.trim();
    } else {
      return { error: `Enter a value for ${field}.` };
    }
  }

  if (!Number.isFinite(Number(trip.perPerson)) || Number(trip.perPerson) < 0) {
    return { error: 'Enter a valid price per person.' };
  }

  if (Number.isNaN(Date.parse(trip.start))) {
    return { error: 'Enter a valid departure date.' };
  }

  return { trip };
}

function handleWriteError(res, error) {
  if (error.code === 11000) {
    return res.status(409).json({ message: 'That trip code already exists.' });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'Check the trip details and try again.' });
  }

  console.error('Trip change failed', error.message);
  return res.status(500).json({ message: 'Unable to save the requested change.' });
}

async function tripsAdd(req, res) {
  const { trip, error } = readTrip(req.body);
  if (error) return res.status(400).json({ message: error });

  try {
    await db.connect();

    if (await Trip.exists({ code: trip.code })) {
      return res.status(409).json({ message: 'That trip code already exists.' });
    }

    const created = await Trip.create(trip);
    return res.status(201).json(created);
  } catch (error) {
    return handleWriteError(res, error);
  }
}

async function tripsUpdate(req, res) {
  const { trip, error } = readTrip(req.body);
  if (error) return res.status(400).json({ message: error });

  if (trip.code !== req.params.tripCode) {
    return res.status(400).json({ message: 'The trip code must match the URL.' });
  }

  try {
    await db.connect();
    const updated = await Trip.findOneAndUpdate(
      { code: req.params.tripCode },
      { $set: trip },
      { new: true, runValidators: true }
    ).select('-__v');

    if (!updated) return res.status(404).json({ message: 'Trip not found.' });
    return res.status(200).json(updated);
  } catch (error) {
    return handleWriteError(res, error);
  }
}

async function tripsDelete(req, res) {
  try {
    await db.connect();
    const deleted = await Trip.findOneAndDelete({ code: req.params.tripCode });

    if (!deleted) return res.status(404).json({ message: 'Trip not found.' });
    return res.status(204).end();
  } catch (error) {
    return handleWriteError(res, error);
  }
}

module.exports = { tripsAdd, tripsUpdate, tripsDelete };
