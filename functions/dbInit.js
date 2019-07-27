const functions = require('firebase-functions');
const admin = require("firebase-admin");
const serviceAccount = require("./private_key.json");
try { 
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    })
} catch {
    
}
module.exports = admin.firestore();