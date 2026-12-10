import fs from 'fs';
import path from 'path';

const idxDir = 'C:\\Users\\haroon trader\\AppData\\Local\\npm-cache\\_cacache\\index-v5';
const pkgs = new Set();

function scan(d) {
  if (!fs.existsSync(d)) return;
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) {
      scan(p);
    } else {
      const buf = fs.readFileSync(p);
      const str = buf.toString('utf8');
      const matches = str.match(/https?:\/\/[^\s\0\"')]+/g) || [];
      for (const u of matches) {
        if (u.includes('.tgz') || u.includes('/packages/')) {
          pkgs.add(u);
        }
      }
    }
  }
}

scan(idxDir);
console.log('Total cached URLs:', pkgs.size);
const arr = Array.from(pkgs);
console.log('Sample matches:');
for (const item of arr) {
  if (
    item.includes('react') ||
    item.includes('lucide') ||
    item.includes('recharts') ||
    item.includes('router') ||
    item.includes('express') ||
    item.includes('tailwind')
  ) {
    console.log(' - ' + item);
  }
}
