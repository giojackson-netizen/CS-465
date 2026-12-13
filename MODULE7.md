# Travlr Module Seven
Run npm install at the root and inside app_admin. Start local MongoDB on port 27017.
Copy the output of this command to a private .env.module7 at the repository root on a fresh installation only.

    node -e "for(const k of ['JWT_SECRET','ADMIN_SETUP']) console.log(k+'='+require('crypto').randomBytes(48).toString('hex'))"

Start Express with npm start. In app_admin run npx ng serve --proxy-config proxy.conf.json.
Import module7.postman_collection.json in Postman. Set local variables setup (ADMIN_SETUP), email and password
(12 to 72 ASCII characters). Use a new mock admin email for the first run. Keep secrets out of exports.
Run the collection in order against localhost only. Registration accepts 409 for an existing account.
Log in at http://localhost:4200 with that email and password. Confirm create, edit and delete on a disposable trip.
Log out and verify the admin controls disappear. Public travel is at http://localhost:3000/travel.
