'use strict'

// Import and Init Firebase App
const functions = require('firebase-functions');
const admin = require("firebase-admin");
const serviceAccount = require("./private_key.json");
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
})

// Import Functions
const funcSearchBooks = require("./searchBook");
const funcRecentBooks = require("./recentBooks");
const funcRequestPage = require("./requestPage");
const funcRequestRss = require("./requestRss");

// Cloud Functions List
exports.searchBook = functions.https.onRequest(funcSearchBooks);
exports.recentBooks = functions.https.onRequest(funcRecentBooks);
exports.requestPages = functions.https.onRequest(funcRequestPage);

// Schduled Cloud Functions
exports.hourlyGettingRss = functions.pubsub.schedule('every 1 hours').onRun(funcRequestRss);