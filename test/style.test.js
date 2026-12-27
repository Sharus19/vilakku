// Keeps text sizes and spacing to the short lists in src/ui.js.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..');
const files = ['App.js', 'src/ui.js', 'src/screens.js', 'src/sheets.js', 'src/DateField.js', 'src/DateField.web.js'];
const found = re => files.flatMap(f => [...fs.readFileSync(path.join(root, f), 'utf8').matchAll(re)].map(x => [f, +x[1]]));
const outside = (re, allowed) => { const all = found(re); assert.ok(all.length > 5); return all.filter(([, n]) => !allowed.includes(n)); };
test('text uses six sizes', () => assert.deepEqual(outside(/(?:\bsize=\{|fontSize: ?|size \|\| )(\d+)/g, [68, 30, 21, 17, 15, 13]), []));
test('spacing uses six steps', () => assert.deepEqual(outside(/\b(?:padding|margin|gap)[A-Za-z]*: ?(\d+)/g, [0, 4, 8, 12, 16, 24, 32]), []));
