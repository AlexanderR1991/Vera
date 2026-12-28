// WGS 84 reference ellipsoid (EPSG 7030), metres. Compare the polar
// semiaxis with height and the equatorial circumference with perimeter.
import survey from "../../public/research/giza-scales.v1.json" with {type:"json"};
const a=6378137,invF=298.257223563;
export const earth={polar:a*(1-1/invF),equator:2*Math.PI*a};
export const proposed=43200;
export const inch=.0254;
const base=survey.petrieInches.casing.flat();
export const spread=(Math.max(...base)-Math.min(...base))*inch;
export const side=base.reduce((x,y)=>x+y)/base.length*inch;
// Petrie §25, height inferred from the base and slope, not an intact apex.
// The lower and upper settings vary the height alone as a sensitivity check.
export const heights=[5776,5769,5783].map(h=>h*inch);
export function fit(h=heights[0]){
  const radial=earth.polar/h,around=earth.equator/(4*side);
  // Equal and opposite relative errors minimise the larger absolute error.
  const balanced=2/(1/radial+1/around);
  return {radial,around,balanced,minimum:Math.abs(balanced/radial-1)};
}
export function checkScale(k,h=heights[0]){
  return [h,4*side].map((length,i)=>{
    const target=i?earth.equator:earth.polar;
    const value=length*k;
    return {length,target,value,km:(value-target)/1000,error:value/target-1};
  });
}
export function candidates(tolerance,h=heights[0]){
  const {radial,around}=fit(h);
  const low=Math.max(radial,around)*(1-tolerance);
  const high=Math.min(radial,around)*(1+tolerance);
  const first=Math.ceil(low/72)*72;
  return Array.from({length:Math.max(0,1+Math.floor((high-first)/72))},(_,j)=>first+j*72);
}
// Which model predicts the perimeter-to-height ratio without a free scale?
export function ratios(h=heights[0]){
  const observed=4*side/h;
  return [observed,4*440/280,earth.equator/earth.polar].map(r=>({ratio:r,miss:(r-observed)*h}));
}
// Local meridian radius of curvature. Integrate in latitude, not longitude.
export function meridian(lat){
  const e2=2/invF-1/invF**2;
  const n=360,step=lat*Math.PI/(180*n);
  let length=0;
  for(let j=0;j<=n;j++){
    const m=a*(1-e2)/(1-e2*Math.sin(j*step)**2)**1.5;
    length+=m*(j===0||j===n?1:j%2?4:2);
  }
  return length*step/3;
}
export function shicra(){
  const light=3.05/4,heavy=3.8/6;
  return {lightDrop:1-light,heavyDrop:1-heavy,prediction:6*light,gap:6*light-3.8};
}
