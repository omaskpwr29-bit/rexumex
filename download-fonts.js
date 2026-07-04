const fs = require('fs');
const https = require('https');
const path = require('path');

const fontsDir = path.join(__dirname, 'public', 'fonts');
if (!fs.existsSync(fontsDir)) {
  fs.mkdirSync(fontsDir, { recursive: true });
}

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
    const regex = /url\('(https:\/\/[^']+\.woff2)'\)/g;
    let match;
    let i = 1;
    while ((match = regex.exec(css)) !== null) {
      const woff2Url = match[1];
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

async function fetchGoogleFonts() {
  const spaceMonoRegular = 'https://raw.githubusercontent.com/google/fonts/main/ofl/spacemono/SpaceMono-Regular.ttf';
  const spaceMonoBold = 'https://raw.githubusercontent.com/google/fonts/main/ofl/spacemono/SpaceMono-Bold.ttf';
  
  await download(spaceMonoRegular, path.join(fontsDir, 'SpaceMono-Regular.ttf'));
  await download(spaceMonoBold, path.join(fontsDir, 'SpaceMono-Bold.ttf'));
}

async function run() {
  try {
    await fetchFontshareFonts();
    await fetchGoogleFonts();
    console.log('Fonts downloaded successfully');
  } catch (err) {
    console.error('Error downloading fonts', err);
  }
}

run();
