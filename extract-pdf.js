const fs = require('fs');
const pdf = require('pdf-parse');

const dataBuffer = fs.readFileSync('../En-Notified-IT-Rules-2026-20-03-2026.pdf');

pdf(dataBuffer).then(function(data) {
    fs.writeFileSync('data/IT_Rules_2026.txt', data.text);
    console.log('Successfully extracted PDF text to data/IT_Rules_2026.txt');
}).catch(function(error) {
    console.error('Error extracting PDF:', error);
});
