const functions = require('firebase-functions');
const db = require("./dbInit");

module.exports = functions.pubsub.schedule('every 1 hours').onRun((context) => {
    const Parser = require('rss-parser');
    const parser = new Parser();

    return parser.parseURL('https://ck101.com/forum.php?mod=rss&fid=237&auth=0').then((x) => {
        let batch = db.batch();

        x.items.forEach(item => {
            const regex = /[﹝「（〈《〔［【\<\[\(].*[﹞」）〉》〕］】\>\]\)] *(.+) *作.*者[:： ]*([^「」（）〈〉《》〔〕［］【】\<\>\[\]\(\) ]+)/gm;
            var bookTitle = regex.exec(item.title)
            if (bookTitle && bookTitle[1].trim() !== "") {
                let ref = db.collection("BookIndex").doc()
                batch.set(ref, {
                    BookName: bookTitle[1].trim().split("/「」（）〈〉《》〔〕［］【】\<\>\[\]\(\)/gm").join(""),
                    Link: item.link,
                    TargetSite: "ck101",
                    LastUpdated: new Date(item.pubDate),
                    Author: bookTitle[2].trim() ? bookTitle[2].trim() : ""
                });
            } else {
                const regexWithNoBracInfront = /(.*)作.*者[:： ]*([^「」（）〈〉《》〔〕［］【】\<\>\[\]\(\) ]+)/gm;
                bookTitle = regexWithNoBracInfront.exec(item.title)
                if (bookTitle && bookTitle[1].trim() !== "") {
                    let ref = db.collection("BookIndex").doc(bookTitle[1].trim().split("/「」（）〈〉《》〔〕［］【】\<\>\[\]\(\)/gm").join(""))
                    batch.set(ref, {
                        Link: item.link,
                        TargetSite: "ck101",
                        LastUpdated: new Date(item.pubDate),
                        Author: bookTitle[2].trim() ? bookTitle[2].trim() : ""
                    });
                }
            }
        });

        batch.commit().then((fufilled, rejected) => {
            return;
        }).catch((err) => {
            console.log(err)
        })
        return;
    }).catch((err) => {
        console.log(err)
    })
})