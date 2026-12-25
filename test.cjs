'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname,'DueLens.html'),'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const lib = vm.runInNewContext(scripts[0]+'\nreport');
const {analyse, sample, summary, select, exportRows} = lib;

function page() {
  function node() {
    return {
      style:{}, children:[], files:[], textContent:'', value:'',
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children=children; },
      setAttribute(k,v) { this[k]=v; },
      click() { this.onclick?.(); }, focus(){}, remove(){}
    };
  }
  const ids = Object.fromEntries([...html.matchAll(/ id="(\w+)"/g)].map(m=>[m[1],node()]));
  const document = {getElementById:k=>ids[k], createElement:node, body:node()};
  const context = vm.createContext({document, TextDecoder, Blob, URL:{createObjectURL:b=>b,revokeObjectURL(){}},setTimeout:f=>f()});
  for (const script of scripts) vm.runInContext(script,context);
  return {ids, downloads:document.body.children};
}

const header = 'id,customer,due,open_inr\n';
const date = '2026-06-30';

test('example balances agree by age and customer',()=>{
  const rows = analyse(sample,date);
  const {open,overdue,old,totals} = summary(rows);
  assert.equal(open,8242040);
  assert.equal(overdue,6950040);
  assert.equal(old,3000000);
  assert.equal(totals.reduce((s,x)=>s+x,0),open);
  assert.equal(lib.group(rows).length,4);
  assert.equal(lib.group(rows)[0].overdue,4810000);
});
test('every age boundary is inclusive and due today is current',()=>{
  for (const [days,band] of [[-1,0],[0,0],[1,1],[15,1],[16,2],[30,2],[31,3],[60,3],[61,4],[90,4],[91,5]]) {
    const due = new Date(Date.parse(date)-days*86400000).toISOString().slice(0,10);
    const [row] = analyse(header+'A,Y,'+due+',10',date);
    assert.equal(row.band,band);
    assert.equal(row.late,Math.max(0,days));
  }
});
test('leap day, quotes, Indian grouping and case-insensitive customers',()=>{
  const rows=analyse('\uFEFF'+header+'A,"Nile, Co",29/02/2024,"₹1,20,000.08"\r\nB,"NILE,   CO",2024-03-01,0.02','2024-03-01');
  const group=lib.group(rows);
  assert.equal(group.length,1);
  assert.equal(group[0].open,12000010);
  assert.equal(group[0].oldest,1);
  assert.equal(group[0].overdue,12000008);
});
test('bad dates, duplicate IDs and invalid balances fail safely',()=>{
  for (const bad of ['A,X,2026-02-29,2','A,X,2026-01-01,-1','A,X,2026-01-01,0','A,X,2026-01-01,2.003','A,X,2026-02-03,2\na,Y,2026-03-04,4']) {
    assert.throws(()=>analyse(header+bad,date));
  }
  assert.throws(()=>analyse(sample,''));
});
test('age and search filters are applied before grouping',()=>{
  const rows=analyse(sample,date);
  assert.equal(select(rows,'0','').length,2);
  assert.equal(select(rows,'late','sea').length,1);
  assert.equal(select(rows,'1','in-222').length,1);
  const sub=select(rows,'late','north');
  const out=exportRows(sub,date,true);
  assert.match(out,/North Kite.*,3,48100,48100,88/);
  assert.ok(!out.includes('Lotus'));
});
test('spreadsheet formula prefixes stay text in both exports',()=>{
  const rows=analyse(header+'=X,@Store,2026-06-01,0.01',date);
  assert.ok(exportRows(rows,date,false).includes("'=X"));
  assert.ok(exportRows(rows,date,true).includes("'@Store"));
});
test('page handles chart selection, local CSV, grouped export and reset', async()=>{
  const {ids,downloads}=page();
  assert.equal(ids.body.children.length,8);
  ids.bands.children[0].click();
  assert.equal(ids.body.children.length,2);
  ids.bands.children[0].click();
  ids.view.value='group'; ids.view.onchange();
  assert.equal(ids.body.children.length,4);
  ids.file.files=[new Blob([header+'B,New Name,2026-05-20,32.25'])]; ids.file.onchange();
  ids.date.value=date;
  await ids.load.onclick();
  assert.equal(ids.mode.textContent,'Local data');
  ids.export.click();
  assert.match(await downloads[0].href.text(),/New Name.*,1,32.25,32.25,41/);
  ids.reset.click();
  assert.equal(ids.mode.textContent,'Example data');
});

test('malformed UTF-8 and wrong headers preserve the previous report',async()=>{
  const {ids}=page(), before=ids.body.children.length;
  for (const file of [new Blob([new Uint8Array([0xff,0xfe])]),new Blob(['a,b\n1,2']),new Blob(['""X,,\n']),{size:5000001}]) {
    ids.file.files=[file];
    await ids.load.onclick();
    assert.equal(ids.body.children.length,before);
    assert.ok(ids.error.textContent.length);
    assert.equal(ids.load.disabled,false);
  }
});
test('a stale read cannot replace a reset report',async()=>{
  const {ids}=page();
  let done;
  ids.file.files=[{size:12,arrayBuffer:()=>new Promise(resolve=>{done=resolve;})}];
  const pending=ids.load.onclick();
  ids.reset.click();
  done(await new Blob([sample]).arrayBuffer());
  await pending;
  assert.equal(ids.mode.textContent,'Example data');
  assert.equal(ids.reset.hidden,true);
});
test('an empty search disables export and reset clears the query',()=>{
  const {ids}=page();
  ids.search.value='impossible search term';
  ids.search.oninput();
  assert.equal(ids.export.disabled,true);
  ids.reset.click();
  assert.equal(ids.search.value,'');
  assert.equal(ids.export.disabled,false);
});
