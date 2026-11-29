# Travlr Getaways · CS 465 Module Five

Use Node.js 18 or newer with MongoDB running locally. The default database is mongodb://127.0.0.1:27017/travlr. To use another database, set MONGODB_URI before seeding and starting the server.

    npm install
    npm run seed
    npm start

Open http://localhost:3000/travel to see the trips retrieved through the API. The seed script inserts or updates each trip from data/trips.json by code.

Import Travlr.postman_collection.json into Postman and run the collection while the server is running. Its three requests check the collection, a single trip, and a missing trip. Each request checks the status and JSON body.
