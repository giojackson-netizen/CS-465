const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  code: { type: String, required: true, trim: true, unique: true },
  name: { type: String, required: true, trim: true, index: true },
  length: { type: String, required: true },
  start: { type: Date, required: true },
  resort: { type: String, required: true },
  perPerson: { type: String, required: true },
  image: { type: String, required: true },
  description: { type: String, required: true }
}, { collection: 'trips' });

module.exports = mongoose.model('Trip', schema);
