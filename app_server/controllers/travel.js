/* GET travel page */
const travel = async (req, res, next) => {
  try {
    const endpoint = new URL('/api/trips', process.env.API_BASE_URL || `http://127.0.0.1:${req.socket.localPort}`);
    const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
    if (!response.ok) {
      throw new Error(`Trips API returned HTTP ${response.status}`);
    }
    const trips = await response.json();
    res.render('travel', { title: 'Travel - Travlr Getaways', trips });
  } catch (err) {
    next(err);
  }
};

module.exports = { travel };
