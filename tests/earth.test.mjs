import test from "node:test";
import assert from "node:assert/strict";
import {projection,centreOn,interpolate,decode,tiles,wrap} from "../src/lib/earth-projection.mjs";
import {atlasSites,worldSites,riverSites,themes} from "../src/lib/earth-sites.mjs";
import atlas from "../src/lib/earth-coast.json" with {type:"json"};
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";
import {renderArchaeology} from "../src/lib/archaeology-view.mjs";

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+" versus "+b);

test("Globe projection round trips across the date line, including polar views",()=>{
  for(const lat of [-89,-43,0,45,89])for(const lon of [-179,0,177]){
    const map=projection({lat,lon},123,302,203);
    assert.ok(map.point(-lat,lon+180).z<0);
    assert.equal(map.locate(426,203),null);
    for(const place of atlasSites){
      const p=map.point(place.lat,place.lon);
      if(p.z<=0)continue;
      const back=map.locate(p.x,p.y);
      near(back.lat,place.lat);
      near(wrap(back.lon-place.lon),0);
    }
  }
  const mid=interpolate({lat:3,lon:175,zoom:1},{lat:7,lon:-175,zoom:16},.5);
  assert.deepEqual(mid,{lat:5,lon:-180,zoom:4});
});

test("Zooming at the Nile keeps the river under the pointer",()=>{
  const start=projection({lat:17,lon:19},225,300,300);
  const target={lat:29.979,lon:31.134};
  const {x,y}=start.point(target.lat,target.lon);
  for(const factor of [2,3,14,55]){
    const center=centreOn(target,x,y,factor*225,300,300);
    const p=projection(center,factor*225,300,300).point(target.lat,target.lon);
    near(p.x,x);near(p.y,y);assert.ok(p.z>0);
  }
});

test("The local coast decodes within Earth bounds and splits without losing signed area",()=>{
  const area=line=>line.reduce((a,[x,y],j)=>{
    const [u,v]=line.at(j-1);return a+u*y-x*v;
  },0)/2;
  for(const line of [...atlas.land,...atlas.lakes,...atlas.rivers]){
    const points=decode(line);
    assert.ok(points.every(([x,y])=>Math.abs(x)<=180&&Math.abs(y)<=90));
    if(atlas.rivers.includes(line))continue;
    const pieces=tiles(points);
    near(area(points),pieces.reduce((n,t)=>n+area(t),0));
    for(const t of pieces)for(const d of [0,1]){
      const values=t.map(p=>p[d]);
      assert.ok(Math.max(...values)-Math.min(...values)<=12.00001);
    }
  }
});

test("World questions and Nile sites are bilingual, sourced, indexed and independently addressable",()=>{
  assert.equal(new Set(atlasSites.map(s=>s.id)).size,atlasSites.length);
  const shores=atlas.land.map(decode).flat();
  for(const s of worldSites.filter(p=>["nan-madol","rapa-nui"].includes(p.id))){
    assert.ok(shores.some(([lon,lat])=>Math.hypot(s.lon-lon,s.lat-lat)<.2));
  }
  assert.equal(riverSites.length,26);
  assert.ok(worldSites.length>=38);
  for(const s of atlasSites){
    assert.match(s.id,/^[a-z0-9-]+$/);
    assert.ok(Number.isFinite(s.lat)&&Number.isFinite(s.lon)&&Math.abs(s.lat)<=90&&Math.abs(s.lon)<=180);
    assert.ok(Object.hasOwn(themes,s.theme));
    assert.equal(new URL(s.source).protocol,"https:");
    for(const key of ["name","era","question","known",...(s.theme==="nile"?[]:["test"])]){
      assert.equal(s[key].length,2);
      assert.ok(s[key].every(x=>x.trim().length>0));
    }
  }
  for(const lang of ["de","en"]){
    const html=renderArchaeology(lang,()=>"/","/Vera/");
    const links=new Set(buildSiteSearchIndex(lang).entries.map(x=>x.href));
    for(const s of atlasSites){
      const id="ort-"+s.id;
      assert.equal(html.split('id="'+id+'"').length,2);
      assert.ok(html.includes('href="#'+id+'"'));
      assert.ok(!links.has("/Vera/"+lang+"/open-source-forschung/archaeologie/#"+id));
      if(s.href)assert.ok(html.includes('id="'+s.href.slice(1)+'"'));
    }
  }
});
