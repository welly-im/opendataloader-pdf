const https = require('https');
const fs = require('fs');
const cp = require('child_process');

const file = fs.createWriteStream('test.pdf');
https.get('https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', function(response) {
  response.pipe(file);
  file.on('finish', function() {
    file.close(function() {
      if (!fs.existsSync('output')) fs.mkdirSync('output');
      const javaPath = "C:\\Program Files\\Eclipse Adoptium\\jdk-21.0.11.10-hotspot\\bin";
      cp.execSync('npx @opendataloader/pdf test.pdf -o output -f markdown,json', {
        env: Object.assign({}, process.env, {Path: javaPath + ";" + process.env.Path}),
        stdio: 'inherit'
      });
      console.log('OUTPUT DIR:', fs.readdirSync('output'));
    });
  });
});
