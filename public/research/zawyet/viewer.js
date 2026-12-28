(() => {
"use strict";
const $=q=>document.querySelector(q);
const english=new URLSearchParams(location.search).get("lang")==="en";
const t=(de,en)=>english?en:de;
const v=$('#v'),gl=v.getContext('webgl2',{alpha:false,antialias:true});
if(english){
  document.documentElement.lang="en";
  for(const node of document.querySelectorAll("[data-en]"))node.textContent=node.dataset.en;
  for(const [id,label] of Object.entries({
    inf:"About the model, controls and sources",fs:"Full screen",plus:"Zoom in",minus:"Zoom out",
    reset:"Reset viewpoint",light:"Sun position",measure:"Measure distance in the model",
    man:"Scale figure",close:"Close",v:"Rotatable 3D reconstruction of the pit"
  })){
    const el=$("#"+id);
    el.setAttribute("aria-label",label);
    if(el.hasAttribute("title"))el.title=label;
  }
  $("nav").setAttribute("aria-label","Viewpoints");
  $("#poster").alt="Looking down into the reconstructed pit";
}
$("#inf").hidden=false;
$("#fs").hidden=!document.fullscreenEnabled;
$("#status").hidden=false;
$("#status").textContent=t("Die Grube wird aufgebaut …","Loading the 3D model …");
const captions=english?[
  ["Pit","21 m deep","The Great Pit","The ramp enters 3.40 m east of the centre. The floor is paved with granite and limestone."],
  ["Stairs","25° incline","The descent","The smooth strip between the two stairways may have been used to lower stone blocks."],
  ["Vat","2.10 × 1.06 m inside","The oval vat","The 1.05 m deep cavity was cut into a single block of pink granite."],
  ["Floor","1.60 m eye level","At the bottom","The scale figure stands 1.72 m tall. The rock wall rises all the way to the desert plateau."],
  ["Section","4.50 m foundation","Longitudinal section","The east side is cut away. The model shows three more courses of blocks below the paving."],
  ["Plateau","About 110 m to the floor","From above","From its northern end, the ramp descends to the floor in four stages."]
]:[
  ["Grube","21 m Tiefe","Die große Grube","Die Rampe mündet 3,40 m östlich der Grubenmitte. Der Boden besteht aus Granit und Kalkstein."],
  ["Treppe","25° Neigung","Der Abstieg","Zwischen den beiden Treppen verläuft eine glatte Bahn. Über sie könnten die Blöcke hinabgelassen worden sein."],
  ["Wanne","2,10 × 1,06 m innen","Die ovale Wanne","Die Vertiefung ist 1,05 m tief. Sie wurde aus einem einzigen Block Rosengranit gearbeitet."],
  ["Sohle","1,60 m Augenhöhe","Unten im Schacht","Die Maßstabsfigur ist 1,72 m groß. Über ihr ragt die Felswand bis zum Wüstenplateau auf."],
  ["Schnitt","4,50 m Fundament","Längsschnitt","Die Ostseite ist ausgeblendet. Unter dem Pflaster der Grube sind drei weitere Blocklagen modelliert."],
  ["Plateau","Rund 110 m Weg","Blick von oben","Vom nördlichen Beginn führt die Rampe in vier Abschnitten zum Boden der Grube."]
];
// Camera locations and targets, metres. East = +x, north = +y, floor = z 0.
const poses=[
  [[2.5,-4.75,28],[.28,3.58,0],25],
  [[3.79,19.1,1.58],[3.32,31.7,6.6],23],
  [[-2.81,2.77,2.6],[-6.14,-.27,.41],29],
  [[10.66,3.5,1.6],[-5.58,-.16,4.76],21],
  [[106,43,32],[3.4,46,9],27],
  [[81,26,110],[.4,47,10],27]
];
// These views are renders of the same model. Only request the selected view
// when WebGL is unavailable. The overhead view doubles as the gallery cover.
const stills=["poster","stairs","vat","floor","section","plateau"];
let gallery=false;
const presets=poses.map((pose,i)=>[...captions[i],...pose]);
// Mesh manifest [group, vertex count, index count] and material palette [texture, RGB tint, roughness].
const data=[[[1, 219219, 1279074],
  [2, 16173, 92244],
  [3, 9871, 57024],
  [4, 5675, 32256],
  [5, 4120, 19188],
  [6, 14020, 83256],
  [7, 40560, 228744],
  [8, 42094, 246078],
  [9, 2144, 11268],
  [10, 115, 648],
  [11, 215694, 291330]],
  [[1, 0.96, 0.96, 0.96, 0.72],
  [1, 1.05, 1.05, 1.05, 0.72],
  [1, 0.87, 0.87, 0.87, 0.72],
  [1, 0.76, 0.76, 0.76, 0.72],
  [1, 1.18, 1.0738, 1.0502, 0.88],
  [1, 0.52, 0.0988, 0.0624, 0.83],
  [0, 0.86, 0.7138, 0.6192, 0.285],
  [1, 0.88, 0.88, 0.88, 0.72],
  [1, 0.83, 0.83, 0.83, 0.72],
  [4, 0.081, 0.037, 0.018, 0.82],
  [4, 0.029, 0.016, 0.009, 0.82],
  [4, 0.255, 0.108, 0.056, 0.82],
  [4, 0.42, 0.335, 0.245, 0.82],
  [4, 0.165, 0.079, 0.031, 0.82],
  [4, 0.705, 0.585, 0.435, 0.82],
  [4, 0.157, 0.043, 0.027, 0.82],
  [4, 0.55, 0.437, 0.316, 0.82],
  [4, 0.063, 0.031, 0.013, 0.82],
  [4, 0.86, 0.798, 0.665, 0.82],
  [4, 0.738, 0.651, 0.538, 0.82],
  [2, 1.15, 1.196, 1.2535, 0.81],
  [0, 0.8, 0.8, 0.8, 0.59],
  [0, 0.8536, 0.97, 1.0864, 0.59],
  [0, 0.92, 0.9016, 0.8556, 0.59],
  [2, 1.04, 1.0816, 1.1336, 0.81],
  [2, 0.76, 0.7904, 0.8284, 0.81],
  [2, 0.9, 0.936, 0.981, 0.81],
  [0, 0.5848, 0.68, 0.7412, 0.59],
  [0, 0.74, 0.6734, 0.6216, 0.59],
  [1, 0.24, 0.24, 0.24, 0.96],
  [2, 0.94, 0.9964, 1.0622, 0.83],
  [3, 0.95, 0.95, 0.95, 0.87],
  [0, 0.78, 0.624, 0.5616, 0.23],
  [0, 0.232, 0.2349, 0.2204, 0.39]]];
const add=(a,b)=>a.map((x,i)=>x+b[i]),dif=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((x,v,i)=>x+v*b[i],0),mag=a=>Math.hypot(...a),unit=a=>mul(a,1/(mag(a)||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const {sin,cos,atan2,asin,PI}=Math;
const vsh=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec4 packedN;
uniform vec3 eye,dir,right,up,move,sun;
uniform vec2 foc;
uniform int pass;
uniform vec3 crop;
out vec3 P,N;flat out int m;
void main(){
 P=pos+move;
 N=(packedN.xyz-256.*step(vec3(128.),packedN.xyz))/126.;
 m=int(packedN.w+.5);
 vec3 a=P-eye;
 float z=dot(dir,a);
 if(pass==1)gl_Position=vec4((P.xy-sun.xy*P.z-crop.xy)/crop.z,.62-P.z*.046,1.);
 else gl_Position=vec4(vec2(dot(a,right),dot(a,up))*foc,z*1.00010-.06999,z);
}`;
const fshadow=`#version 300 es
precision highp float;
in vec3 P;uniform bool cut;
void main(){if(cut && P.x>3.4)discard;}`;
const fsh=`#version 300 es
precision highp float;
precision highp sampler2DArray;
precision highp sampler2DShadow;
in vec3 P,N;flat in int m;out vec4 color;
uniform sampler2DArray stone;
uniform sampler2DShadow sh1,sh2;
uniform vec3 eye,sun,move;
uniform vec4 materials[48];
uniform float rough[48];
uniform bool cut;
uniform int pickmode; uniform bool figure;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
float noise2(vec2 x){
 vec2 i=floor(x),u=fract(x);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float shadow(sampler2DShadow sm,vec2 a,float z){
 float d=0.;
 for(int i=0;i<5;i++){
  float f=float(i)*2.39996;d+=texture(sm,vec3(a+vec2(cos(f),sin(f))*sqrt(float(i))*.000343,z));
 }return d*.2;
}
void main(){
 if(cut && P.x>3.4)discard;
 if(pickmode==1){
  float x=log2(1.+length(eye-P))/10.;
  vec3 o=fract(x*vec3(1.,255.,65025.));
  color=vec4(o-o.yzz*vec3(1./255.,1./255.,0.),1);return;
 }
 vec3 p=P-move,n=normalize(N),l=normalize(sun),v=normalize(eye-P);
 vec4 prop=materials[m];float rt=rough[m],ty=prop.x;
 vec3 tint=prop.yzw;
 float sz=ty<.5?.85:ty<1.5?2.8:ty<2.5?3.6:4.;
 vec3 w=pow(abs(n),vec3(6));w/=max(.001,w.x+w.y+w.z);
 vec3 q=p/sz;
 vec3 t=texture(stone,vec3(q.xy,ty)).rgb*w.z+texture(stone,vec3(q.yz,ty)).rgb*w.x+texture(stone,vec3(q.xz,ty)).rgb*w.y;
 vec3 aS=texture(stone,vec3(q.xy*.291+vec2(.17,.48),ty)).rgb*w.z+texture(stone,vec3(q.yz*.291,ty)).rgb*w.x+texture(stone,vec3(q.xz*.291,ty)).rgb*w.y;
 t=ty<.5?t:mix(t,aS,.31);
 float b=dot(t,vec3(.3,.55,.15));
 vec3 px=dFdx(P),py=dFdy(P);
 vec3 vx=cross(py,n),vy=cross(n,px);
 float den=dot(px,vx);
 float height=ty<.5?(rt<.4?.00041:.0029):ty<1.5?.012:ty<2.5?.032:.019;
 vec3 grad=sign(den)*(vx*dFdx(b)+vy*dFdy(b))*height/max(abs(den),1.e-9);
 vec3 nn=normalize(n-grad*min(1.,.51/(length(grad)+.0001)));
 vec2 grain=vec2(p.x+.7*p.y+p.z*.14,p.z+.41*p.y+.2*p.x);
 float k=noise2(grain*.68)*.69+noise2(grain*2.7)*.31;
 float band=noise2(vec2((p.x+p.y*.92)*.26,p.z*4.9+.3*k));
 vec3 s=vec3(1.);
 if(ty<3.5)s=pow(t,vec3(2.2))*(.82+.36*k);
 if(ty==3.)s=pow(t,vec3(2.2))*(.78+.38*noise2(p.xy*.056)+.12*k);
 if(ty==2.)s*=.72+.57*band;
 if(ty==0.&&rt>.42)s=mix(s,vec3(.50,.37,.26),.23);
 vec3 al=s*tint;
 vec2 pr=P.xy-P.z*sun.xy;
 vec2 nearUV=(pr-vec2(-3,0))/48.+.5;
 vec2 farUV=(pr-vec2(1,49))/146.+.5;
 float nd=max(dot(n,l),.06);
 float val=.81-P.z*.023;
 float sh=1.;
 if(max(abs(nearUV.x-.5),abs(nearUV.y-.5))<.494)sh=shadow(sh1,nearUV,val-.00028/nd);
 else if(max(abs(farUV.x-.5),abs(farUV.y-.5))<.492)sh=shadow(sh2,farUV,val-.00083/nd);
 float dotL=max(0.,dot(nn,l));
 float upf=smoothstep(.04,1.,nn.z);
 float sky=mix(.57,1.,smoothstep(0.,21.,P.z));
 float ground=clamp(1.-exp(-max(.0,P.z)*1.48),.0,1.);
 float ao=mix(.64,1.,max(ground,upf));
 float dWall=min(12.5-abs(P.x),5.85-abs(P.y));
 if(P.y<5.85 && P.z<2. && P.z>-.2)ao*=mix(.48,1.,smoothstep(-.27,1.7,dWall));

 if(P.z<0. && abs(P.x+5.85)<1.07 && abs(P.y)<1.5)ao*=mix(.20,.9,smoothstep(-1.,.05,P.z));
 if(figure && P.z<.06)ao*=mix(.54,1.,smoothstep(.0,.42,length(P.xy-vec2(-7.44,.36))));
 vec3 indirect=mix(vec3(.69,.50,.35),vec3(.51,.605,.765),clamp(.65+nn.z*.53-.25*dot(nn,l),0.,1.))*sky;
 indirect*=.86+max(0.,dot(nn,normalize(vec3(.1,-.28,1))))*.38;
 vec3 sunlight=vec3(1.,.87,.70)*2.28*dotL*sh;
 vec3 result=al*(indirect*ao+sunlight);
 float spec=pow(max(0.,dot(nn,normalize(l+v))),mix(160.,5.,rt));
 result+=vec3(.96,.86,.75)*sh*dotL*spec*.21*(1.-rt);
 result+=vec3(.21,.25,.30)*pow(1.-max(0.,dot(v,nn)),4.)*(1.-rt)*sky;
 float fog=1.-exp(-max(length(P-eye)-32.,0.)*.0012);
 result=mix(result,vec3(.91,.78,.62),fog);
 result=pow(result*(2.03*result+.15)/(result*(2.05*result+.83)+.207),vec3(.485));
 color=vec4(result,1);
}`;
let buffers=[],sun=[.56,-.175,1],closed=false,man=true,cut=false,ready=false,dirty=true;
let program,shadowP,shadows,locs=new Map(),res=1536;
function compile(vert,frag){
 let p=gl.createProgram();
 for(let [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
  let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(p,s);
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 locs.set(p,{});return p
}
const loc=(p,k)=>locs.get(p)[k]||(locs.get(p)[k]=gl.getUniformLocation(p,k));
const vec=(p,k,a)=>gl.uniform3fv(loc(p,k),a),param=(p,k,x)=>gl.uniform1i(loc(p,k),x);
function shadowmap(i){
 const t=gl.createTexture(),f=gl.createFramebuffer();
 gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,res,res);
 for(let [k,u] of [[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,u);
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE)throw Error('Schattenspeicher');
 return f
}
async function loadPicture(name){
  const pic=new Image();
  pic.src="./"+name+".webp";
  await pic.decode();
  if(pic.naturalWidth!==1024||pic.naturalHeight!==1024)throw Error("texture");
  return pic;
}

// The geometry has no external dependencies. mesh.bin contains delta-coded
// byte planes per group, compressed with gzip. Positions are signed int32
// differences in 1/4096 metre increments, followed by packed normals and
// material IDs and then triangle indices. Keep the 11 groups independently
// addressable for the lid, supports and scale figure.
async function geometry(){
  const response=await fetch("./mesh.bin");
  if(!response.ok)throw Error("mesh");
  const file=await response.blob();
  const header=new Uint8Array(await file.slice(0,2).arrayBuffer());
  const gzip=header[0]===31&&header[1]===139;
  const buffer=gzip ? await new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : await file.arrayBuffer();
  const size=data[0].reduce((n,[,vertices,indices])=>n+vertices*16+indices*4,0);
  if(buffer.byteLength!==size)throw Error("mesh size");
  return new Uint8Array(buffer);
}

async function init(){
 if(!gl)throw Error("WebGL 2");
 program=compile(vsh,fsh);shadowP=compile(vsh,fshadow);
 const [bytes,pics]=await Promise.all([
    geometry(),Promise.all(["granite","limestone","rock","sand"].map(loadPicture))
 ]);
 let j=0;
 function unpack(n,w){
  const out=new Uint8Array(n*w);
  for(let b=0;b<w;b++){
    let x=0;
    for(let i=0;i<n;i++){
      x=w===12?bytes[j++]:(x+bytes[j++])&255;
      out[w*i+b]=x;
    }
  }
  if(w!==12)return out;
  const pos=new Float32Array(out.buffer);
  const delta=new Int32Array(out.buffer);
  for(let axis=0;axis<3;axis++){
    let prev=0;
    for(let i=axis;i<3*n;i+=3){
      prev+=delta[i];
      pos[i]=prev/4096;
    }
  }
  return pos;
 }
 function bind(type,a){const b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,a,gl.STATIC_DRAW)}
 for(let [id,count,ct] of data[0]){
  let vao=gl.createVertexArray();gl.bindVertexArray(vao);
  bind(gl.ARRAY_BUFFER,unpack(count,12));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  bind(gl.ARRAY_BUFFER,unpack(count,4));gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,false,0,0);
  bind(gl.ELEMENT_ARRAY_BUFFER,unpack(ct,4));buffers.push({id,ct,vao})
 }
 gl.bindVertexArray(null);gl.useProgram(program);
 gl.uniform4fv(loc(program,'materials[0]'),data[1].flatMap(a=>a.slice(0,4)));gl.uniform1fv(loc(program,'rough[0]'),data[1].map(a=>a[4]));
 gl.activeTexture(gl.TEXTURE0);const tar=gl.TEXTURE_2D_ARRAY;gl.bindTexture(tar,gl.createTexture());gl.texStorage3D(tar,11,gl.RGBA8,1024,1024,4);
 for(let i=0;i<4;i++)gl.texSubImage3D(tar,0,0,0,i,1024,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,pics[i]);
 gl.texParameteri(tar,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(tar);
 param(program,'stone',0);param(program,'sh1',1);param(program,'sh2',2);
 shadows=[shadowmap(1),shadowmap(2)];
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.DITHER);
 ready=true;resize();show(location.hash==="#wanne"?2:0);cancelAnimationFrame(raf);raf=0;render();
 if(gl.getError()!=gl.NO_ERROR)throw Error('Zeichenfehler');
 $('#poster').hidden=true;$('#status').hidden=true;
 for(const a of ['#tools','.bottom','#compass'])$(a).hidden=false;
}
function draw(p){
 vec(p,'sun',sun);param(p,'cut',+cut);
 for(let {id,ct,vao} of buffers){
  if((!man&&id===6)||(closed&&id===10))continue;
  vec(p,'move',closed&&id===9?[0,4.05,-.165]:[0,0,0]);
  gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,ct,gl.UNSIGNED_INT,0)
 }
}
let target,dist,el,az,f,cam,current=0,raf=0;
function render(pick=false){
 if(!ready)return;
 if(dirty){
  dirty=false;gl.useProgram(shadowP);param(shadowP,'pass',1);
  gl.viewport(0,0,res,res);
  for(let i=0;i<2;i++){
   gl.bindFramebuffer(gl.FRAMEBUFFER,shadows[i]);gl.clear(gl.DEPTH_BUFFER_BIT);
   vec(shadowP,'crop',i?[1,49,73]:[-3,0,24]);draw(shadowP)
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
 gl.viewport(0,0,v.width,v.height);
 if(pick)gl.clearColor(0,0,0,0);else if(cut)gl.clearColor(.092,.112,.12,1);else gl.clearColor(.61,.738,.828,1);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
 let u=[cos(az)*cos(el),sin(az)*cos(el),sin(el)],dir=mul(u,-1);
 let right=unit(cross(dir,[0,0,1])),up=cross(right,dir),eye=add(target,mul(u,dist)),aspect=v.width/v.height;
 let focal=f*Math.min(1,1.7/aspect);cam={eye,dir,right,up,fx:focal,fy:focal*aspect};
 vec(program,'eye',eye);vec(program,'dir',dir);vec(program,'right',right);vec(program,'up',up);
 gl.uniform2f(loc(program,'foc'),cam.fx,cam.fy);param(program,'pass',0);param(program,'figure',+man);param(program,'pickmode',pick?1:0);draw(program);
 if(!pick)measureOverlay();
 $('#compass').style.transform='rotate('+(az+PI/2)+'rad)';
}
function update(force=false){
 if(!ready)return;
 if(force)dirty=true;if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})
}
function resize(){
 if(!ready||!innerWidth||!innerHeight)return;
 let ratio=Math.min(2,devicePixelRatio||1,Math.sqrt(2560000/(innerWidth*innerHeight)));
 v.width=Math.round(innerWidth*ratio);v.height=Math.round(innerHeight*ratio);update()
}
function show(i){
 if(measure)setRuler(false);let prev=cut;cut=i==4;
 current=i;let [lab,metric,cap,desc,from,to,lens]=presets[i];target=to.slice();let u=dif(from,to);dist=mag(u);
 el=asin(u[2]/dist);az=atan2(u[1],u[0]);f=lens/18;
 if(innerWidth<innerHeight && [0,2,4,5].includes(i)){f*=.84;if(i===4)f*=1.08}
 $('#num').textContent='0'+(i+1)+'   /   '+metric;$('#caption').textContent=cap;$('#blurb').textContent=desc;
 document.querySelectorAll('nav button').forEach((a,j)=>a.setAttribute('aria-pressed',j===i));
 $('#sunPane').hidden=true;$('#light').setAttribute('aria-pressed',false);
 if(gallery){
   const poster=$('#poster');
   const lid=i===2&&closed;
   poster.alt=cap+(lid?t(" mit Deckel"," with lid"):"");
   poster.classList.toggle("wide",i>=4);
   poster.src="./"+(lid?"lid":stills[i])+".webp";
   $('#num').textContent=t("Bildansicht","Still view")+" · "+metric;
   $('#extras').hidden=i!==2;
   return;
 }
 update(prev!==cut)
}

function zoom(r){dist=clamp(dist*r,.28,240);update()}
function orbit(x,y){az-=x*.006;el=clamp(el+y*.005,cut?-.26:-1.12,1.565);update()}
function pan(x,y){
 if(!cam)return;
 let a=dist*2/(innerWidth*cam.fx);
 target=add(target,add(mul(cam.right,-a*x),mul(cam.up,a*y)));update()
}
function pickPoint(x,y,measureOnly=false){
 let hit=null;
 render(true);let b=new Uint8Array(4);gl.readPixels(Math.floor(x/innerWidth*v.width),Math.floor((1-y/innerHeight)*v.height),1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);
 let r=2**((b[0]+b[1]/255+b[2]/65025)*10/255)-1;
 if(r>.08&&r<211){
  let d=unit(add(cam.dir,add(mul(cam.right,(2*x/innerWidth-1)/cam.fx),mul(cam.up,(1-2*y/innerHeight)/cam.fy))));
  hit=add(cam.eye,mul(d,r));if(!measureOnly){target=hit;dist=r}
 }
 render();return hit;
}
let measure=false,tape=[],startPoint=null,cursor=null;
function setRuler(x){
 measure=x;tape=[];startPoint=null;
 cursor=null;$('#cursor').hidden=true;
 $('#measure').setAttribute('aria-pressed',measure);
 v.style.cursor=measure?'crosshair':'';
 $('#measureGuide').hidden=!measure;
 $('#plaque').hidden=measure;
 measureOverlay();
}
function measureOverlay(){
 const guide=$('#measureGuide'),s=$('#tape');
 s.style.display='none';
 if(!measure)return;
 const prompt=tape.length===0 ? t('Ersten Punkt wählen','Choose first point') : t('Zweiten Punkt wählen','Choose second point');
 const value=tape.length===2 ? t('Modellmaß ≈ ','Model ≈ ')+mag(dif(tape[0],tape[1])).toLocaleString(t('de-DE','en-GB'),{minimumFractionDigits:2,maximumFractionDigits:2})+t(' m · Neu antippen',' m · Tap to restart') : prompt;
 if(guide.textContent!==value)guide.textContent=value;
 if(!tape.length||!cam)return;
 let screen=tape.map(q=>{
  let d=dif(q,cam.eye),r=dot(d,cam.dir);if(r<.035)return null;
  return [.5*innerWidth*(1+cam.fx*dot(d,cam.right)/r),.5*innerHeight*(1-cam.fy*dot(d,cam.up)/r)];
 });
 if(screen.some(a=>!a))return;
 let [[x,y],[p,q]=screen[0]]=screen;
 s.style.display='block';
 s.innerHTML='<line x1="'+x+'" y1="'+y+'" x2="'+p+'" y2="'+q+'" stroke="#110f0b" stroke-width="4"/><line x1="'+x+'" y1="'+y+'" x2="'+p+'" y2="'+q+'" stroke="#ffe0a2" stroke-width="2"/>'+screen.map(([a,b])=>'<circle cx="'+a+'" cy="'+b+'" r="5" stroke="#181714" stroke-width="2" fill="#ffe0a2"/>').join('');
}
function choosePoint(x,y){
  const pt=pickPoint(x,y,true);
  if(!pt){
    $('#measureGuide').textContent=t("Bitte eine Modellfläche treffen","Select a model surface");
    return;
  }
  if(tape.length===2)tape=[];
  tape.push(pt);
  measureOverlay();
}
function moveCursor(dx,dy){
  if(!cursor)cursor=[innerWidth/2,innerHeight/2];
  cursor=[clamp(cursor[0]+dx,1,innerWidth-1),clamp(cursor[1]+dy,1,innerHeight-1)];
  const el=$('#cursor');
  el.hidden=false;
  el.style.left=cursor[0]+'px';
  el.style.top=cursor[1]+'px';
}
function setLight(open){
  $('#sunPane').hidden=!open;
  $('#light').setAttribute('aria-pressed',String(open));
}
for(const [i,p] of presets.entries()){
  const b=document.createElement('button');
  b.textContent=p[0];b.onclick=()=>show(i);
  $('nav').append(b);
}
$('#inf').onclick=()=>$('#about').showModal();
$('#close').onclick=()=>$('#about').close();
$('#fs').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{ $('#fs').hidden=true; }
};
$('#light').onclick=()=>setLight($('#sunPane').hidden);
$('#time').oninput=e=>{sun=[+e.target.value/100,-.175,1.];update(true)};
$('#switch').onclick=e=>{
  if(measure)setRuler(false);
  closed=!closed;
  if(current!==2||gallery)show(2);
  e.currentTarget.textContent=closed?t("Deckel abheben","Lift lid"):t("Deckel schließen","Close lid");
  e.currentTarget.setAttribute('aria-pressed',String(closed));
  update(true);
};
$('#man').onclick=e=>{
  if(measure)setRuler(false);
  man=!man;
  e.currentTarget.setAttribute('aria-pressed',String(man));
  update(true);
};
$('#measure').onclick=e=>{
  setRuler(!measure);
  setLight(false);
  if(measure && e.detail===0){
    v.focus();
    moveCursor(0,0);
  }
};
$('#plus').onclick=()=>zoom(.82);
$('#minus').onclick=()=>zoom(1/.82);
$('#reset').onclick=()=>show(current);

v.onwheel=e=>{
  if(!ready)return;
  e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.001,-.38,.38)));
};
v.oncontextmenu=e=>e.preventDefault();
const points=new Map();
v.onpointerdown=e=>{
  if(!ready)return;
  $('#cursor').hidden=true;
  cursor=null;
  startPoint=points.size===0&&e.button===0?[e.clientX,e.clientY]:null;
  v.setPointerCapture(e.pointerId);
  points.set(e.pointerId,[e.clientX,e.clientY]);
  setLight(false);
};
v.onpointerup=e=>{
  if(ready&&measure&&startPoint)choosePoint(e.clientX,e.clientY);
  points.delete(e.pointerId);
  startPoint=null;
};
v.onlostpointercapture=v.onpointercancel=e=>{
  points.delete(e.pointerId);
  startPoint=null;
};
v.onpointermove=e=>{
  const a=points.get(e.pointerId);
  if(!ready||!a)return;
  const b=[e.clientX,e.clientY],d=dif(b,a);
  if(startPoint&&mag(dif(startPoint,b))>5)startPoint=null;
  if(points.size===1){
    if(e.buttons===2||e.shiftKey||e.buttons===4)pan(...d);
    else orbit(...d);
  }
  if(points.size===2){
    const c=[...points.values()].find(z=>z!==a);
    zoom(mag(dif(a,c))/Math.max(1,mag(dif(b,c))));
    pan(...mul(d,.5));
  }
  points.set(e.pointerId,b);
};
v.ondblclick=e=>{if(ready&&!measure)pickPoint(e.clientX,e.clientY)};
addEventListener('keydown',e=>{
  if($('#about').open || e.ctrlKey || e.metaKey || e.altKey)return;
  if(e.key==='Escape'){
    if(!$('#sunPane').hidden){setLight(false);$('#light').focus()}
    else if(measure){setRuler(false);$('#measure').focus()}
    else if(!document.fullscreenElement && parent!==window && location.origin!=='null'){
      parent.postMessage('vera:zawyet:close',location.origin);
    }
    return;
  }
  if(e.target.tagName==='INPUT')return;
  if((ready||gallery)&&/^[1-6]$/.test(e.key))show(+e.key-1);
  if(!ready)return;
  if(e.key.toLowerCase()==='r')show(current);
  if(e.key==='+')zoom(.84);
  if(e.key==='-')zoom(1.2);
  const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(direction){
    e.preventDefault();
    if(measure){
      v.focus();
      moveCursor(...mul(direction,e.shiftKey?1:10));
    }else if(e.shiftKey)pan(...mul(direction,-12));
    else orbit(...mul(direction,-20));
  }
  if(measure&&e.key==='Enter'&&e.target===v){
    moveCursor(0,0);
    choosePoint(...cursor);
  }
});
addEventListener('resize',()=>{if(cursor)moveCursor(0,0);resize()});
addEventListener('hashchange',()=>{if(ready||gallery)show(location.hash==='#wanne'?2:0)});

function fallback(){
  if(gallery)return;
  const last=ready?current:location.hash==="#wanne"?2:0;
  ready=false;
  gallery=true;
  if(measure)setRuler(false);
  document.body.classList.add("stills");
  for(const a of ['#tools','#compass','#man','#status','#v'])$(a).hidden=true;
  for(const a of ['#poster','.bottom','#still-info'])$(a).hidden=false;
  const poster=$('#poster');
  poster.onload=()=>{$('#status').hidden=true};
  poster.onerror=()=>{
    $('#status').textContent=t("Bild nicht geladen. Wähle eine andere Ansicht.","Image unavailable. Try another view.");
    $('#status').hidden=false;
  };
  show(last);
}
v.addEventListener('webglcontextlost',fallback);
init().catch(fallback);
})();
