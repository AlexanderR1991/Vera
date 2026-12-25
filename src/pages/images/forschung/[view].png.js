import {crc32,deflateSync} from "node:zlib";
import {paint,tint,views} from "../../../lib/peace-landscape.mjs";

export function getStaticPaths(){
  return Object.keys(views).map(view=>({params:{view}}));
}

// Indexed PNG, one byte per sample. No drawing library or runtime canvas.
function chunk(name,data){
  const block=Buffer.alloc(data.length+12);
  block.writeUInt32BE(data.length,0);
  block.write(name,4,4,"ascii");
  block.set(data,8);
  block.writeUInt32BE(crc32(block.subarray(4,-4)),block.length-4);
  return block;
}

export function GET({params:{view}}){
  const {pixels,width,height}=paint(view);
  const header=Buffer.alloc(13);
  header.writeUInt32BE(width,0);
  header.writeUInt32BE(height,4);
  header[8]=8;
  header[9]=3;
  const palette=Buffer.alloc(768);
  for(let i=0;i<256;i++)palette.set(tint(i,view==="harbour"),i*3);
  const rows=Buffer.alloc(height*(width+1));
  for(let y=0;y<height;y++)
    rows.set(pixels.subarray(y*width,(y+1)*width),y*(width+1)+1);
  const png=Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]),
    chunk("IHDR",header),chunk("PLTE",palette),
    chunk("IDAT",deflateSync(rows)),chunk("IEND",Buffer.alloc(0))
  ]);
  return new Response(png,{headers:{"Content-Type":"image/png"}});
}
