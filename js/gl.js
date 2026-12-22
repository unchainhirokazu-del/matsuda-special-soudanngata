/* WebGL: トップの水面のゆらぎ(water)と、管の中(pipe)。使えない環境では写真・背景色のまま */
{
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const noise=`precision highp float;uniform vec2 R;uniform float T;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,w),b=mod(i.x+1.,w);return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),f.x),mix(h(vec2(a,i.y+1.)),h(vec2(b,i.y+1.)),f.x),f.y);}
float fbm(vec2 p,float w){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p,w);p*=2.;w*=2.;a*=.5;}return s;}`;
const WATER=noise+`uniform sampler2D I;uniform vec2 S;uniform vec3 M[6];uniform vec2 O;
vec3 pic(vec2 q){float H=.34,ia=S.x/S.y,as=R.x/(R.y*(1.-H)),C=.13;float hh=1.-C,uw=as*hh/ia,vy=hh;if(uw>1.){vy=hh/uw;uw=1.;}
return texture2D(I,vec2((1.-uw)*O.x+q.x*uw,C+q.y*vy)).rgb;}
void main(){vec2 p=gl_FragCoord.xy/R;float H=.34,as=R.x/R.y;vec3 c;
if(p.y>=H)c=pic(vec2(p.x,(p.y-H)/(1.-H)));
else{float k=(H-p.y)/H,z=1./(1.04-k*.0+.0-(.98-k*.9)*.9);vec2 q=vec2((p.x-.5)*as*z*1.4,z*3.);vec2 d=vec2(0.);
float a=fbm(q*vec2(1.6,2.4)+vec2(T*.16,T*.42),999.),b=fbm(q*vec2(2.,3.1)+vec2(9.-T*.13,T*.34),999.);d+=(vec2(a,b)-.48)*vec2(.05,.13)*(.12+k);
for(int i=0;i<6;i++){vec2 m=vec2((p.x-M[i].x)*as,(p.y-M[i].y)*3.);float l=length(m),t=M[i].z;float w=sin((l-t*.34)*42.)*exp(-pow((l-t*.34)*7.,2.))*exp(-t*1.1);d+=normalize(m+1e-4)*w*.035*(.3+k);}
vec2 r=vec2(p.x+d.x,(H-p.y)/(1.-H)+d.y);r=clamp(r,0.,1.);c=pic(r)*mix(.74,.42,k);c=mix(c,vec3(.02,.13,.16),.18+.22*k);
c+=vec3(.55,.75,.78)*smoothstep(.02,.07,length(d))*.10;c*=.55+.45*smoothstep(0.,.012,H-p.y);}
gl_FragColor=vec4(c,1.);}`;
const PIPE=noise+`uniform float W;
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;p.y-=.06;p+=vec2(sin(T*.13)*.03,cos(T*.17)*.02);
float r=length(p),an=atan(p.y,p.x)/6.28318+.5;float dirt=1.-W;
float z=.34/max(r,.001)+T*.22;vec2 g=vec2(an*8.,z*1.1);
float k=fbm(g,8.),sl=smoothstep(.25,.85,k)*dirt;
float rr=r+sl*.34*(.4+r)*step(0.,1.);float hole=.1+.1*dirt+(k-.5)*.22*dirt;
float dep=.34/max(r,.02);float fog=exp(-dep*.42);
float e=.012;float kx=fbm(g+vec2(e*8.,0.),8.)-k,ky=fbm(g+vec2(0.,e*8.),8.)-k;
float li=.55+(-kx*2.4+ky*2.2)*mix(.35,3.2,dirt);li=max(li,.16);li*=.72+.28*sin(an*6.283+1.2);
vec3 wall=mix(vec3(.60,.67,.68),vec3(.78,.83,.83),smoothstep(-.5,.5,p.y));
float jn=smoothstep(.035,.0,abs(fract(z*.32)-.5)-.008);wall*=1.-jn*.55;wall*=.94+.1*n(vec2(an*160.,z*2.),160.);
vec3 fat=mix(vec3(.17,.10,.05),vec3(.66,.49,.27),smoothstep(.22,.78,k));fat=mix(fat,vec3(.86,.75,.55),smoothstep(.62,.86,k)*.7);
float cov=smoothstep(.5-dirt*.52,.62-dirt*.52,k)*smoothstep(0.,.12,dirt);
vec3 c=mix(wall,fat,cov)*li;c+=pow(max(0.,li-.62),2.)*cov*.9;
float ws=-.62*r-.02*sin(z*9.+T*3.)*r;float wt=smoothstep(0.,.012,ws-p.y);
vec3 wc=mix(vec3(.10,.09,.05),vec3(.07,.27,.32),W)+.28*W*pow(n(vec2(p.x/r*5.+T*.3,z*7.),999.),4.)+.08*n(vec2(p.x*9.,z*5.),999.);c=mix(c,wc,wt*.86);
c*=fog*1.55;c+=vec3(.75,.86,.88)*exp(-r*r*26.)*.06*W;c*=smoothstep(hole*.35,hole*1.25,r+.02);
c*=1.-smoothstep(.7,1.5,r)*.5;c=c/(c+.55)*1.35;gl_FragColor=vec4(pow(c,vec3(.92)),1.);}`;
const make=(cv,fs,scale)=>{const gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
  const u=n=>gl.getUniformLocation(pr,n),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let run=false,t0=performance.now(),each=()=>{};
  const frame=()=>{const d=Math.min(devicePixelRatio||1,1.5)*scale,w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(!w)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
    const t=still?0:(performance.now()-t0)/1000;gl.uniform2f(u('R'),w,h);gl.uniform1f(u('T'),t);each(t);gl.drawArrays(gl.TRIANGLES,0,3)};
  const loop=()=>{if(!run)return;frame();if(!still)requestAnimationFrame(loop)};
  const io=new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v&&!run){run=true;loop()}else if(!v)run=false});
  return{gl,u,frame,still,begin(f){each=f;io.observe(cv)},now:()=>(performance.now()-t0)/1000}};
const $=i=>document.getElementById(i);
/* 写真を先に出し、読み込みが済んでから水面の素材を取りに行く */
self.startWater=()=>{try{const c=$('water'),G=make(c,WATER,.8);if(G){const im=new Image();im.onload=()=>{const{gl,u}=G;gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const dr=Array.from({length:6},()=>[0,0,-99]);let n=0,last=0,auto=1;const add=(x,y)=>{dr[n++%6]=[x,y,G.now()]};
  c.parentNode.addEventListener('pointermove',e=>{const t=G.now();if(t-last<.35)return;last=t;const b=c.getBoundingClientRect();add((e.clientX-b.left)/b.width,1-(e.clientY-b.top)/b.height)});
  const op=getComputedStyle(c.parentNode.querySelector('img')).objectPosition.split(' ').map(v=>parseFloat(v)/100);
  G.begin(t=>{if(!G.still&&t>auto){auto=t+2.6;add(.2+Math.random()*.6,.05+Math.random()*.22)}gl.uniform2f(u('S'),im.width,im.height);gl.uniform2f(u('O'),op[0],op[1]);gl.uniform3fv(u('M'),dr.flatMap(d=>[d[0],d[1],Math.min(99,t-d[2])]))});c.classList.add('on')};im.src=self.HERO_TEXTURE}}catch(e){console.warn(e)}};
if(!navigator.connection?.saveData)addEventListener('load',()=>{const s=document.createElement('script');s.src='js/hero-texture.js';document.body.append(s)});
try{const G=make($('pipe'),PIPE,.75);if(G){let w=.22;const r=$('wash');G.begin(()=>{const g=r.value/100;w=G.still?g:w+(g-w)*.09;G.gl.uniform1f(G.u('W'),w)});r.addEventListener('input',()=>G.still&&G.frame())}}catch(e){console.warn(e)}
}
