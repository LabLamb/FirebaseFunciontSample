'use strict'

const functions = require('firebase-functions');
const admin = require("firebase-admin");
const serviceAccount = require("./neat-read-firebase-adminsdk-dra2i-68532e63a5.json");
const db = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://neat-read.firebaseio.com"
}).firestore()

exports.requestPages = functions.https.onRequest((req, res) => {
    const nodeRequest = require('request');
    const cheerio = require('cheerio')

    var bookLink;
    bookLink = "http://ck101.com/thread-4925026-1-1.html"

    db.collection(req.body.bookName).where("postNum", ">=", parseInt(req.body.currentPage)).where("postNum", "<=", parseInt(req.body.currentPage) + 10).get().then(snapshot => {
        var resultJson = [];

        if (!snapshot.empty) {
            snapshot.forEach((doc) => {
                resultJson.push({
                    postNum: doc.data().postNum,
                    content: doc.data().content
                })
            })
            res.status(200).send(resultJson)
            return;
        } else {
            return nodeRequest(`${bookLink}?page=${Math.ceil(req.body.currentPage / 10)}`, function (error, innerResponse, body) {
                if (innerResponse && body) {
                    let $ = cheerio.load(body);

                    // Get content and pages
                    switch (req.body.site) {
                        case "ck101":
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
                                    } else {
                                        resultJson.push({
                                            error: $("td.t_f", ele).text()
                                        })
                                    }
                                }
                            })
                            break;
                        default:
                            break;
                    }

                    if (resultJson) {
                        let batch = db.batch();

                        resultJson.forEach((json) => {
                            let ref = db.collection(req.body.bookName).doc()
                            batch.set(ref, {
                                postNum: json.postNum,
                                content: json.content
                            });
                        })

                        batch.commit().then((fufilled, rejected) => {
                            res.status(200).send(resultJson)
                            return;
                        }).catch((err) => {
                            res.status(500).send({ err: err, debug: "Died on batch save."})
                        })
                    } else {
                        res.sendStatus(404);
                    }
                } else {
                    res.sendStatus(404);
                }
            });
        }
    }).catch((err) => {
        res.status(500).send({ err: err, debug: "Died on getting pageNum."})
    })
});

