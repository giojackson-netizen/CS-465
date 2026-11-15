const fs = require('fs');
const path = require('path');

/* GET travel page */
const travel = (req, res, next) => {
  try {
    // Read local trip data for the Module Three prototype.
    const trips = JSON.parse(fs.readFileSync(
      path.join(__dirname, '../../data/trips.json'), 'utf8'
    ));
    res.render('travel', { title: 'Travel - Travlr Getaways', trips });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  travel
};
