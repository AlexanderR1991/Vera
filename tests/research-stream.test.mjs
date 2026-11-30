import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

class StreamElement {
  constructor(tagName) { this.tagName = tagName; this.children = []; this.dataset = {}; this.text = ''; }
  set textContent(value) { this.text = String(value); this.children = []; }
  get textContent() { return this.text + this.children.map(child => child.textContent).join(''); }
  append(...children) { this.children.push(...children); }
}

async function renderStream(lang, data, {withoutHasOwn = false} = {}) {
  const source = await readFile(new URL('../src/components/ResearchStream.astro', import.meta.url), 'utf8');
  const script = source.match(/<script is:inline>([\s\S]*?)<\/script>/)[1];
  const nodes = Object.fromEntries(['research-live', 'stream-status', 'stream-meta', 'stream-items']
    .map(id => [id, new StreamElement('div')]));
  nodes['research-live'].dataset.lang = lang;
  const before = structuredClone(data);
  let finish;
  const done = new Promise(resolve => { finish = resolve; });
  const context = vm.createContext({
    document: {getElementById: id => nodes[id], createElement: tag => new StreamElement(tag)},
    fetch: async () => ({ok: true, json: async () => data}), AbortController, setTimeout,
    clearTimeout(timer) { clearTimeout(timer); finish(); },
  });
  if (withoutHasOwn) vm.runInContext('Object.hasOwn = undefined', context);
  new vm.Script(script).runInContext(context, {timeout: 1000});
  await done;
  assert.deepEqual(data, before, 'display must preserve the supplied record');
  return nodes;
}

test('research cards preserve supplied date precision and all recorded author names',async()=>{
 const source=await readFile(new URL('../src/components/ResearchStream.astro',import.meta.url),'utf8');
 const script=source.match(/<script is:inline>\s*([\s\S]*?)\s*<\/script>/)[1];
 class Element{
  constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.text='';}
  set textContent(value){this.text=String(value);this.children=[];}
  get textContent(){return this.text+this.children.map(child=>child.textContent).join('');}
  append(...children){this.children.push(...children);}
 }
 for(const lang of ['de','en']){
  const elements=Object.fromEntries(['research-live','stream-status','stream-meta','stream-items'].map(id=>[id,new Element('div')]));elements['research-live'].dataset.lang=lang;
  const items=[['2026-01-01','year'],['2026-11-01','month'],['2026-11-02','day'],['2026-01-01',undefined],['2026-11-01','invalid'],['',undefined]].map(([date,date_precision],i)=>({id:'synthetic:'+i,title:'Synthetic date case '+i,date,date_precision,authors:[],agent_notes:{}}));
  const names=['Alpha','Beta','Gamma','Delta','Synthetic Study Group'];
  items.forEach((item,index)=>{item.authors=names.slice(0,index);});
  const data={items,agents_enabled:false,errors:[]},before=structuredClone(data);let calls=0;
  const document={getElementById:id=>elements[id],createElement:tag=>new Element(tag)};
  new vm.Script(script).runInContext(vm.createContext({document,AbortController,setTimeout,clearTimeout,fetch:async()=>{calls++;return{ok:true,json:async()=>data};}}),{timeout:1000});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(calls,1);assert.deepEqual(data,before);
  const cards=elements['stream-items'].children.filter(child=>child.tagName==='article');assert.equal(cards.length,6);
  const expected=lang==='de'?['2026 (Jahresangabe)','2026-11 (Monatsangabe)','2026-11-02','2026-01-01 (Genauigkeit nicht dokumentiert)','2026-11-01 (Genauigkeit nicht dokumentiert)','']:['2026 (year only)','2026-11 (month only)','2026-11-02','2026-01-01 (precision not recorded)','2026-11-01 (precision not recorded)',''];
  const expectedDetails=expected.map((date,index)=>[date,names.slice(0,index).join(', ')].filter(Boolean).join(' · '));
  assert.deepEqual(cards.map(card=>card.children.find(child=>child.className==='stream-detail').textContent),expectedDetails);
  for(const card of cards)assert.match(card.textContent,lang==='de'?/UNGEPRÜFT/:/UNREVIEWED/);
 }
});

test('research loading deadline covers headers and body and ignores late data',async()=>{
 const source=await readFile(new URL('../src/components/ResearchStream.astro',import.meta.url),'utf8');
 const script=source.match(/<script is:inline>\s*([\s\S]*?)\s*<\/script>/)[1];
 class Element{
  constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.text='';}
  set textContent(v){this.text=String(v);this.children=[];}
  get textContent(){return this.text+this.children.map(c=>c.textContent).join('');}
  append(...nodes){this.children.push(...nodes);}
 }
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 for(const lang of ['de','en'])for(const stage of ['headers','body','success','http_error','json_error']){
  const nodes=Object.fromEntries(['research-live','stream-status','stream-meta','stream-items'].map(id=>[id,new Element('div')]));nodes['research-live'].dataset.lang=lang;
  nodes['stream-status'].textContent='Loading';
  const data={items:[],agents_enabled:false,errors:[]};let settle,calls=0,signal,now=0,id=0;const jobs=new Map();
  const pending=new Promise(resolve=>{settle=resolve;});
  const response={ok:stage!=='http_error',status:503,json:()=>stage==='body'?pending:stage==='json_error'?Promise.reject(Error('Synthetic JSON error')):Promise.resolve(data)};
  const context={document:{getElementById:id=>nodes[id],createElement:tag=>new Element(tag)},AbortController,
   setTimeout:(fn,ms)=>{const key=++id;jobs.set(key,{fn,at:now+ms});return key;},clearTimeout:key=>jobs.delete(key),
   fetch:(_url,options)=>{calls++;signal=options.signal;return stage==='headers'?pending:Promise.resolve(response);}};
  new vm.Script(script).runInNewContext(context,{timeout:1000});await flush();
  if(stage==='headers'||stage==='body'){
   assert.equal(nodes['stream-status'].textContent,'Loading');assert.equal(jobs.size,1);
   const timer=[...jobs.entries()][0];assert.equal(timer[1].at,15000);
   now=14999;assert.equal(nodes['stream-status'].textContent,'Loading');
   now=15000;jobs.delete(timer[0]);timer[1].fn();await flush();
   assert.match(nodes['stream-status'].textContent,lang==='de'?/nicht rechtzeitig/:/in time/);
   assert.equal(signal.aborted,true);assert.equal(nodes['stream-meta'].textContent,'');assert.equal(nodes['stream-items'].textContent,'');
   const terminal=nodes['stream-status'].textContent;
   settle(stage==='headers'?response:data);await flush();
   assert.equal(nodes['stream-status'].textContent,terminal);assert.equal(nodes['stream-items'].textContent,'');
  }else if(stage==='success'){
   assert.match(nodes['stream-status'].textContent,lang==='de'?/nicht fachlich überprüft/:/not scientifically reviewed/);assert.equal(signal.aborted,false);
  }else{
   assert.match(nodes['stream-status'].textContent,lang==='de'?/keine Forschungsdaten abrufbar/:/currently unavailable/);assert.equal(signal.aborted,false);
  }
  assert.equal(jobs.size,0);assert.equal(calls,1);assert.deepEqual(data,{items:[],agents_enabled:false,errors:[]});
 }
});

test('source query counts distinguish an absent channel from an explicit zero', async () => {
  const source = await readFile(new URL('../src/components/ResearchStream.astro', import.meta.url), 'utf8');
  const script = new vm.Script(source.match(/<script is:inline>([\s\S]*?)<\/script>/)[1]);
  const element = () => ({dataset: {}, textContent: '', children: [], append(child) { this.children.push(child); }});
  for (const [lang, missing] of [['de', 'nicht dokumentiert'], ['en', 'not recorded']]) {
    for (const [counts, expected] of [
      [{Crossref: 5}, 'Crossref: 5 · arXiv: ' + missing],
      [{Crossref: null, arXiv: 0}, 'Crossref: ' + missing + ' · arXiv: 0'],
      [{Crossref: -1, arXiv: 2}, 'Crossref: ' + missing + ' · arXiv: 2'],
      [{Crossref: '0', arXiv: false}, 'Crossref: ' + missing + ' · arXiv: ' + missing],
      [{Crossref: 1.5, arXiv: 2 ** 53}, 'Crossref: ' + missing + ' · arXiv: ' + missing],
      [{}, 'Crossref: ' + missing + ' · arXiv: ' + missing]
    ]) {
      const nodes = Object.fromEntries(['research-live', 'stream-status', 'stream-meta', 'stream-items'].map(id => [id, element()]));
      nodes['research-live'].dataset.lang = lang;
      const document = {getElementById: id => nodes[id], createElement: element};
      const fetch = async () => ({ok: true, json: async () => ({items: [], source_queries: counts})});
      script.runInNewContext({document, fetch, AbortController, setTimeout, clearTimeout});
      await new Promise(resolve => setImmediate(resolve));
      assert.ok(nodes['stream-meta'].children.some(child => child.textContent.endsWith(expected)));
    }
  }
});

test('AI role notes retain field meanings regardless of insertion order or available fields', async () => {
  const labels = {
    de: ['Methodenfrage', 'Datengrenze', 'Gegenhypothese', 'Widerlegungsprobe', 'Relevanz', 'Nächster Prüfschritt', 'Weitere Notiz'],
    en: ['Method question', 'Data limitation', 'Counterhypothesis', 'Falsification test', 'Relevance', 'Next verification step', 'Additional note'],
  };
  for (const lang of ['de', 'en']) for (const reversed of [false, true]) {
    const entries = pairs => Object.fromEntries(reversed ? [...pairs].reverse() : pairs);
    const agent_notes = {
      methodologist: entries([['question', 'Which method?'], ['limitation', 'Metadata only']]),
      skeptic: entries([['counterhypothesis', 'Alternative account'], ['test', 'Inspect original'], ['legacy', 'Unclassified'], ['empty', ''], ['number', 3]]),
      synthesizer: entries([['relevance', 'Scope'], ['next_step', 'Replicate']]),
    };
    const nodes = await renderStream(lang, {items: [{title: 'Synthetic', agent_notes}]}, {withoutHasOwn: true});
    const cards = nodes['stream-items'].children;
    assert.equal(cards.length, 1, 'a supported note must not prevent the entire card from rendering');
    const [question, limitation, counterhypothesis, probe, relevance, nextStep, additional] = labels[lang];
    assert.deepEqual(cards[0].children.filter(child => child.className === 'stream-note').map(child => child.textContent), [
      question + ': Which method?', limitation + ': Metadata only',
      counterhypothesis + ': Alternative account', probe + ': Inspect original', additional + ': Unclassified',
      relevance + ': Scope', nextStep + ': Replicate',
    ]);
    const partial = await renderStream(lang, {items: [{agent_notes: {
      skeptic: {test: 'Only a test', constructor: 'Legacy field'},
      synthesizer: {next_step: 'Only a next step'},
    }}]});
    assert.deepEqual(partial['stream-items'].children[0].children
      .filter(child => child.className === 'stream-note').map(child => child.textContent), [
      probe + ': Only a test', additional + ': Legacy field', nextStep + ': Only a next step',
    ]);
  }
});

test('research cards explain localized search topics and preserve unfamiliar stored labels', async () => {
  const known = [
    ['wirklichkeit', 'Wirklichkeit', 'Reality'], ['leben', 'Leben', 'Life'],
    ['bewusstsein', 'Bewusstsein', 'Consciousness'], ['liebe', 'Liebe', 'Love'],
    ['gesellschaft', 'Gesellschaft', 'Society'], ['ki', 'KI', 'AI'], ['kunst', 'Kunst', 'Art'],
  ];
  for (const lang of ['de', 'en']) {
    const topics = [...known.map(([key]) => key), ' Archiv-X ', 'constructor', null, '', 12];
    const nodes = await renderStream(lang, {items: topics.map(topic => ({topic}))});
    const missing = lang === 'de' ? 'nicht dokumentiert' : 'not recorded';
    const names = [...known.map(row => row[lang === 'de' ? 1 : 2]), 'Archiv-X', 'constructor', missing, missing, missing];
    assert.deepEqual(nodes['stream-items'].children.map(card =>
      card.children.find(child => child.className === 'stream-tag').textContent), names.map(name =>
      (lang === 'de' ? 'Suchfeld: ' : 'Search topic: ') + name + (lang === 'de' ? ' / UNGEPRÜFT' : ' / UNREVIEWED')));
  }
});

test('source links distinguish DOI records and exact arXiv versions without changing destinations', async () => {
  const urls = [
    'https://doi.org/10.5555/a', 'https://doi.org/10.5555/a%2Bb',
    'https://arxiv.org/abs/2611.12345v1', 'https://arxiv.org/abs/2611.12345v2',
    'https://arxiv.org/abs/math.GT/0309136v2', 'https://example.org/unsupported', undefined,
  ];
  for (const lang of ['de', 'en']) {
    const nodes = await renderStream(lang, {items: urls.map(url => ({url, title: 'Shared title'}))});
    const links = nodes['stream-items'].children.flatMap(card => card.children.filter(child => child.tagName === 'a'));
    assert.deepEqual(links.map(link => link.href), urls.slice(0, 5));
    assert.equal(new Set(links.map(link => link.textContent)).size, 5);
    for (const link of links) {
      const identifier = link.href.replace(/^https:\/\/(?:doi\.org\/|arxiv\.org\/abs\/)/, '');
      assert.ok(link.textContent.includes(identifier));
      assert.equal(link.target, '_blank');
      assert.equal(link.rel, 'noopener noreferrer');
    }
  }
});

test('snapshot labels distinguish repeated local hours in UTC and do not imply a latest search attempt', async () => {
  const previousTZ = process.env.TZ;
  try {
    for (const zone of ['Europe/Berlin', 'America/New_York', 'UTC']) {
      process.env.TZ = zone;
      for (const lang of ['de', 'en']) {
        const values = ['2026-10-25T00:30:00Z', '2026-10-25T01:30:00Z', '2026-11-01T05:30:00Z', '2026-11-01T06:30:00Z'];
        const labels = [];
        for (const updated_at of values) {
          const nodes = await renderStream(lang, {items: [], updated_at});
          const label = nodes['stream-meta'].textContent.split(' · ')[0];
          assert.ok(label.startsWith(lang === 'de' ? 'Datenstand: ' : 'Snapshot time: '));
          assert.match(label, /\b(?:UTC|GMT)$/);
          assert.doesNotMatch(label, /letzte Abfrage|last run|last search/i);
          labels.push(label);
        }
        assert.notEqual(labels[0], labels[1]);
        assert.notEqual(labels[2], labels[3]);
        for (const [index, hour] of [0, 1, 5, 6].entries()) assert.match(labels[index], new RegExp('\\b0?' + hour + ':30:00\\s+(UTC|GMT)$'));
        const equivalent = await renderStream(lang, {items: [], updated_at: '2026-10-25T02:30:00+02:00'});
        assert.equal(equivalent['stream-meta'].textContent.split(' · ')[0], labels[0]);
        const undated = await renderStream(lang, {items: []});
        assert.match(undated['stream-meta'].textContent, lang === 'de' ? /^Datenstand: nicht dokumentiert/ : /^Snapshot time: not recorded/);
        assert.match(undated['stream-items'].textContent, lang === 'de' ? /Zeitangabe/ : /timestamp/);
        assert.doesNotMatch(undated['stream-items'].textContent, /letzte Abfrage|last search/i);
      }
    }
  } finally {
    if (previousTZ === undefined) delete process.env.TZ;
    else process.env.TZ = previousTZ;
  }
});
