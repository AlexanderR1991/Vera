import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {chapters} from "../src/lib/archaeology-guide.mjs";
import {renderArchaeology} from "../src/lib/archaeology-view.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";

test("The guide points to eight archived chapters outside the site index and loads no 3D scene on entry",()=>{
  assert.equal(new Set(chapters.map(c=>c[0])).size,8);
  for(const lang of ["de","en"]){
    const html=renderArchaeology(lang,()=>"/","/Vera/");
    const links=buildSiteSearchIndex(lang).entries.map(x=>x.href);
    assert.ok(html.includes('id="archaeologie-themen" data-arch-overview'));
    assert.ok(html.includes('href="#karte-nil"')&&html.includes('href="#zawyet"'));
    const guide=html.split('<nav class="ak-directory"')[1].split('</nav>')[0];
    assert.equal((guide.match(/<a /g)||[]).length,8);
    for(const [id] of chapters){
      assert.ok(guide.includes('href="#'+id+'"'));
      assert.ok(!links.includes('/Vera/'+lang+'/open-source-forschung/archaeologie/#'+id));
      assert.match(html,new RegExp('<section [^>]*id="'+id+'"'));
    }
    const model='/Vera/research/zawyet/viewer.html?lang='+lang;
    assert.ok(!links.some(link=>link.endsWith("archaeologie/#zawyet")));
    assert.ok(html.includes('href="'+model+'"'));
    assert.equal(html.split('href="'+model+'#wanne"').length-1,2);
    assert.doesNotMatch(html,/<iframe|mesh\.bin|viewer\.js/);
  }
});

test("The reconstruction ships with its local geometry, four textures and a static alternative",()=>{
  const read=name=>readFileSync(new URL("../public/research/zawyet/"+name,import.meta.url));
  const html=read("viewer.html").toString();
  assert.ok(html.includes('id="wanne"')&&html.includes('src="./poster.webp"'));
  for(const file of ["style.css","viewer.js"])assert.ok(read(file).length&&html.includes('"./'+file+'"'));
  for(const file of ["poster","stairs","vat","floor","section","plateau","lid","granite","limestone","sand","rock"]){
    assert.equal(read(file+".webp").toString("ascii",8,12),"WEBP");
  }
  assert.ok(gunzipSync(read("mesh.bin")).length>0);
});
