# Travlr Getaways

**Giovanni Jackson · CS 465 Full Stack Development I · Southern New Hampshire University**

Travlr Getaways is a travel catalog with two interfaces. Visitors browse trips on a public website. Administrators sign in to add, edit and delete trips through an Angular dashboard. Both sites use the same Express API and MongoDB database.

[Local setup](#running-the-project) · [API tests](module7.postman_collection.json) · [Administrator setup](MODULE7.md)

## Architecture

I started with a static HTML site. As the trip list grew, I wanted to add a destination without copying a block of HTML. I moved the page into a Handlebars template and used server-side JavaScript in an Express controller to request the trips. When a visitor opens `/travel`, Express renders the template and sends the browser a complete HTML page.

The administrative site has a different workflow. An administrator might open several trips, compare prices and correct a departure date in one session. Angular loads a single-page application (SPA) and uses client-side routing to switch between the list and the form. Its TypeScript components run as JavaScript in the browser. They can request one trip and update the display without reloading the entire site.

MongoDB fit the way I retrieved the data. A trip’s code, resort, departure date, price and description belong together, so I could retrieve them in one document. Mongoose gave me a way to require fields and enforce a unique trip code. One design choice I would revisit is storing the price as text. I would use integer cents before adding price-range searches so the database could compare amounts numerically.

## Functionality

JavaScript runs the application logic. JSON is a text format for exchanging data. For example, JavaScript can define a function that calculates a price, while JSON can carry the resulting value. When I opened Aruba Reef Escape, Angular requested `GET /api/trips/ARUBA04`. Express returned JSON, and Angular used the values to populate the edit form. I changed the price from $1,399 to $1,499. The form sent the updated trip as JSON in a PUT request, and the refreshed listing showed the new amount under the same code.

I refactored the public travel controller to read from the API instead of a local JSON file. That left the file available for seeding the database and gave both interfaces a common source for changes. In Angular, I reused `TripCardComponent` for every listing and `AddTripComponent` for both adding and editing. The route tells the form whether to load an existing record. If I change how the form validates a date, I only have to make that change once.

## Testing

An endpoint identifies the resource or action, and the HTTP method tells the server what to do. For example, GET and PUT use the same trip URL. Anyone can read the trip, but changing it requires a valid bearer token. I tested both paths because hiding an Edit button cannot prevent someone from sending a request directly to the API.

My first registration attempt with the setup key returned HTTP 500 after about ten seconds. I could connect to MongoDB and count four trips, and the trip list returned 200. Looking at the controllers helped me isolate the difference. The trip routes opened a database connection, but registration assumed one was already open. I added a connection step before registration and login, restarted Express and ran the Postman collection again through Newman.

All 15 requests ran and all 19 assertions passed. The collection checked that a wrong password and unauthorized writes returned 401. It also created a temporary trip with POST, changed its name with PUT and read it back with GET. DELETE returned 204, and the following GET returned 404. That last response was the evidence I needed that the removal had worked.

## Reflection

Working in biomedical engineering taught me to trace a problem before deciding what needs to be fixed. I used that same approach when registration failed. Seeing four trips in MongoDB told me the database was reachable. It still took comparing two request paths to understand why one worked and the other timed out.

One problem I want to work on in healthcare technology is the time equipment spends out of service while a technician looks for a replacement part. I can now picture how I would build the first version of a parts lookup tool. Technicians could search by equipment model, and authorized staff could update availability. I would test that a technician could find a part and that an unauthorized request could not change the inventory. This project gave me experience building those pieces and explaining how I verified them, which I can bring to a healthcare software or solutions engineering role.

## Running the project

Use Node.js 20 and a local MongoDB instance on port 27017. The default database is `travlr`. To choose a different development database, set `MONGODB_URI` before seeding and starting Express.

1. From the repository root, run `npm ci` and `npm --prefix app_admin ci`.
2. Follow [MODULE7.md](MODULE7.md) to generate local secrets in `.env.module7`. Keep the file private.
3. For a fresh development database, run `npm run seed`. This inserts or updates the three sample trips by code. The Aruba example above was added separately through the dashboard.
4. Run `npm start` and open [the public catalog](http://localhost:3000/travel).
5. In a second terminal, run `cd app_admin` followed by `npx ng serve --proxy-config proxy.conf.json`.
6. Configure the local Postman variables described in [MODULE7.md](MODULE7.md) and run the [Module Seven collection](module7.postman_collection.json) in order. It registers a test administrator and exercises the API. Use the test account to sign in to [the admin dashboard](http://localhost:4200).
