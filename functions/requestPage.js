const admin = require("firebase-admin");
const db = admin.firestore()

module.exports = (req, res) => {
    return db.collection("BookIndex")
        .where("BookName", "==", `${req.body.bookName}`)
        .limit(1)
        .get()
        .then((snapshot, reject) => {
            if (snapshot.empty) {
                return;
            } else {
                return snapshot;
            }
        })
        .then((book, reject) => {
            if (book) {
                db.collection(book.data().BookName)
                    .where("postNum", ">=", parseInt(req.body.currentPage))
                    .where("postNum", "<=", parseInt(req.body.currentPage) + 10)
                    .get()
                    .then(snapshot => {
                        console.log("in here")
                        var resultJson = [];
                        if (!snapshot.empty && req.body.currentPage > 10) {
                            snapshot.forEach((doc) => {
                                resultJson.push({
                                    postNum: doc.data().postNum,
                                    content: doc.data().content
                                })
                            })
                            res.status(200).send(resultJson);
                        } else {
                            console.log("in here2")
                            return book;
                        }
                    }).catch((err) => {
                        return;
                    })
            } else {
                return;
            }
        }).then(book => {
            if (book) {
                const forumPage = (Math.ceil(req.body.currentPage / 10));
                var resultJson = []
                const rp = require('request-promise');
                switch (book.data().TargetSite) {
                    case "ck101":
                        rp(`${book.data().Link}?page=${forumPage}`).then(body => {
                            if (innerResponse && body) {
                                resultJson = parsePost(book);
                                if (resultJson) {
                                    let batch = db.batch();
                                    resultJson.forEach((json) => {
                                        let ref = db.collection(req.body.bookName).doc(json.postNum.toString())
                                        batch.set(ref, json);
                                    })
                                    return batch;
                                } else {
                                    res.sendStatus(404);
                                }
                            } else {
                                res.sendStatus(404);
                            }
                        }).then(batch => {
                            batch.commit().then(() => {
                                res.status(200).send(resultJson)
                            }).catch((err) => {
                                res.status(500).send({ err: err })
                            })
                        })
                    default:
                        return;
                }
            } else {
                return;
            }
        }).catch(x => {
            return;
        })
}

function parsePost(book, body) {
    const cheerio = require('cheerio')
    var resultJson = []
    var coverPromise;
    let $ = cheerio.load(body);
    // Get content and pages
    $("div .plhin").each((i, ele) => {
        if (ele) {
            let contentHtml = $("td.t_f", ele).html();
            if (contentHtml) {
                let contentBase = cheerio.load($("td.t_f", ele).html());

                let pstatus = contentBase(".pstatus").text()
                resultJson.push({
                    postNum: parseInt($("div.toptoolbar ul li a", ele).text().replace("\n", "").replace(/\D/g, "")),
                    content: $("td.t_f", ele).text().replace(pstatus, "")
                })

                if (forumPage === 1 && contentBase("div.mbn img")) {
                    var cover;
                    if (contentBase("img")[0]) {
                        cover = contentBase("img")[0].attribs["file"]
                    }

                    if (cover) {
                        coverPromise = db.collection("BookIndex")
                            .where("BookName", "==", `${book.data().BookName}`)
                            .get()
                            .then(sp => {
                                sp.forEach(d => {
                                    d.update({
                                        Cover: cover
                                    })
                                })
                            })
                    }
                }
            } else {
                resultJson.push({
                    error: $("td.t_f", ele).text()
                })
            }
        }
    })
    coverPromise.then(() => {
        return resultJson
    })
}