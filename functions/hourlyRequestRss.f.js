const functions = require('firebase-functions');
const db = require("./dbInit");

const rssList = {
    ck101: [
        "https://ck101.com/forum.php?mod=rss&fid=237",
        "https://ck101.com/forum.php?mod=rss&fid=3451",
        "https://ck101.com/forum.php?mod=rss&fid=1308"
    ]
}

module.exports = functions.pubsub.schedule('every 1 hours').onRun((context) => {
    const Parser = require('rss-parser');
    const parser = new Parser();

    var allPromise = [];
    var failedBookIndex = [];

    const titleParser = require("./Parsers/postTitleParsing")

    rssList.ck101.forEach(link => {
        allPromise.push(
            parser.parseURL(link).then(x => {
                var result = []

                x.items.forEach(item => {
                    const parsed = titleParser("ck101", item);
                    if (parsed) {
                        if (parsed.isSuccess) {
                            result.push(parsed.result)
                        } else {
                            failedBookIndex.push(parsed.result)
                        }
                    } else {
                        throw new Error("Did not set a Target Parser.");
                    }
                })
                return result;
            })
        )
    })

    var allBatchPromise = []

    var step1 = Promise.all(allPromise).then(values => {
        if (values) {
            values.forEach(arr => {
                var batch = db.batch();
                arr.forEach(bookItem => {
                    var ref = db.collection("BookIndex").doc(bookItem.BookName)
                    batch.set(ref, bookItem)
                })
                allBatchPromise.push(batch.commit())
            })

        }
        return "Done";
    })

    return Promise.all([step1, allBatchPromise]).then(() => {
        console.log("Done.")
        return null;
    })
})