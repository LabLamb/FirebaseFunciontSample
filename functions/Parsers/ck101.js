module.exports = function parseCk101Post(body) {
    const cheerio = require('cheerio')
    var resultJson = []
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
            } else {
                resultJson.push({
                    error: $("td.t_f", ele).text()
                })
            }
        }
    })
    return resultJson;
}