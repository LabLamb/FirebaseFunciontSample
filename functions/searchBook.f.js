const functions = require('firebase-functions');
const db = require("./dbInit");

module.exports = functions.https.onRequest((req, res) => {
    var result = []
    return db.collection("BookIndex")
        .where("BookName", ">=", `${req.query.bookName}`)
        .where("BookName", "<=", `${req.query.bookName}\u{f8ff}`)
        .get()
        .then(snapshot => {
            snapshot.forEach(doc => {
                result.push({
                    "BookName": doc.data().BookName,
                    "Author": doc.data().Author,
                    "Cover": doc.data().Cover
                })
            })
            return res.status(200).send(result);
        }).catch((err) => {
            res.status(500).send(err)
        })
})