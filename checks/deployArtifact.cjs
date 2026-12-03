const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '../dist');
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/g)].map(x=>x[1]);
assert(scripts.length, 'Missing built script');
for (const src of scripts) {
 if (/^(https?:)?\/\//.test(src)) continue;
 assert(fs.existsSync(path.join(root,src.replace(/^\//,''))), `Missing asset: ${src}`);
}
assert(fs.readFileSync(path.join(root,'_redirects'),'utf8').includes('/index.html 200'),'Missing SPA fallback');
console.log('Deployment artifact PASS');
