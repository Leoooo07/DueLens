'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname,'DueLens.html'),'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script\b[^>]*>/gi)].map(m=>m[1]);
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
test('customer export appends the six INR bands and keeps the original columns in place',()=>{
  const rows = analyse(sample,date);
  const csv = exportRows(rows,date,true);
  const [columns,north] = csv.slice(1).split('\r\n');
  assert.equal(columns, '"as_of","customer","invoices","open_inr","overdue_inr","oldest_days_overdue",'+
    '"current_inr","days_1_15_inr","days_16_30_inr","days_31_60_inr","days_61_90_inr","days_91_plus_inr"');
  assert.equal(north,'"2026-06-30","North Kite",3,48100,48100,88,0,0,24200,5600,18300,0');
  assert.ok(csv.includes('"Lotus Works",2,6950,2450,4,4500,2450,0,0,0,0'));
});
test('age bands reconcile to each customer and the report in integer paise',()=>{
  const rows = analyse(header + [
    'A,"Coast, Inc",30/06/2026,0.01', 'B,"COAST,   INC",01/07/2026,0.02',
    'C,"Coast, Inc",29/06/2026,0.07', 'D,"Coast, Inc",28/06/2026,0.03',
    'E,River,14/06/2026,1.50', 'F,River,30/05/2026,1.25',
    'G,River,30/04/2026,2.01', 'H,River,31/03/2026,0.06'
  ].join('\n'),date);
  const groups = lib.group(rows);
  assert.equal(groups.length,2);
  for (const g of groups) {
    assert.equal(g.totals.reduce((a,b)=>a+b,0),g.open);
    assert.equal(g.open-g.totals[0],g.overdue);
  }
  const totals = summary(rows).totals;
  totals.forEach((n,i)=>assert.equal(groups.reduce((a,g)=>a+g.totals[i],0),n));
  assert.ok(exportRows(rows,date,true).includes('"Coast, Inc",4,0.13,0.1,2,0.03,0.1,0,0,0,0'));
});
test('filtered customer export excludes hidden invoices from totals and bands',async()=>{
  const {ids,downloads}=page();
  ids.view.value='group'; ids.view.onchange();
  ids.search.value='north'; ids.search.oninput();
  ids.bands.children[4].click();
  ids.export.click();
  const lines=(await downloads[0].href.text()).trim().split('\r\n');
  assert.equal(lines.length,2);
  assert.equal(lines[1],'"2026-06-30","North Kite",1,18300,18300,88,0,0,0,0,18300,0');
});
test('invoice export preserves the exact fields used by BufferDays',()=>{
  const rows = select(analyse(sample,date),'0','IN-221');
  assert.equal(exportRows(rows,date,false),
    '\uFEFF"as_of","id","customer","due","open_inr","days_overdue","bucket"\r\n'+
    '"2026-06-30","IN-221","Lotus Works","2026-06-30",4500,0,"Current"\r\n');
});
test('customer CSV includes every page and uses the applied report date', async()=>{
  const {ids,downloads}=page();
  const data = header + Array.from({length:51},(_,i)=>
    'I'+i+',"Shop, '+i+'",2026-06-30,0.01').join('\n');
  ids.file.files=[new Blob([data])]; ids.file.onchange();
  ids.date.value=date;
  await ids.load.onclick();
  ids.view.value='group'; ids.view.onchange();
  assert.match(ids.export.textContent,/age bands/);
  ids.next.click();
  assert.equal(ids.body.children.length,11);
  ids.date.value='2026-07-01';
  ids.export.click();
  const lines=(await downloads[0].href.text()).trim().split('\r\n').slice(1);
  assert.equal(new Set(lines).size,51);
  assert.equal(lines.length,51);
  assert.ok(lines.every(line=>line.startsWith('"2026-06-30","Shop, ') &&
    line.endsWith('",1,0.01,0,0,0.01,0,0,0,0,0')));
  ids.apply.click();
  ids.export.click();
  assert.ok((await downloads[1].href.text()).includes('"2026-07-01","Shop, 0",1,0.01,0.01,1,0,0.01,0,0,0,0'));
  ids.view.value='invoices'; ids.view.onchange();
  assert.doesNotMatch(ids.export.textContent,/age bands/);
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

test('status names customers and underlying invoices as filters change',()=>{
  const {ids}=page();
  ids.filter.value='late'; ids.filter.onchange();
  ids.view.value='group'; ids.view.onchange();
  ids.search.value='North Kite'; ids.search.oninput();
  assert.equal(ids.count.textContent,'1–1 of 1 customer from 3 invoices');
  ids.view.value='invoices'; ids.view.onchange();
  assert.equal(ids.count.textContent,'1–3 of 3 invoices');
  ids.search.value=''; ids.search.oninput();
  assert.match(ids.count.textContent,/of [0-9]+ invoices$/);
  ids.search.value='NOT A CUSTOMER'; ids.search.oninput();
  assert.equal(ids.count.textContent,'No results. Change your filters.');
});
