const functions = require('firebase-functions');
const admin = require("firebase-admin");
const serviceAccount = require("./private_key.json");
try { admin.initializeApp({ credential: admin.credential.cert(serviceAccount) }) } catch (err) { throw err; }
module.exports = admin.firestore();