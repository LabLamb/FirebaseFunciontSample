// Import and Init Firebase App
const functions = require('firebase-functions');
const db = require("./dbInit");

module.exports = functions.https.onRequest((req, res) => {
    return db.collection("BookIndex")
        .where("BookName", "==", `${req.query.BookName}`)
        .limit(1)
        .get()
        .then((snapshot) => {
            var result;
            if (!snapshot.empty) {
                snapshot.forEach(doc => {
                    var resultDoc = doc.data()
                    resultDoc.LastUpdate = doc.data().LastUpdate.toDate()
                    result = resultDoc;
                })
                return result;
            } else {
                return null;
            }
        })
        .catch(err => {
            console.log(err)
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