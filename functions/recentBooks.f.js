// Import and Init Firebase App
const functions = require('firebase-functions');
const db = require("./dbInit");

module.exports = functions.https.onRequest((req, res) => {
    return db.collection("BookIndex")
        .orderBy("LastUpdated", "desc")
        .limit(20)
        .get()
        .then((snapshot) => {
            var result = []
            if (!snapshot.empty) {
                snapshot.forEach(doc => {
                    result.push({
                        "BookName": doc.data().BookName,
                        "Author": doc.data().Author,
                        "LastUpdated": doc.data().LastUpdated.toDate(),
                        "Cover": doc.data().Cover
                    })
                })
                return result
            }
        })
        .then(result => {
            if (result) {
                res.status(200).send(result);
            } else {
                res.sendStatus(404);
            }
        })
        .catch(err => {
            res.status(500).send(err)
        })
})