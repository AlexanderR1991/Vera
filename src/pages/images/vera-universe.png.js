import {crc32,deflateSync} from "node:zlib";
import {paint} from "../../lib/vera-universe.mjs";

// Build once, so the visitor never needs a GPU or a full-screen render loop.
const uint = n => {const b=Buffer.alloc(4); b.writeUInt32BE(n); return b;};
function chunk(name,data) {
  const block=Buffer.concat([Buffer.from(name),data]);
  return Buffer.concat([uint(data.length),block,uint(crc32(block))]);
}

export function GET() {
  const w=1920, h=1080, pixels=paint(w,h), stride=3*w;
  const rows=Buffer.alloc((stride+1)*h);
  for(let y=0;y<h;y++) {
    const pos=y*(stride+1);
    rows[pos]=1; // PNG Sub filter, RGB
    for(let i=0;i<stride;i++) {
      const k=y*stride+i;
      rows[pos+1+i]=pixels[k]-(i<3?0:pixels[k-3]);
    }
  }
  const header=Buffer.concat([uint(w),uint(h),Buffer.from([8,2,0,0,0])]);
  const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),
    chunk("IHDR",header),chunk("IDAT",deflateSync(rows)),chunk("IEND",Buffer.alloc(0))]);
  return new Response(png,{headers:{"Content-Type":"image/png"}});
}
