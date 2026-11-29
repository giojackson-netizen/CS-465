const router = require('express').Router();
const trips = require('../controllers/trips');

router.get('/trips', trips.tripsList);
router.get('/trips/:tripCode', trips.tripsFindByCode);
router.use((req, res) => res.status(404).json({ message: 'API route not found.' }));

module.exports = router;
