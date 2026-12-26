// A closed family of space curves in a unit disc. Keep model coordinates
// independent of screen pixels. Changing the view rotates the 3-D projection.
const {PI,sin,cos}=Math;
export const tau=2*PI;
export function filament(t,phase,bend) {
  const k=3*t+phase, h=2*t-2*phase+bend;
  const r=.69+.14*sin(k)+.105*cos(h)+.027*sin(5*t-phase+bend);
  return [r*cos(t),r*sin(t),.23*cos(k)+.119*sin(h)+.047*cos(4*t+phase)];
}
export function camera(pitch,yaw) {
  const c=cos(pitch),s=sin(pitch),a=cos(yaw),b=sin(yaw);
  return ([x,y,z])=>{
    const v=c*y-s*z;
    return [a*x-b*v,b*x+a*v,s*y+c*z];
  };
}
export function threads(budget,count=132,steps=204) {
  const bend=budget*.036;
  return Array.from({length:count},(_,i)=>{
    const phase=tau*i/count;
    return Array.from({length:steps},(_,j)=>filament(j*tau/steps,phase,bend));
  });
}
export function minutesForDrag(initial,delta,width,max) {
  return Math.max(1,Math.min(max,Math.round(initial+delta*90/width)));
}
