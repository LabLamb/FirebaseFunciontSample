// Import and Init Firebase App
const functions = require('firebase-functions');
const db = require("./dbInit");

module.exports = functions.https.onRequest((req, res) => {
    return db.collection("BookIndex")
        .where("BookName", "==", `${req.query.bookName}`)
        .limit(1)
        .get()
        .then((snapshot) => {
            var result;
            if (!snapshot.empty) {
                snapshot.forEach(doc => {
                    var resultDoc = doc.data()
                    resultDoc.LastUpdated = doc.data().LastUpdated.toDate()
                    result = resultDoc;
                })
                return result;
            } else {
                return null;
            }
        })
        .then(result => {
            if (result) {
                return res.status(200).send(result);
            } else {
                throw new Error("No such book.");
            }
        })
        .catch(err => {
            res.status(500).send(err)
        })
})