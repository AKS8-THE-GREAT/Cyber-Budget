// Exercise the actual dashboard script with a minimal DOM in Node 20+.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const elements = {};
let csv;
const document = {
  getElementById(id) { return elements[id] ??= {click(){this.onclick();}}; },
  createElement() {return {click(){}};}
};
const context = {document, Blob, setTimeout(){}, URL:{createObjectURL(b){csv=b;}}};
vm.runInNewContext(['data.js','app.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n'),context);
const initial=elements.stats.innerHTML;
console.log(initial, elements.note.textContent);
elements.download.click();
assert(csv.size>100);
elements.budget.value=0;
elements.budget.oninput();
assert.doesNotMatch(elements.table.innerHTML,/Fund/);
elements.budget.value=elements.budget.max;
elements.budget.oninput();
assert.notEqual(elements.stats.innerHTML,initial);
elements.scale.value=25;
elements.scale.oninput();
assert.match(elements.freq.textContent,/0.25/);
elements.reset.click();
assert.equal(elements.stats.innerHTML,initial);
