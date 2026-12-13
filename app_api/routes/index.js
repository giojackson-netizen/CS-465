const router = require('express').Router();
const trips = require('../controllers/trips');
const writes = require('../controllers/trip-writes');

require('../security')(router);
router.get('/trips', trips.tripsList);
router.post('/trips', writes.tripsAdd);

router.get('/trips/:tripCode', trips.tripsFindByCode);
router.put('/trips/:tripCode', writes.tripsUpdate);
router.delete('/trips/:tripCode', writes.tripsDelete);

router.use((req, res) => res.status(404).json({ message: 'API route not found.' }));

module.exports = router;
