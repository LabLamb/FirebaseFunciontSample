// 'use strict'

// // Import and Init Firebase App
// const functions = require('firebase-functions');
// const admin = require("firebase-admin");
// const serviceAccount = require("./private_key.json");
// admin.initializeApp({
//     credential: admin.credential.cert(serviceAccount)
// })
// const db = admin.firestore();

// // Import Functions
// const funcSearchBooks = require("./searchBook");
// const funcRecentBooks = require("./recentBooks");
// const funcRequestPage = require("./requestPage");
// const funcRequestBook = require("./requestBook");
// const funcRequestRss = require("./requestRss");

// // Cloud Functions List
// exports.searchBook = functions.https.onRequest(funcSearchBooks);
// exports.recentBooks = functions.https.onRequest(funcRecentBooks);
// exports.requestPages = functions.https.onRequest(funcRequestPage);
// exports.requestBook = functions.https.onRequest((req, res) => {
//     funcRequestBook(req, res, db);
// });

// // Schduled Cloud Functions
// exports.hourlyGettingRss = functions.pubsub.schedule('every 1 hours').onRun(funcRequestRss);


'use strict';
/** EXPORT ALL FUNCTIONS
 *
 *   Loads all `.f.js` files
 *   Exports a cloud function matching the file name
 *   Author: David King
 *   Edited: Tarik Huber
 *   Based on this thread:
 *     https://github.com/firebase/functions-samples/issues/170
 */
const glob = require("glob");
const camelCase = require("camelcase");
const files = glob.sync('./**/*.f.js', { cwd: __dirname, ignore: './node_modules/**'});
for(let f=0,fl=files.length; f<fl; f++){
  const file = files[f];
  const functionName = camelCase(file.slice(0, -5).split('/').join('_')); // Strip off '.f.js'
  if (!process.env.FUNCTION_NAME || process.env.FUNCTION_NAME === functionName) {
    exports[functionName] = require(file);
  }
}