/* ينسخ ملفات PWA إلى مجلد الإخراج ويضيف وسوم التثبيت إلى index.html. */
const fs = require('fs');
const path = require('path');

const outDir = path.resolve(process.cwd(), process.argv[2] || 'dist');
const publicDir = path.join(__dirname, '..', 'public');

if (!fs.existsSync(outDir)) throw new Error(`Output directory not found: ${outDir}`);

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dest);
    else fs.copyFileSync(src, dest);
  }
}

copyDir(publicDir, outDir);

const indexPath = path.join(outDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

if (!html.includes('rel="manifest"')) {
  const tags = [
    '    <link rel="manifest" href="./manifest.webmanifest">',
    '    <meta name="theme-color" content="#081322">',
    '    <meta name="mobile-web-app-capable" content="yes">',
    '    <meta name="apple-mobile-web-app-capable" content="yes">',
    '    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '    <meta name="apple-mobile-web-app-title" content="سلك">',
    '    <link rel="apple-touch-icon" href="./icons/apple-touch-icon.png">',
    '    <link rel="icon" type="image/png" sizes="192x192" href="./icons/icon-192.png">',
    "    <script>if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(function(){});});}</script>",
  ].join('\n');

  if (!html.includes('</head>')) throw new Error('index.html has no </head> tag');
  html = html.replace('</head>', `${tags}\n  </head>`);
  fs.writeFileSync(indexPath, html, 'utf8');
}

console.log(`PWA files ready in ${outDir}`);
