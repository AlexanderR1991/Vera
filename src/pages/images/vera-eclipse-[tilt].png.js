import {angles,eclipse} from "../../lib/vera-eclipse.mjs";
import {wallpaper} from "../../lib/vera-png.mjs";

export function getStaticPaths() {
  return angles.map(tilt=>({params:{tilt:String(tilt)}}));
}
export function GET({params}) {
  return wallpaper((w,h)=>eclipse(w,h,Number(params.tilt)));
}
