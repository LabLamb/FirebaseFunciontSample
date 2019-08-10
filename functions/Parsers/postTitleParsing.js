module.exports = (TargetSite, item) => {
    switch (TargetSite) {
        case "ck101":
            return parseAsCk101(item);
        default:
            return null;
    }
}

const regexTitleParsing = (titleText) => {
    var result;
    const allPatterns = [
        /^[[【].*?[\]】](.+) *作.*者[:： ]*([^「」（）〈〉《》〔〕［］【】<>[\]()]+)/gm,
        /[《](.+?)[》].*作.*者[:： ]*([^「」（）〈〉《》〔〕［］【】<>[\]()]+)/gm,
        /(.*)作.*者[:： ]*([^「」（）〈〉《》〔〕［］【】<>[\]()]+)/gm
    ]

    const cleanUpBookTitle = (str) => {
        return str.split(/[【[(（「].*[」\])）】]/gm).join("").split(/[_.-]/gm).join(" ").trim()
    }

    const cleanUpAuthor = (str) => {
        return str.split(/[:：︰]/gm).join("").trim()
    }

    for (var i = 0; i < allPatterns.length && result === null; i += 1){
        const regex = allPatterns[i]
        const bookInfo = regex.exec(titleText)
        if (bookInfo && bookInfo.length > 2 && bookInfo[1].trim() !== "" && bookInfo[2].trim() !== "") {
            result = {
                name: cleanUpBookTitle(bookInfo[1].trim()),
                author: cleanUpAuthor(bookInfo[2].trim())
            }
        }
    }

    return result
}

function parseAsCk101(item) {
    var result;
    const bookInfo = regexTitleParsing(item.title)
    if (bookInfo) {
        result = {
            result: {
                BookName: bookInfo.name,
                Author: bookInfo.author,
                Link: item.link,
                LastUpdate: new Date(item.pubDate),
                TargetSite: "ck101",
            },
            isSuccess: true
        }
    } else {
        result = {
            result: {
                Link: item.link,
                LastUpdate: new Date(item.pubDate),
                TargetSite: "ck101",
                ThreadId: /http:\/\/ck101\.com\/thread-(\d+)/gm.exec(item.link)[1],
                OriginalTitle: item.title
            },
            isSuccess: false
        }
    }
    return result;
}