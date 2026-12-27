// Parse a bounded local table. Treat every field as text, never as a formula.
function fail(code) {
  throw Object.assign(new Error("Invalid table ("+code+")"),{code});
}

function records(text) {
  const rows=[];
  let row=[],value="",quoted=false,closed=false,separator;
  function field() {
    if(row.length>=32) fail("columns");
    row.push(value.trim());
    value="";
    closed=false;
  }
  for(let i=0;i<=text.length;i++) {
    const c=text[i];
    if(quoted) {
      if(c===undefined) fail("csv");
      if(c!=='"') value+=c;
      else if(text[i+1]==='"') {value+='"';i++;}
      else {quoted=false;closed=true;}
      continue;
    }
    if(!rows.length && !separator && (c==="," || c===";" || c==="\t")) separator=c;
    if(c===undefined || c==="\n" || c==="\r") {
      if(c==="\r" && text[i+1]==="\n") i++;
      if(!row.length && !value.trim() && !closed) {value="";continue;}
      field();
      if(rows.length && row.length!==rows[0].length) fail("csv");
      if(rows.length>5000) fail("rows");
      rows.push(row);
      row=[];
    } else if(c===separator) field();
    else if(c==='"' && !value.trim() && !closed) {quoted=true;value="";}
    else if(closed && c===" ") continue;
    else if(closed || c==='"') fail("csv");
    else value+=c;
  }
  if(rows.length<2) fail("csv");
  return {rows,separator};
}

function parseNumber(s,german) {
  if(!s || /^(?:[-–—]|n\/?a|null)$/i.test(s)) return null;
  if(german) {
    // Decimal commas, with optional German thousands grouping.
    if(/^[+-]?[1-9]\d{0,2}(?:\.\d{3})+(?:,\d+)?$/.test(s)) s=s.replaceAll(".","");
    if(s.includes(",") && !s.includes(".")) s=s.replace(",",".");
  }
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) return NaN;
  return Number(s);
}

export function parseTable(text,decimal="auto") {
  if(typeof text!=="string" || text.includes("\0")) fail("csv");
  if(text.length>1048576 || new TextEncoder().encode(text).length>1048576) fail("size");
  const {rows,separator}=records(text.replace(/^\uFEFF/,""));
  const names=rows.shift();
  if(names.every(s=>!s || Number.isFinite(parseNumber(s,false))) || !names.some(Boolean) || new Set(names).size!==names.length) fail("csv");
  const labels=rows.map((_,i)=>String(i+1));
  const columns=[];
  names.forEach((name,index)=>{
    const cells=rows.map(row=>row[index]);
    // Dates, including compact YYYYMMDD and Unix timestamps named as such,
    // are row labels, never measurements.
    const dated=/^(?:date|datum|timestamp|zeitstempel|datetime|jahr|year)$/i.test(name)
      || cells.every(s=>!s || /^(?:19|20)\d\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$/.test(s));
    const comma=decimal==="comma" || (decimal==="auto" && separator!==",");
    const values=cells.map(s=>parseNumber(s,comma));
    if(dated || values.some(Number.isNaN) || values.every(v=>v===null)) {
      if(!index) cells.forEach((s,i)=>{if(s) labels[i]=s;});
      return;
    }
    if(values.some(v=>Math.abs(v)>1e12)) fail("range");
    columns.push({name:name||"#"+(index+1),values});
  });
  if(!columns.length) fail("numeric");
  return {labels,columns};
}

// Preserve original row indices and order when finding extrema and change.
// Only the median uses sorting. Compensated summation reduces cancellation.
export function summarize(values) {
  const sorted=[];
  let sum=0,correction=0,minIndex=-1,maxIndex=-1,firstIndex=-1,lastIndex=-1;
  values.forEach((v,i)=>{
    if(!Number.isFinite(v)) return;
    if(firstIndex<0) firstIndex=i;
    lastIndex=i;
    if(minIndex<0 || v<values[minIndex]) minIndex=i;
    if(maxIndex<0 || v>values[maxIndex]) maxIndex=i;
    sorted.push(v);
    const next=sum+v;
    correction+=Math.abs(sum)>=Math.abs(v)?(sum-next)+v:(v-next)+sum;
    sum=next;
  });
  const count=sorted.length;
  if(!count) return null;
  sorted.sort((a,b)=>a-b);
  const mid=Math.floor(count/2);
  return {
    count,missing:values.length-count,min:values[minIndex],max:values[maxIndex],
    mean:(sum+correction)/count,median:count%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2,
    delta:values[lastIndex]-values[firstIndex],minIndex,maxIndex,firstIndex,lastIndex
  };
}
