// Offline release checks for the static host. No network or npm install needed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname, '../public');
const config = require('../vercel.json');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
assert.equal(config.outputDirectory, 'public');
const headers = Object.fromEntries(config.headers.find(x => x.source === '/(.*)').headers.map(({key,value}) => [key.toLowerCase(),value]));
const csp = Object.fromEntries(headers['content-security-policy'].split(';').map(v => {
 const [key,...values] = v.trim().split(/\s+/);
 return [key,values];
}));
for (const name of ['default-src','connect-src','base-uri','form-action','object-src']) assert.deepEqual(csp[name],["'none'"],name);
for (const name of ['script-src','style-src','font-src']) assert.deepEqual(csp[name],["'self'"],name);
assert.deepEqual(csp['img-src'],["'self'",'data:']);
assert.deepEqual(csp['frame-ancestors'],["'self'",'https://lnmiit.ac.in','https://www.lnmiit.ac.in']);
assert.equal(headers['x-content-type-options'],'nosniff');
assert.equal(headers['referrer-policy'],'no-referrer');
for (const f of ['camera','microphone','geolocation']) assert(headers['permissions-policy'].includes(f+'=()'));
assert(!headers['x-frame-options'],'Allow the approved cross-origin embed via frame-ancestors');

const html=read('index.html');
assert.doesNotMatch(html,/\s(?:on\w+|style)\s*=|<base\b|<style\b|<form\b/i);
for(const [tag] of html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi))
 assert.match(tag,/ src="js\/[\w.-]+\.js"><\/script>$/);
for(const [tag] of html.matchAll(/<a\s[^>]*target="_blank"[^>]*>/g)){
 assert.match(tag,/rel="noopener noreferrer"/);
 assert.match(tag,/href="https:\/\//)
}
const files=new Set();
for(const [,file] of html.matchAll(/<(?:link|img|script)\b[^>]*? (?:href|src)="([^"]+)"/gi))files.add(file);
for(const [,file] of read('js/boot.js').matchAll(/'((?:js|vendor)\/[\w.-]+\.js)'/g))files.add(file);
for(const [,file] of read('campus.css').matchAll(/url\(([^)]+)\)/g))files.add(file.split('?')[0]);
files.add('assets/guide.webp');
for(const file of files){
 assert(/^[\w./-]+$/.test(file)&&!file.includes('..'),file);
 assert(fs.statSync(path.join(root,file)).isFile(),file)
}
for(const [tag,id] of html.matchAll(/<g class="mapSpot" data-place="(\d+)"[^>]*>/g))
 assert(tag.includes('aria-label="'+(+id+1)+'. '),tag);
assert.equal((html.match(/class="mapSpot"/g)||[]).length,36);
for(const name of fs.readdirSync(path.join(root,'js'))){
 // Flag additions for review. These APIs are unnecessary for the offline tour.
 assert.doesNotMatch(read('js/'+name),/\b(?:eval|fetch|sendBeacon|WebSocket|XMLHttpRequest|localStorage|sessionStorage|indexedDB|insertAdjacentHTML|innerHTML)\b|document\.cookie/,name)
}
for(const file of fs.readdirSync(root,{recursive:true})){
 assert(!/(^|[\\/])\.|\.(?:key|pem|map|log|bak)$/i.test(file),file)
}
// Local copies reviewed against the matching files in three@0.128.0.
const vendor={
 'FXAAShader.js':'97cc0f5828d88ea89b4d6c4962fc760283ea974dcae71cc4efa2547868acb745',
 'OrbitControls.js':'2ca52b5aa9439a66104ee2df680b4015aefcb41a1cb47bb3f7e1564f0c28e032',
 'Sky.js':'366a2df8b38557fdc8b0b2effceb6f67d48974c6738fc5702decdec610fc8f24',
 'three.min.js':'ba0c6cb529517d7e286dadcd68d37ff5220aa638e4ac2cd7fcb316aae580924d'
};
for(const [name,hash] of Object.entries(vendor))
 assert.equal(createHash('sha256').update(read('vendor/'+name).replaceAll('\r\n','\n')).digest('hex'),hash,name);
console.log('Headers, embedding origins, static assets, marker labels, privacy checks and vendor hashes passed.');
