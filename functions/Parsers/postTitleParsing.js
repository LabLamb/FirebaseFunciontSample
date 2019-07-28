module.exports = (TargetSite, item) => {
    switch (TargetSite) {
        case "ck101":
            return parseAsCk101(item);
        default:
            return null;
    }
}

function parseAsCk101(item) {
    const cleanUpBookTitle = (str) => {
        return str.split(/[[(（「].*[」\])）]/gm).join("").split(/[_.]/gm).join(" ").trim()
    }

    const cleanUpAuthor = (str) => {
        return str.split(/[:：︰]/gm).join("").trim()
    }

    try {
        // const regex = /[﹝「（〈《〔［【\<\[\(].*[﹞」）〉》〕］】\>\]\)] *(.+) *作.*者[:： ]*([^「」（）〈〉《》〔〕［］【】\<\>\[\]\(\) ]+)/gm;
        const regex = /^[[【].*?[\]】](.+) *作.*者[:： ]*([^「」（）〈〉《》〔〕［］【】<>[\]()]+)/gm;
        const bookInfo = regex.exec(item.title)

        if (bookInfo[1].trim() === "") {
            throw new Error("Cant match pattern 1.")
        } else {
            return {
                result: {
                    BookName: cleanUpBookTitle(bookInfo[1]),
                    Author: cleanUpAuthor(bookInfo[2]),
                    Link: item.link,
                    LastUpdate: new Date(item.pubDate),
                    TargetSite: "ck101",
                },
                isSuccess: true
            };
        }
    } catch (err) {
        try {
            const regex = /[《](.+?)[》].*作.*者[:： ]*([^「」（）〈〉《》〔〕［］【】<>[\]()]+)/gm;
            const bookInfo = regex.exec(item.title)

            if (bookInfo[1].trim() === "") {
                throw new Error("Cant match pattern 2.")
            } else {
                return {
                    result: {
                        BookName: cleanUpBookTitle(bookInfo[1]),
                        Author: cleanUpAuthor(bookInfo[2]),
                        Link: item.link,
                        LastUpdate: new Date(item.pubDate),
                        TargetSite: "ck101",
                    },
                    isSuccess: true
                };
            }
        } catch (err) {
            try {
                const regex = /(.*)作.*者[:： ]*([^「」（）〈〉《》〔〕［］【】<>[\]()]+)/gm;
                const bookInfo = regex.exec(item.title)

                if (bookInfo[1].trim() === "") {
                    throw new Error("Cant match pattern 3.")
                } else {
                    return {
                        result: {
                            BookName: cleanUpBookTitle(bookInfo[1]),
                            Author: cleanUpAuthor(bookInfo[2]),
                            Link: item.link,
                            LastUpdate: new Date(item.pubDate),
                            TargetSite: "ck101",
                        },
                        isSuccess: true
                    };
                }
            } catch (err) {
                return {
                    result: {
                        Title: item.title,
                        Link: item.link,
                        LastUpdate: new Date(item.pubDate),
                        TargetSite: "ck101",
                        ThreadId: /http:\/\/ck101\.com\/thread-(\d+)/gm.exec(item.link)[1],
                        OriginalTitle: item.title
                    },
                    isSuccess: false
                };
            }
        }

    }
}