const db = require('../models/db');
const Trip = require('../models/travlr');

async function tripsList(req, res) {
  try {
    await db.connect();
    const trips = await Trip.find({}).select('-__v').sort({ code: 1 }).lean().exec();
    return res.status(200).json(trips);
  } catch (error) {
    console.error('Trip list query failed', error.message);
    return res.status(500).json({ message: 'Unable to retrieve trips.' });
  }
}

async function tripsFindByCode(req, res) {
  try {
    await db.connect();
    const trips = await Trip.find({ code: req.params.tripCode }).select('-__v').lean().exec();
    if (!trips.length) {
      return res.status(404).json({ message: 'Trip not found.' });
    }
    return res.status(200).json(trips[0]);
  } catch (error) {
    console.error('Trip lookup failed', error.message);
    return res.status(500).json({ message: 'Unable to retrieve the trip.' });
  }
}

module.exports = { tripsList, tripsFindByCode };
