import test from "node:test";
import assert from "node:assert/strict";
import {parseTable,summarize} from "../src/lib/vera-series.mjs";

test("quoted labels, German decimals, BOM and missing cells stay aligned",()=>{
  const text='\uFEFF"Ort, Name";Höhe;Tiefe;Info\r\n"Ufer; ""A""";1.234,56;0;ja\r\n"Elbe\nB";;-0,5;nein\r\nC;-3,1e2;NA;ja';
  assert.deepEqual(parseTable(text),{
    labels:['Ufer; "A"',"Elbe\nB","C"],
    columns:[{name:"Höhe",values:[1234.56,null,-310]},{name:"Tiefe",values:[0,-0.5,null]}]
  });
  assert.deepEqual(parseTable("Ort\tWert\nA\t3,2\nB\t0,123").columns[0].values,[3.2,0.123]);
});

test("numeric first columns survive and missing cells are not zeros",()=>{
  assert.deepEqual(parseTable('x,y\n0,1.5\n\n1,\n2,".75"\n'),{
    labels:["1","2","3"],
    columns:[{name:"x",values:[0,1,2]},{name:"y",values:[1.5,null,.75]}]
  });
  assert.deepEqual(parseTable("x\n1\n2").columns,[{name:"x",values:[1,2]}]);
});

test("dates and free text remain labels, even when the cells look numeric",()=>{
  for(const [name,cell] of [["year","2025"],["Zeitstempel","1767123456789"],["X","20260131"],
    ["Zeit","2026-01-31"],["Label","07.09.2025"],["X","=3+4"],["Ort","<b>"]]){
    assert.deepEqual(parseTable(name+",Wert\n"+cell+",10"),{
      labels:[cell],columns:[{name:"Wert",values:[10]}]
    });
  }
});

test("malformed and nonnumeric input is rejected without echoing private data",()=>{
  for(const text of ["", "A,B\n", "a,b\na", "a,a\n1,2", 'a\n"1', 'a\n"1"x', 'a\n1"2', "a\n1\0"]){
    assert.throws(()=>parseTable(text),{code:"csv"});
  }
  for(const text of ["Name,Land\nTest,DE","x\n=1+2","Name,X\ntest,","x\n0xff","x\n123px"]){
    assert.throws(()=>parseTable(text),{code:"numeric"});
  }
});

test("table bounds are inclusive for rows, bytes, columns and signed magnitudes",()=>{
  const large="Ort;X\n"+"ä".repeat(524284)+";1";
  assert.equal(parseTable(large).columns[0].values[0],1);
  assert.throws(()=>parseTable(large+"0"),{code:"size"});
  const many="x\n"+"1\n".repeat(5000);
  assert.equal(parseTable(many).labels.length,5000);
  assert.throws(()=>parseTable(many+"1"),{code:"rows"});
  const wide=Array.from({length:32},(_,i)=>"x"+i).join(",");
  assert.equal(parseTable(wide+"\n"+"1,".repeat(31)+"2").columns.length,32);
  assert.throws(()=>parseTable(wide+",z\n1"),{code:"columns"});
  assert.deepEqual(parseTable("A,B\n-1e12,1e12").columns.map(c=>c.values[0]),[-1e12,1e12]);
  for(const v of ["1e309","-1000000000001","2e12"]) assert.throws(()=>parseTable("A\n"+v),{code:"range"});
});

test("statistics skip gaps, preserve row indices, signed change and repeated extrema",()=>{
  const values=Object.freeze([null,6,-3,null,6,-1,null]);
  assert.deepEqual(summarize(values),{
    count:4,missing:3,min:-3,max:6,mean:2,median:2.5,delta:-7,
    minIndex:2,maxIndex:1,firstIndex:1,lastIndex:5
  });
  assert.equal(summarize([1e12,1e-8,-1e12]).mean,1e-8/3);
  assert.equal(summarize([2,null,4,0]).median,2);
  assert.equal(summarize([null,42]).delta,0);
  assert.equal(summarize([null,NaN,Infinity]),null);
  assert.equal(summarize([]),null);
});

test("explicit decimal choice disambiguates scientific data and missing headers are rejected",()=>{
  const text="ID;Messung\nA;1.234\nB;2.345";
  assert.deepEqual(parseTable(text,"point").columns[0].values,[1.234,2.345]);
  assert.deepEqual(parseTable(text,"comma").columns[0].values,[1234,2345]);
  assert.throws(()=>parseTable("123,42\n234,43"),{code:"csv"});
});
