'use strict'

const functions = require('firebase-functions');
const admin = require("firebase-admin");

var db = admin.initializeApp().database();
var ref = db.ref("Books/");

exports.parseBook = functions.https.onRequest((req, res) => {
    const nodeRequest = require('request');
    const cheerio = require('cheerio')
    nodeRequest(req.body.link, function (error, innerResponse, body) {
        if (body) {
            const allPages = cheerio.load(body)("td .t_f").text();
            res.send(allPages);
        } else {
            res.sendStatus(404);
        }
    });
});