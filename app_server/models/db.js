const mongoose = require('mongoose');
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/travlr';

async function connect() {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

module.exports = { connect, disconnect: () => mongoose.disconnect() };
