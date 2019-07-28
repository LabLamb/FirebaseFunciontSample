const functions = require('firebase-functions');
const db = require("./dbInit");

module.exports = functions.https.onRequest((req, res) => {
    var pagesExists = false;
    var bookObject;
    return db.collection("BookIndex")
        .where("BookName", "==", `${req.body.BookName}`)
        .limit(1)
        .get()
        .then((snapshot) => {
            var result;
            if (!snapshot.empty) {
                snapshot.forEach(doc => {
                    result = doc.data();
                })
            }
            bookObject = result;
            return result;
        })
        .then(book => {
            if (book) {
                return db.collection(book.BookName)
                    .where("Page", ">=", parseInt(req.body.CurrentPage))
                    .where("Page", "<=", parseInt(req.body.CurrentPage) + 10)
                    .get()
                    .then(snapshot => {
                        var resultJson = [];
                        if (!snapshot.empty) {
                            snapshot.forEach((doc) => {
                                resultJson.push(doc.data())
                            })
                            pagesExists = true;
                            return resultJson;
                        } else {
                            return book;
                        }
                    })
            } else {
                return book;
            }
        })
        .then(book => {
            if (pagesExists) {
                return book; // Skips this process
            } else {
                const forumPage = (Math.ceil(req.body.CurrentPage / 10));
                const rp = require('request-promise');
                switch (book.TargetSite) {
                    case "ck101":
                        return rp(`${book.Link}?page=${forumPage}`).then(body => {
                            if (body) {
                                const parseCk101Post = require("./Parsers/ck101")
                                return parseCk101Post(body);
                            } else {
                                return null;
                            }
                        }, err => {
                            console.error(err)
                            throw err;
                        })
                    default:
                        return null;
                }
            }
        })
        .then(resultJson => {
            if (!pagesExists) {
                var batch = db.batch();
                resultJson.forEach(j => {
                    const ref = db.collection(bookObject.BookName).doc(String(j.Page))
                    batch.set(ref, j)
                })
                return batch.commit().then(() => {
                    return resultJson;
                })
            } else {
                return resultJson;
            }
        })
        .then(result => {
            if (result) {
                return res.status(200).send(result)
            } else {
                throw new Error(`${req.body.BookName} is not found.`);
            }
        })
        .catch(err => {
            console.error(err)
            res.sendStatus(500)
        })
})


// // Cover parsing
// if (forumPage === 1 && contentBase("div.mbn img")) {
//     var cover;
//     if (contentBase("img")[0]) {
//         cover = contentBase("img")[0].attribs["file"]
//     }

//     if (cover) {
//         coverPromise = db.collection("BookIndex")
//             .where("BookName", "==", `${Book.BookName}`)
//             .get()
//             .then(sp => {
//                 sp.forEach(d => {
//                     d.update({
//                         Cover: cover
//                     })
//                 })
//             })
//     }
// }