const fs = require('fs');
const https = require('https');
const path = require('path');

const fontsDir = path.join(__dirname, 'public', 'fonts');

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close(resolve);
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function fetchFontshareFonts() {
  const clashUrl = 'https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap';
  const satoshiUrl = 'https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap';
  
  const getCss = (url) => new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });

  const downloadWoff2 = async (css, prefix) => {
    const regex = /url\('\/\/([^']+\.woff2)'\)/g;
    let match;
    let i = 1;
    while ((match = regex.exec(css)) !== null) {
      const woff2Url = 'https://' + match[1];
      const dest = path.join(fontsDir, `${prefix}-${i}.woff2`);
      await download(woff2Url, dest);
      i++;
    }
  };

  const clashCss = await getCss(clashUrl);
  await downloadWoff2(clashCss, 'ClashDisplay');

  const satoshiCss = await getCss(satoshiUrl);
  await downloadWoff2(satoshiCss, 'Satoshi');
}

fetchFontshareFonts().then(() => console.log('Fixed fonts downloaded')).catch(console.error);
