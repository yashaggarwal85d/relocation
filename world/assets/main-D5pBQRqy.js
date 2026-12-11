import{B as e,C as t,D as n,F as r,G as i,H as a,I as o,J as s,K as c,L as l,M as u,N as d,P as f,Q as p,R as m,S as h,U as g,W as _,X as v,Z as y,_ as b,a as x,b as S,c as ee,d as te,et as C,f as w,g as T,h as ne,i as re,j as ie,l as ae,m as oe,n as se,o as E,p as D,r as ce,s as le,t as ue,tt as O,u as k,v as de,w as fe,x as pe,y as me,z as he}from"./tracker-BYgwOClq.js";var ge=[[2,96],[0,80],[-7,56],[3,32],[10,6],[3,-20],[-5,-44],[4,-68],[10,-90]],A={x:0,z:78},j={x:11,z:-96,r:21},M=[];{let e=e=>ge[Math.max(0,Math.min(ge.length-1,e))];for(let t=0;t<ge.length-1;t++){let n=e(t-1),r=e(t),i=e(t+1),a=e(t+2);for(let e=0;e<24;e++){let t=e/24,o=t*t,s=o*t,c=(e,n,r,i)=>.5*(2*n+(-e+r)*t+(2*e-5*n+4*r-i)*o+(-e+3*n-3*r+i)*s);M.push([c(n[0],r[0],i[0],a[0]),c(n[1],r[1],i[1],a[1])])}}M.push(ge[ge.length-1])}var _e=M;function ve(e,t){let n=1/0;for(let r=0;r<M.length-1;r++){let[i,a]=M[r],[o,s]=M[r+1],c=o-i,l=s-a,u=Math.max(0,Math.min(1,((e-i)*c+(t-a)*l)/(c*c+l*l))),d=Math.hypot(e-i-c*u,t-a-l*u);d<n&&(n=d)}return n}var ye=(e,t)=>{let n=Math.hypot(e-j.x,t-j.z)+D(e*.11,t*.11)*3.5;return 1-Math.min(1,Math.max(0,(n-j.r*.72)/(j.r*.5)))},be=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function xe(e,t,n){let r=2.8*D(e/74+3.1,t/74-1.7)+1.2*D(e/26,t/26)+.3*D(e/8.3,t/8.3);return r+=5.5*be(70,-110,t),r-=.28*Math.exp(-(n*n)/3.2),r}var N=b,P=new Float32Array(N*N),Se=new Uint8Array(N*N*4);async function Ce(e){for(let t=0;t<N;t++){e&&t%24==0&&await e(t/N);for(let e=0;e<N;e++){let n=-256+e/(N-1)*2*256,r=-256+t/(N-1)*2*256,i=Math.abs(n)<60&&r>-130&&r<110?ve(n,r):99;P[e+t*N]=xe(n,r,i);let a=(e+t*N)*4,o=D(n*.9,r*.9)*.35+D(n*.23,r*.23)*.5;Se[a]=Math.round(255*(1-be(.75,1.9,i+o))),Se[a+1]=Math.round(255*ye(n,r)),Se[a+2]=Math.round(255*Math.min(1,Math.max(0,.5+.6*D(n/17+9,r/17)+.3*D(n/5,r/5+4)))),Se[a+3]=255}}}function F(e,t){let n=Math.min(N-1.001,Math.max(0,(e+256)/512*(N-1))),r=Math.min(N-1.001,Math.max(0,(t+256)/512*(N-1))),i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=P[i+a*N],l=P[i+1+a*N],u=P[i+(a+1)*N],d=P[i+1+(a+1)*N];return(c+(l-c)*o)*(1-s)+(u+(d-u)*o)*s}function we(e){let t=new ie(P,N,N,s,d);t.minFilter=t.magFilter=m,t.needsUpdate=!0;let n=new ie(Se,N,N);n.minFilter=n.magFilter=m,n.needsUpdate=!0,e.tHeight.value=t,e.tLand.value=n;let r=new c(512,512,512,512);r.rotateX(-Math.PI/2);let i=r.attributes.position;for(let e=0;e<i.count;e++)i.setY(e,F(i.getX(e),i.getZ(e))-.04);let a=new y({glslVersion:f,uniforms:e,vertexShader:`
      ${T}
      out vec3 vWorld;
      void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,fragmentShader:`
      ${T}
      in vec3 vWorld;
      layout(location = 0) out vec4 outC;
      void main() {
        vec4 m = texture(tLand, landUv(vWorld.xz));
        // laid in broadly first: warm where the sun falls, plum where it doesn't
        // asked square by ragged square, so that what shows between the dabs is itself in touches
        vec2 sq = floor(vWorld.xz / 0.32 + (texture(tNoise, vWorld.xz / 2.3).rg - 0.5) * 1.8) * 0.32;
        float lit = step(0.5, woodSunAt(vec3(sq.x, vWorld.y + 0.2, sq.y)));
        vec3 c = mix(vec3(0.3, 0.16, 0.16), vec3(0.72, 0.44, 0.14), lit);
        c = mix(c, mix(vec3(0.21, 0.17, 0.2), vec3(0.6, 0.47, 0.33), lit), m.r);
        c *= 0.78 + 0.3 * texture(tNoise, vWorld.xz / 9.0).r;
        outC = vec4(hazed(c, vWorld), 1.0);
      }`}),o=new g(r,a);o.frustumCulled=!1;function l(e=384,t=192){let n=new Float32Array((e+1)*(e+1));for(let r=0;r<=e;r++)for(let i=0;i<=e;i++)n[i+r*(e+1)]=F(-t+r/e*2*t,-t+i/e*2*t);return{heights:n,cells:e,half:t}}return{mesh:o,heightField:l}}var Te=`
const vec3 LIT_L[6] = vec3[6](vec3(0.97, 0.71, 0.2), vec3(0.94, 0.5, 0.13), vec3(0.8, 0.25, 0.11), vec3(0.64, 0.45, 0.28), vec3(0.56, 0.62, 0.2), vec3(0.74, 0.58, 0.42));
const vec3 LIT_M[6] = vec3[6](vec3(0.74, 0.47, 0.15), vec3(0.7, 0.33, 0.11), vec3(0.58, 0.18, 0.11), vec3(0.45, 0.3, 0.21), vec3(0.34, 0.42, 0.15), vec3(0.5, 0.38, 0.3));
const vec3 LIT_S[6] = vec3[6](vec3(0.43, 0.25, 0.2), vec3(0.4, 0.19, 0.18), vec3(0.33, 0.12, 0.17), vec3(0.25, 0.18, 0.22), vec3(0.16, 0.25, 0.2), vec3(0.27, 0.22, 0.27));
// r is this dab's own chance; v drifts slowly over the ground, so leaves of a kind lie together
int litterKind(float r, float v, float moss, float way) {
  if (r < way * 0.62) return 5;
  if (fract(r * 7.31) < moss * 0.1) return 4;
  return v < 0.42 ? 0 : v < 0.7 ? 1 : v < 0.84 ? 2 : 3;
}
vec3 litter(int k, float lit, float r) { return paint3(LIT_L[k], LIT_M[k], LIT_S[k], lit, r); }
`,Ee=`
void makeDab(inout Dab d) {
  vec2 cell; float sub;
  if (!ringCell(0.0, true, cell, sub)) { d.alive = 0.0; return; }
  vec4 r = hash4(cell, sub * 3.0 + 1.0);
  vec4 q = hash4(cell + 31.7, sub + 11.0);
  vec2 xz = (cell + r.xy) * uCell0;
  float lod;
  d.alive = ringGrow(distance(xz, cameraPosition.xz), lod);
  if (d.alive <= 0.0) return;
  vec3 P = vec3(xz.x, heightAt(xz), xz.y);
  vec3 Nn = normalAt(xz);
  vec4 m = texture(tLand, landUv(xz));
  float lit = woodSunAt(P + vec3(0.0, 0.2, 0.0)) * clamp(dot(Nn, uSunDir) * 2.4, 0.0, 1.0);
  float patch_ = texture(tNoise, xz / 13.0).r * 1.9 + texture(tNoise, xz / 3.7).g * 0.5;
  int kind = litterKind(q.x, fract(patch_ + (q.z - 0.5) * 0.3), m.b, m.r);
  vec3 c1 = litter(kind, lit, q.y);
  int other = litterKind(q.z, fract(patch_ + 0.2 + (q.w - 0.5) * 0.5), m.b, m.r * 0.5);
  vec3 c2 = litter(other, lit, q.w);
  // the open ground of the clearing is grass gone to gold
  vec3 gl = paint3(vec3(0.95, 0.8, 0.36), vec3(0.62, 0.52, 0.2), vec3(0.2, 0.2, 0.2), lit, q.y);
  float grassy = step(r.z, m.g * 0.8);
  c1 = mix(c1, gl, grassy);
  // here and there a wet leaf in the shade gives back the sky
  if (lit < 0.2 && q.w > 0.93) c1 = mix(vec3(0.34, 0.36, 0.52), vec3(0.2, 0.17, 0.26), q.z);
  c1 = jitter(c1, r.wzy, 0.5);
  c2 = jitter(c2, q.wzy, 0.5);
  // leaves lie any way round, though those that fell together lie much alike
  float a = (texture(tNoise, xz / 6.3).a * 1.2 + q.y * 0.8) * TAU;
  d.dir = vec3(cos(a), 0.0, sin(a));
  d.pos = P;
  d.size = uCell0 * vec2(1.05 + 0.5 * r.z, 1.7 + 0.9 * r.w) * lod;
  d.c1 = hazed(c1, P);
  d.c2 = hazed(c2, P);
  d.seed = dot(cell, vec2(1.0, 57.0)) + sub * 0.37;
  d.turnabout = 1.0;
  d.lie = 1.0;
  d.nrm = Nn;
  d.height = (0.03 + 0.07 * q.z) * pow(lod, 0.35);
  d.glaze = 1.0;
}
`,De=`
void makeDab(inout Dab d) {
  vec2 cell; float sub;
  if (!ringCell(40.0, false, cell, sub)) { d.alive = 0.0; return; }
  vec4 r = hash4(cell, 40.0);
  vec4 q = hash4(cell + 17.3, 51.0);
  vec4 f = hash4(cell + sub * 7.7 + 3.1, sub * 13.0 + 3.0);
  vec2 foot = (cell + r.xy) * uCell0;
  float lod;
  d.alive = ringGrow(distance(foot, cameraPosition.xz), lod);
  if (d.alive <= 0.0) return;
  vec4 m = texture(tLand, landUv(foot));
  // it grows in drifts, keeps off the way, and fills the clearing
  float drift = smoothstep(0.46, 0.7, texture(tNoise, foot / 37.0).a);
  float chance = max(0.05 + 0.8 * drift, m.g) * (1.0 - m.r);
  if (q.x > chance) { d.alive = 0.0; return; }
  float grass = step(q.z, max(m.g * 1.1, 0.22));           // a tuft of grass rather than a fern
  float kind = fract(q.y * 3.7 + floor(texture(tNoise, foot / 14.0).r * 3.0) * 0.33);
  float big = min(pow(lod, 0.6), 2.2);
  float a = (sub + f.x) / 6.0 * TAU + r.z * TAU;
  vec2 fan = vec2(cos(a), sin(a));
  vec2 xz = foot + fan * mix(0.1, 0.03, grass) * big;
  vec3 P = vec3(xz.x, heightAt(xz), xz.y);
  float gust = gustAt(xz);
  float lit = sunAt(P + vec3(0.0, 0.3, 0.0));
  vec3 c;
  if (grass > 0.5) c = paint3(vec3(1.0, 0.88, 0.46), vec3(0.76, 0.6, 0.24), vec3(0.3, 0.27, 0.2), lit, f.w);
  else if (kind < 0.45) c = paint3(vec3(0.98, 0.58, 0.16), vec3(0.68, 0.36, 0.13), vec3(0.34, 0.18, 0.16), lit, f.w);   // bracken turned rust
  else if (kind < 0.75) c = paint3(vec3(1.0, 0.82, 0.26), vec3(0.72, 0.54, 0.15), vec3(0.34, 0.26, 0.16), lit, f.w);    // fern gone yellow
  else c = paint3(vec3(0.66, 0.74, 0.25), vec3(0.34, 0.45, 0.16), vec3(0.13, 0.23, 0.17), lit, f.w);                     // still green
  c = jitter(c, f.zwx, 0.55);
  float sway = sin(uTime * (1.6 + f.z) + f.w * 40.0) * (0.04 + 0.1 * gust);
  vec2 lean = fan * mix(0.9 + 1.3 * f.y, 0.12 + 0.4 * f.y, grass) + uWind.xy * (0.08 + 0.6 * gust + sway);
  d.dir = normalize(vec3(lean.x, 1.0, lean.y));
  d.pos = P - vec3(0.0, 0.02, 0.0);
  float tall = mix(0.45, 0.85, f.z) * mix(1.0, 1.3, m.g) * mix(0.72, 1.0, grass);
  // a frond is a broad curved stroke that arches over; a blade of grass a thin straight one
  d.size = vec2(mix(0.17, 0.04, grass) * big * (0.8 + 0.5 * f.x), tall);
  d.cell = grass > 0.5 ? floor(f.y * 2.99) : (f.x > 0.5 ? 3.0 : 7.0);
  d.c1 = hazed(c, P);
  d.c2 = hazed(jitter(c * 1.2, f.xzy, 0.8), P);
  d.seed = dot(cell, vec2(1.0, 57.0)) + sub * 0.37 + 0.5;
  d.base = 1.0;
  d.lift = 0.25;
}
`;function Oe(e){let t=ae(e,{head:Te,body:Ee,per:3,n:192,cell0:.14,levels:6,minPx:[5,9],maxPx:[4e3,4e3],cells:[0,8]}),n=ae(e,{head:Te,body:De,per:6,n:96,cell0:.42,levels:4,minPx:[2.5,12],maxPx:[60,420],cells:[0,4]}),i=new r;return i.add(t.group,n.group),{group:i,follow(e,r){t.follow(e,r),n.follow(e,r)}}}var ke=0,I=1,L=2,Ae=3,je=`
const vec3 BARK_L[4] = vec3[4](vec3(0.88, 0.6, 0.33), vec3(1.0, 0.94, 0.74), vec3(0.84, 0.6, 0.34), vec3(0.86, 0.62, 0.4));
const vec3 BARK_M[4] = vec3[4](vec3(0.37, 0.3, 0.31), vec3(0.76, 0.71, 0.68), vec3(0.3, 0.22, 0.2), vec3(0.33, 0.25, 0.25));
const vec3 BARK_S[4] = vec3[4](vec3(0.15, 0.12, 0.19), vec3(0.4, 0.4, 0.53), vec3(0.12, 0.09, 0.14), vec3(0.14, 0.1, 0.16));
vec3 bark(int k, vec3 P, vec3 Nn, float r, float foot) {
  // a trunk is lit as a round thing by a low sun, and from below by the bright leaves on the ground
  float lit = sunAt(P + Nn * 0.35) * clamp(dot(Nn, uSunDir) * 1.2 + 0.25, 0.0, 1.0);
  vec3 c = paint3(BARK_L[k], BARK_M[k], BARK_S[k], lit, r);
  c += vec3(0.1, 0.045, 0.0) * (1.0 - lit) * exp(-foot * 0.45);
  return c;
}
`,Me=`
const vec3 LEAF_L[5] = vec3[5](vec3(1.0, 0.8, 0.2), vec3(1.0, 0.57, 0.12), vec3(0.94, 0.26, 0.09), vec3(0.86, 0.82, 0.24), vec3(1.0, 0.9, 0.36));
const vec3 LEAF_M[5] = vec3[5](vec3(0.76, 0.49, 0.11), vec3(0.72, 0.33, 0.09), vec3(0.61, 0.15, 0.08), vec3(0.52, 0.52, 0.14), vec3(0.82, 0.62, 0.17));
const vec3 LEAF_S[5] = vec3[5](vec3(0.46, 0.25, 0.1), vec3(0.42, 0.17, 0.09), vec3(0.34, 0.09, 0.11), vec3(0.24, 0.29, 0.13), vec3(0.5, 0.33, 0.13));
`;function Ne(e,t,n,r,i,a){let o=e.position.length/3,s=new O,c=new O,l=new O,u=new O,d=new O(1,0,.3).normalize();for(let o=0;o<t.length;o++){s.copy(t[Math.min(o+1,t.length-1)]).sub(t[Math.max(o-1,0)]).normalize(),c.copy(d).addScaledVector(s,-d.dot(s)).normalize(),d=c.clone(),l.crossVectors(s,c);for(let s=0;s<r;s++){let d=s/r*Math.PI*2,f=Math.cos(d),p=Math.sin(d);u.copy(t[o]).addScaledVector(c,f*n[o]).addScaledVector(l,p*n[o]),e.position.push(u.x,u.y,u.z),e.normal.push(c.x*f+l.x*p,c.y*f+l.y*p,c.z*f+l.z*p),e.data.push(i,a,t[o].y-t[0].y)}}for(let n=0;n<t.length-1;n++)for(let t=0;t<r;t++){let i=o+n*r+t,a=o+n*r+(t+1)%r;e.index.push(i,a,i+r,a,a+r,i+r)}}function Pe(){let e=oe(4471),t=[],n=(n,r,i,a,o=1)=>{let s=(i===I?.13+e()*.08:i===L?.75+e()*.3:.26+e()*e()*.42)*o,c=i===I?15+e()*6:i===L?19+e()*4:21+e()*8+s*5,l=i===I?4:i===Ae?e()<.75?2:1:i===L?e()<.5?3:0:[0,0,0,0,0,1,1,1,1,2,3,3][Math.floor(e()*12)];t.push({x:n,z:r,y:F(n,r),type:i,tier:a,r:s,h:c,family:l,seed:e()*1e3,lean:[(e()-.5)*.09,(e()-.5)*.09]})},r=7.2;for(let t=-40;t<=40;t++)for(let i=-40;i<=40;i++){let a=(i+.15+e()*.7)*r,o=(t+.15+e()*.7)*r-8,s=Math.hypot(Math.max(0,Math.abs(a)-10),Math.max(0,Math.abs(o+8)-100));if(s>185||e()>.84||(s<60?ve(a,o):99)<2.7||ye(a,o)>.25)continue;let c=D(a/46+5,o/46-3),l=D(a/31-7,o/31+2);n(a,o,c>.42?I:l>.5?Ae:e()<.04?L:ke,s<40?0:s<92?1:2)}let i={x:j.x+3,z:j.z-2};t.push({...i,y:F(i.x,i.z),type:L,tier:0,r:1.25,h:23,family:0,seed:77,lean:[.03,-.02],hero:!0});for(let[e,t,r]of[[A.x-5.5,A.z-13,1.9],[A.x+6.2,A.z-19,1.6]])n(e,t,ke,0,r);return t}function Fe(t){let i=Pe(),s=oe(99173),c={position:[],normal:[],data:[],index:[]},d=[],p=[],m=[],h=[],b=new O;for(let t of i){let n=t.tier===0,r=t.tier===1,i=t.h*(t.type===I?.95:.8),a=n?9:r?5:3,o=[],l=[];for(let e=0;e<a;e++){let n=e/(a-1),r=n*n*.4+n*.6,s=Math.sin(n*2.4+t.seed)*.25*(t.type===I?1.6:1);o.push(new O(t.x+t.lean[0]*r*i+s*t.lean[1]*8,t.y-.3+r*(i+.3),t.z+t.lean[1]*r*i-s*t.lean[0]*8)),l.push(t.r*(1-.6*r)*(1+.5*Math.exp(-(r*i)/(.35+t.r*.6))))}Ne(c,o,l,n?9:r?7:5,t.type,t.seed);let u=(n,r)=>{let i=0;for(;i<a-2&&o[i+1].y-t.y<n;)i++;let s=e.clamp((n-(o[i].y-t.y))/(o[i+1].y-o[i].y),0,1);return r.lerpVectors(o[i],o[i+1],s),l[i]+(l[i+1]-l[i])*s};n&&ve(t.x,t.z)<60&&h.push({x:t.x,z:t.z,y:t.y,r:t.r*1.15});let f=new O(t.x+t.lean[0]*i,t.y+t.h*(t.hero?.66:.8),t.z+t.lean[1]*i),g=t.hero?11.5:t.type===L?7.5:t.type===I?2.6+s():4+s()*1.8+t.r*2,_=[];if(n){let e=t.hero?9:t.type===I?4:5+Math.floor(s()*3);for(let n=0;n<e;n++){let r=n/e*Math.PI*2+s()*1.2,a=i*(t.hero?.2+n/e*.5:.48+n/e*.45),o=new O,l=u(a,o),f=t.hero?.9+s()*.5:t.type===I?.35:.45+s()*.45,p=g/Math.sin(f)*(.7+s()*.4)*(1-n/e*.35),m=new O(Math.cos(r),0,Math.sin(r)),h=o.clone().addScaledVector(m,p*Math.sin(f)).add(new O(0,p*Math.cos(f),0)),v=o.clone().lerp(h,.45).add(new O(0,-p*.1,0)).addScaledVector(m,p*.12),y=[],x=[];for(let e=0;e<=5;e++){let n=e/5,r=1-n;y.push(new O().addScaledVector(o,r*r).addScaledVector(v,2*r*n).addScaledVector(h,n*n)),x.push(Math.max(.035,l*(t.hero?.62:.5)*(1-.82*n)))}Ne(c,y,x,6,t.type,t.seed+n);for(let e=0;e<(t.hero?12:6);e++){let e=.15+s()*.8,n=Math.min(4,Math.floor(e*5)),r=y[n+1].clone().sub(y[n]).normalize(),i=y[n].clone().lerp(y[n+1],e*5-n),a=s()<.55;a&&(r.add(b.set(s()-.5,s()*.6,s()-.5).multiplyScalar(1.5)).normalize(),i.addScaledVector(r,.8)),d.push(i.x,i.y,i.z,r.x,r.y,r.z,-r.z,.3,r.x,s()*1e3,a?.09:x[n]*2.4,t.type,a?1.7+s()*1.5:1.6)}for(let e of t.hero?[.5,.68,.86,1.02]:[.7,1]){let n=1-e,r=new O().addScaledVector(o,n*n).addScaledVector(v,2*n*e).addScaledVector(h,e*e);r.add(b.set(s()-.5,s()*.9,s()-.5).multiplyScalar(1.6)),_.push([r.x,r.y,r.z,(t.hero?2.3:1.25)+s()*1+t.r*.6])}}for(let e=0;e<(t.hero?8:3);e++)_.push([f.x+(s()-.5)*g*.9,t.y+t.h*(t.hero?.92:.96)+(s()-.5)*3,f.z+(s()-.5)*g*.9,1.5+s()*(t.hero?1.6:.9)])}else{let e=r?7:4;for(let n=0;n<e;n++){let e=s()*Math.PI*2,n=Math.sqrt(s())*g;_.push([f.x+Math.cos(e)*n,f.y+(s()-.45)*t.h*.3,f.z+Math.sin(e)*n,(r?2.3:3.4)+s()*1.2])}}let v=n?t.hero?150:54:r?20:11,y=n?t.hero?.2:.27:.4;for(let[e,n,r,i]of _){m.push(e,n,r,i);let a=b.set(e-f.x,n-f.y,r-f.z).normalize().clone();for(let o=0;o<v;o++){let o=new O(s()-.5,s()-.5,s()-.5).normalize().addScaledVector(a,.5).add(new O(0,.15,0)).normalize(),c=i*(.72+s()*.4),l=e+o.x*c,u=n+o.y*c,d=r+o.z*c,m=o.multiplyScalar(.6).addScaledVector(b.set(l-f.x,u-f.y,d-f.z).normalize(),.55).normalize(),h=s()<.14?Math.floor(s()*4):t.family;p.push(l,u,d,m.x,m.y,m.z,s()*1e3,i*y*(1+s()*.6),h,0)}for(let a=0;a<2;a++)p.push(e+(s()-.5)*i*.5,n-i*.15*a,r+(s()-.5)*i*.5,0,-1,0,s()*1e3,i*1.25,t.family,1)}let x=n?Math.round(110+t.r*150):r?36:0,S=Math.min(i,n?14:18);for(let e=0;e<x;e++){let e=s()**1.3*S,n=s()*Math.PI*2,i=new O,a=u(e,i),o=Math.cos(n),c=Math.sin(n),l=Math.min(.5,a*(t.type===I?1.5:.75))*(r?1.5:1);d.push(i.x+o*a,i.y,i.z+c*a,t.lean[0],1,t.lean[1],o,0,c,s()*1e3,l,t.type,(t.type===I?Math.min(.5,a*2.3):1+s()*1.5)*(r?1.6:1))}}for(let e=0;e<620;e++){let e=(s()-.5)*150,t=-125+s()*235,n=ve(e,t);if(n<2.3||n>62||ye(e,t)>.6)continue;let r=F(e,t),i=1.1+s()*s()*3.4,a=s()<.4?3:s()<.6?0:s()<.5?1:2,o=3+Math.floor(s()*4);for(let n=0;n<o;n++){let n=e+(s()-.5)*i*.9,o=r+i*(.45+s()*.6),c=t+(s()-.5)*i*.9,l=.38+s()*.5;for(let e=0;e<12;e++){let e=new O(s()-.5,s()-.3,s()-.5).normalize();p.push(n+e.x*l,o+e.y*l,c+e.z*l,e.x,e.y,e.z,s()*1e3,.22+s()*.2,s()<.2?Math.floor(s()*4):a,0)}let u=b.set(n-e,o-r,c-t).normalize();d.push(e+u.x*i*.3,r+i*.3,t+u.z*i*.3,u.x,u.y,u.z,u.z,0,-u.x,s()*1e3,.05,Ae,i*.75)}}let x=new n;x.setAttribute(`position`,new u(c.position,3)),x.setAttribute(`normal`,new u(c.normal,3)),x.setAttribute(`aData`,new u(c.data,3)),x.setIndex(c.index);let S=new y({glslVersion:f,uniforms:t,vertexShader:`
      ${T}
      in vec3 aData;
      out vec3 vWorld; out vec3 vN; out vec3 vData;
      void main() { vWorld = position; vN = normal; vData = aData; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,fragmentShader:`
      ${T}
      ${je}
      in vec3 vWorld; in vec3 vN; in vec3 vData;
      layout(location = 0) out vec4 outC;
      void main() {
        vec3 Nn = normalize(vN);
        float grain = texture(tNoise, vec2(atan(Nn.z, Nn.x) * 1.3 + vData.y, vWorld.y * 0.07)).r;
        vec3 c = bark(int(vData.x + 0.5), vWorld, Nn, grain, vData.z) * (0.72 + 0.3 * grain);
        outC = vec4(hazed(c, vWorld), 1.0);
      }`}),ee=new g(x,S);ee.frustumCulled=!1;let C=d.length/13,ne=new Float32Array(C*3),re=new Float32Array(C*3),ie=new Float32Array(C*3),ae=new Float32Array(C*4);for(let e=0;e<C;e++){for(let t=0;t<3;t++)ne[e*3+t]=d[e*13+t],re[e*3+t]=d[e*13+3+t],ie[e*3+t]=d[e*13+6+t];for(let t=0;t<4;t++)ae[e*4+t]=d[e*13+9+t]}let se=w(k(C,{aPos:[ne,3],aDir:[re,3],aNrm:[ie,3],aData:[ae,4]}),te(t,{head:je+`in vec3 aPos; in vec3 aDir; in vec3 aNrm; in vec4 aData;`,body:`
      void makeDab(inout Dab d) {
        vec4 r = hash4(aData.x);
        int k = int(aData.z + 0.5);
        vec3 Nn = normalize(aNrm);
        float foot = aPos.y - heightAt(aPos.xz);
        vec3 c = bark(k, aPos, Nn, r.x, foot);
        d.dir = aDir;
        // a birch is banded across; here and there one of its black scars
        if (k == 1) { d.dir = cross(aDir, Nn); if (r.y < 0.16) c = vec3(0.13, 0.11, 0.15); }
        // moss on the cold side, low down
        if (k != 1 && foot < 2.2 && r.z < 0.3 * (1.0 - foot / 2.2) + 0.1 * max(-dot(Nn, uSunDir), 0.0)) c = mix(c, vec3(0.34, 0.4, 0.14) * (0.5 + 0.9 * sunAt(aPos + Nn * 0.3)), 0.8);
        // lichen, and the cold light of the sky on the shaded side
        if (r.w < 0.1) c = mix(c, vec3(0.56, 0.58, 0.4) * (0.45 + 0.6 * dot(c, vec3(0.6))), 0.7);
        else if (r.w > 0.9 && dot(Nn, uSunDir) < 0.0) c = mix(c, vec3(0.3, 0.33, 0.48), 0.6);
        c = jitter(c, r.yzw, 0.7);
        d.turnabout = 1.0;
        d.pos = aPos;
        d.size = vec2(aData.y, aData.w);
        d.c1 = hazed(c, aPos);
        d.c2 = hazed(jitter(c * 1.2 + vec3(0.02, 0.02, 0.05), r.wxy, 0.6), aPos);
        d.seed = aData.x;
        d.lift = 0.5;
      }`,minPx:[3,10],maxPx:[120,500],cells:[0,4]}),3),E=p.length/10,D=new Float32Array(E*3),ce=new Float32Array(E*3),le=new Float32Array(E*4);for(let e=0;e<E;e++){for(let t=0;t<3;t++)D[e*3+t]=p[e*10+t],ce[e*3+t]=p[e*10+3+t];for(let t=0;t<4;t++)le[e*4+t]=p[e*10+6+t]}let ue=w(k(E,{aPos:[D,3],aNrm:[ce,3],aData:[le,4]}),te(t,{head:Me+`in vec3 aPos; in vec3 aNrm; in vec4 aData;`,body:`
      void makeDab(inout Dab d) {
        vec4 r = hash4(aData.x);
        vec4 q = hash4(aData.x + 271.3);
        vec3 toEye = cameraPosition - aPos;
        float dist = length(toEye);
        // far crowns are fewer, larger touches
        float keep = mix(1.0, 0.3, smoothstep(35.0, 130.0, dist));
        // (they leave and come back by growing, never at a stroke)
        d.alive = aData.w > 0.5 ? 1.0 : smoothstep(0.0, 1.0, (keep - q.w) / 0.12);
        if (d.alive <= 0.0) return;
        float gust = gustAt(aPos.xz);
        vec3 P = aPos;
        float high = clamp((P.y - heightAt(P.xz)) / 20.0, 0.1, 1.0);
        P.xz += uWind.xy * (gust * 0.5 + sin(uTime * (1.1 + r.x) + r.y * 30.0) * (0.05 + 0.16 * gust)) * high;
        P.y += sin(uTime * (1.7 + r.z) + r.w * 30.0) * (0.03 + 0.1 * gust) * high;
        vec3 Nn = aNrm;
        vec3 view = -toEye / dist;
        int k = int(aData.z + 0.5);
        vec3 c;
        if (aData.w > 0.5) {
          c = mix(LEAF_S[k] * 0.6, vec3(0.12, 0.1, 0.17), 0.3);
        } else {
          // a crown is never wholly dark: light comes down through all the leaves above it
          float sun = mix(0.5, 1.0, sunAt(P + Nn * 0.9));
          // a leaf with the sun behind it is a lamp: the light comes through it
          float through = pow(max(dot(view, uSunDir), 0.0), 2.0);
          float x = sun * clamp(0.55 + 0.45 * dot(Nn, uSunDir) + 0.6 * through, 0.0, 1.0);
          x *= mix(0.6, 1.0, smoothstep(-0.7, 0.1, Nn.y));
          c = paint3(LEAF_L[k], LEAF_M[k], LEAF_S[k], x, r.x);
          c = mix(c, vec3(0.2, 0.16, 0.25), (1.0 - smoothstep(0.1, 0.4, x)) * 0.14);
          // turned in a gust, the pale back of the leaf
          if (q.x < gust * 0.3) c = mix(c, vec3(1.0, 0.92, 0.6), 0.4 * sun);
        }
        c = jitter(c, r.yzw, aData.w > 0.5 ? 0.3 : 0.55);
        float turn = (q.y - 0.5) * 2.0 + sin(uTime * 3.0 + r.w * 50.0) * 0.5 * gust;
        vec3 round_ = cross(Nn, view);
        d.dir = dot(round_, round_) > 1e-4 ? normalize(round_) : vec3(0.0, 1.0, 0.0);
        d.spin = turn;
        d.pos = P;
        float s = aData.y / sqrt(aData.w > 0.5 ? 1.0 : keep);
        d.size = vec2(s, s * (aData.w > 0.5 ? 1.2 : 1.5 + 0.5 * q.z));
        d.c1 = hazed(c, P);
        d.c2 = hazed(jitter(c * 1.16, q.zxy, 0.7), P);
        d.seed = aData.x;
        d.lift = aData.w > 0.5 ? -0.2 : 0.5;
        d.turnabout = 1.0;
      }`,minPx:[5,8],maxPx:[64,100],cells:[4,2]}),4),de=new v,fe=new _({side:2});de.add(new g(x,fe));let pe=new l(new o(1,1),fe,m.length/4),me=new a;for(let e=0;e<m.length/4;e++){let t=m[e*4+3]*.36;me.makeScale(t,t*.8,t).setPosition(m[e*4],m[e*4+1],m[e*4+2]),pe.setMatrixAt(e,me)}pe.frustumCulled=!1,de.add(pe);let he=new r;return he.add(ee,se,ue),{group:he,shade:de,colliders:h,trees:i,counts:{trees:i.length,bark:C,leaves:E}}}var Ie=`
vec3 skyColour(vec3 v) {
  float sunward = max(dot(v, uSunDir), 0.0);
  vec3 low = airColour(v);
  vec3 high = mix(vec3(0.56, 0.68, 0.84), vec3(0.8, 0.84, 0.82), sunward * sunward);
  vec3 c = mix(low, high, smoothstep(0.0, 0.75, v.y));
  c = mix(c, vec3(1.0, 0.95, 0.78), pow(sunward, 24.0) * 0.9);
  return c;
}
`;function Le(e){let t=new r,n=new g(new p(900,24,16),new y({glslVersion:f,uniforms:e,side:1,depthTest:!1,depthWrite:!1,vertexShader:`
      ${T}
      out vec3 vDir;
      void main() { vDir = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }`,fragmentShader:`
      ${T}
      ${Ie}
      in vec3 vDir;
      layout(location = 0) out vec4 outC;
      void main() { outC = vec4(skyColour(normalize(vDir)) * 0.97, 1.0); }`}));n.frustumCulled=!1,n.renderOrder=-10,t.add(n);let i=2600,a=oe(515),o=new Float32Array(i*4);for(let e=0;e<i;e++){let t=a()*Math.PI*2,n=-.08+a()**1.4*1.08,r=Math.sqrt(Math.max(0,1-n*n));o.set([Math.cos(t)*r,n,Math.sin(t)*r,a()*1e3],e*4)}let s=w(k(i,{aDir:[o,4]}),te(e,{head:Ie+`in vec4 aDir;`,body:`
      void makeDab(inout Dab d) {
        vec4 r = hash4(aDir.w);
        vec3 v = normalize(aDir.xyz);
        d.pos = cameraPosition + v * 800.0;
        // strokes lie level, tipping a little, and swing round the sun
        vec3 level = normalize(cross(vec3(0.0, 1.0, 0.0), v));
        vec3 ring = normalize(cross(uSunDir, v) + 1e-4);
        d.dir = normalize(mix(level, ring, 0.45) + vec3(0.0, (r.x - 0.5) * 0.5, 0.0));
        d.size = vec2(46.0 + 40.0 * r.y, 150.0 + 130.0 * r.z);
        vec3 c = skyColour(v);
        d.c1 = jitter(c, r.yzw, 0.22);
        d.c2 = jitter(c * 1.05, r.wxy, 0.3);
        d.seed = aDir.w;
        d.lift = 0.0;
      }`,minPx:[10,20],maxPx:[900,1800],cells:[0,8],depthTest:!1,depthWrite:!1}),-9);return t.add(s),{group:t}}function Re(e,t=2400){return{mesh:w(k(t),te(e,{body:`
      const vec3 BOX = vec3(64.0, 26.0, 64.0);
      void makeDab(inout Dab d) {
        float id = float(gl_InstanceID);
        vec4 r = hash4(id * 1.13 + 3.0);
        vec4 q = hash4(id * 2.71 + 19.0);
        float fall = 0.9 + 1.3 * r.w;
        vec3 p = r.xyz * BOX;
        p.y -= uTime * fall;
        p.xz += uWind.xy * uTime * (0.6 + 1.6 * q.x) + vec2(sin(uTime * (0.7 + q.y) + q.z * 20.0), cos(uTime * (0.9 + q.w) + q.x * 20.0)) * 0.6;
        vec3 origin = vec3(cameraPosition.x, uFocus.y + 11.0, cameraPosition.z);
        p = mod(p - origin + BOX * 0.5, BOX) - BOX * 0.5 + origin;
        float ground = heightAt(p.xz);
        float gust = gustAt(p.xz);
        // most hang on until a gust; all vanish into the carpet
        d.alive = smoothstep(q.z * 0.75 - 0.08, q.z * 0.75 + 0.05, gust + 0.2) * smoothstep(ground, ground + 0.5, p.y) * (1.0 - smoothstep(BOX.x * 0.38, BOX.x * 0.5, distance(p.xz, cameraPosition.xz)));
        if (d.alive <= 0.0) return;
        float sun = sunAt(p);
        float turnOver = sin(uTime * (2.0 + 3.0 * q.y) + q.w * 30.0);
        vec3 c = q.x < 0.5 ? vec3(1.0, 0.76, 0.2) : q.x < 0.8 ? vec3(0.98, 0.5, 0.12) : vec3(0.86, 0.22, 0.1);
        c = mix(c * vec3(0.36, 0.3, 0.36), c, sun * (0.72 + 0.28 * turnOver));
        d.pos = p;
        d.dir = normalize(vec3(sin(uTime * 1.3 + q.z * 9.0), turnOver, cos(uTime * 1.7 + q.x * 9.0)));
        d.size = vec2(0.085, 0.13) * (0.7 + 0.7 * r.x) * (0.55 + 0.45 * abs(turnOver));
        d.c1 = hazed(jitter(c, r.zxy, 0.4), p);
        d.c2 = d.c1 * 1.12;
        d.seed = id;
        d.lift = 0.0;
      }`,minPx:[2.5,3.5],maxPx:[24,36],cells:[4,2]}),6)}}function ze(e,t=260){let n=new Float32Array(t*3),r=new Float32Array(t*4),i=new Float32Array(t*3);for(let e=0;e<t;e++)r[e*4]=Math.random()*1e3;let a=k(t,{aPos:[n,3],aData:[r,4]},!0),o=w(a,te(e,{head:`in vec3 aPos; in vec4 aData;`,body:`
      void makeDab(inout Dab d) {
        d.alive = smoothstep(0.0, 0.25, aData.y);
        if (d.alive <= 0.0) return;
        vec4 r = hash4(aData.x);
        float sun = sunAt(aPos + vec3(0.0, 0.1, 0.0));
        float turnOver = sin(uTime * (5.0 + 6.0 * r.y) + r.w * 30.0) * aData.z;
        vec3 c = r.x < 0.5 ? vec3(1.0, 0.76, 0.2) : r.x < 0.8 ? vec3(0.98, 0.5, 0.12) : vec3(0.86, 0.22, 0.1);
        c = mix(c * vec3(0.42, 0.3, 0.34), c, sun * (0.75 + 0.25 * turnOver));
        d.pos = aPos;
        d.dir = normalize(vec3(sin(uTime * 4.0 * aData.z + r.z * 9.0), 0.4 + turnOver, cos(uTime * 3.0 * aData.z + r.x * 9.0)));
        d.size = vec2(0.09, 0.14) * (0.7 + 0.6 * r.z) * (0.6 + 0.4 * abs(turnOver));
        d.c1 = hazed(jitter(c, r.zxy, 0.4), aPos);
        d.c2 = d.c1 * 1.12;
        d.seed = aData.x;
        d.lift = 0.0;
      }`,minPx:[2.5,3.5],maxPx:[30,44],cells:[4,2]}),6),s=0,c=0;return{mesh:o,update(e,o,l,u,d,f){for(c+=d&&u>2.4?e*u*5.5:0;c>=1;){--c;let e=s;s=(s+1)%t;let a=(Math.random()-.5)*2;n[e*3]=o.x-l.x*.25-l.z*a*.28,n[e*3+1]=o.y+.05,n[e*3+2]=o.z-l.z*.25+l.x*a*.28;let d=1+Math.random()*2.4,f=-.4+Math.random()*1.6;i[e*3]=l.x*(u*.45-f)-l.z*a*1.7,i[e*3+1]=d,i[e*3+2]=l.z*(u*.45-f)+l.x*a*1.7,r[e*4+1]=1,r[e*4+2]=1}for(let a=0;a<t;a++){if(r[a*4+1]<=0)continue;let t=a*3,o=Math.exp(-2.2*e);i[t]*=o,i[t+2]*=o,i[t+1]=Math.max(i[t+1]-6.5*e,-1.3),i[t]+=Math.sin(r[a*4]+n[t+1]*9)*e*2,n[t]+=i[t]*e,n[t+1]+=i[t+1]*e,n[t+2]+=i[t+2]*e;let s=f(n[t],n[t+2])+.04;n[t+1]<=s?(n[t+1]=s,i[t]=i[t+2]=0,r[a*4+2]=0,r[a*4+1]-=e*1.6):r[a*4+1]-=e*.35}a.attributes.aPos.needsUpdate=!0,a.attributes.aData.needsUpdate=!0}}}var R=new URLSearchParams(location.search),z=R.has(`capture`),Be=()=>(R.get(`quality`)??window.patch?.quality??`high`)===`low`,Ve=!0,He=!1,Ue=h({...pe.block,onSet(){},onTrigger(){},onVisible(e){Ve=e,He&&gt()}});Ue.progress(.03,`Laying the ground`);var We={},Ge=performance.now(),B=e=>{let t=performance.now();We[e]=Math.round(t-Ge),Ge=t},V=new t({antialias:!1,powerPreference:`high-performance`});V.setPixelRatio(z?1:Math.min(devicePixelRatio,1.5)),V.setSize(innerWidth,innerHeight),V.autoClear=!1,V.outputColorSpace=he,document.getElementById(`view`).appendChild(V.domElement);var H=me();H.tBrush.value=ne(),R.has(`impasto`)&&(H.uImpasto.value=+R.get(`impasto`));var U=new v,W=new i(46,innerWidth/innerHeight,.2,2e3),Ke=()=>{};function qe(){V.setSize(innerWidth,innerHeight),W.aspect=innerWidth/innerHeight,W.updateProjectionMatrix(),Ke()}addEventListener(`resize`,qe),B(`start`);var Je=0,G=(e,t)=>{Je=Math.max(Je,e),Ue.progress(Je,t)},Ye=E(H,e=>G(.05+.55*e,`Fetching the wanderer`)),Xe=()=>new Promise(e=>setTimeout(e,0));await Ce(e=>(G(.03+.07*e,`Laying the ground`),Xe()));var Ze=we(H);B(`land`),G(.1,`Growing the wood`),await Xe();var Qe=Fe(H);B(`forest`);var $e=Oe(H),et=Le(H),tt=Re(H,2400),nt=ee(V,H,Qe.shade);B(`shade`),G(.25,`Fetching the wanderer`),await Xe();var rt=ze(H);U.add(et.group,Ze.mesh,Qe.group,$e.group,tt.mesh,rt.mesh),await S.init();var K=new S.World({x:0,y:-9.81,z:0});{let e=Ze.heightField();K.createCollider(S.ColliderDesc.heightfield(e.cells,e.cells,e.heights,{x:2*e.half,y:1,z:2*e.half}));for(let e of Qe.colliders)K.createCollider(S.ColliderDesc.cylinder(5,e.r).setTranslation(e.x,e.y+4.5,e.z))}B(`physics`);var q=await Ye,{man:J}=q;U.add(J.object,q.cloakMesh,q.dabs);var Y=new x(J),X=new O(A.x,F(A.x,A.z),A.z),Z=new re({RAPIER:S,world:K,man:J,animator:Y,spawn:X,yaw:Math.PI}),Q=new se(W);Q.yaw=Math.PI;var it=new ce(V.domElement,{pads:!z&&!R.has(`nopad`)});K.step(),B(`figure`);var at=le(V,H);Ke=()=>at.resize(),at.uniforms.uCanvas.value=R.has(`canvas`)?+R.get(`canvas`):1;function ot(){let e=Be();at.uniforms.uShafts.value=R.has(`shafts`)?+R.get(`shafts`):+!e,tt.mesh.geometry.instanceCount=e?900:2400}ot(),window.patch?.addEventListener?.(`qualitychange`,ot);var $={x:de.x,z:de.y},st=0;function ct(t,n,r,i){let a=t*$.x+r*$.z,o=-t*$.z+r*$.x,s=e.clamp(.5+.8*D((a-st*4)/40,o/90)+.3*D((a-st*6.5)/11,o/17),0,1),c=.4+3.2*s*s;return i.set($.x*c,.25*Math.sin(st*2.3+t)*s,$.z*c)}function lt(){let e=Z.halfHeight();Z.body.setTranslation({x:X.x,y:X.y+Z.t.radius+e+.05,z:X.z},!0),K.propagateModifiedBodyPositionsToColliders(),Z.vel.set(0,0,0),Z.speed=0,Z.mode=`move`,Z.feet.copy(X),Z.prevFeet.copy(X),Z.visualY=X.y,Z.grounded=!0,Y.lock=null,Y.lockOff=null,Y.enter(Y.locoState({strafe:!1}),.1)}var ut=ue({input:it,follow:Q,ratio:e=>{V.setPixelRatio(e),qe()},respawn:()=>{lt(),Z.yaw=Z.lastYaw=Math.PI,Q.yaw=Math.PI,Q.pivot.set(0,0,0)}}),dt=new C;function ft(t){t=Math.min(t,1/20),st+=t;let n=it.read(t);Z.update(t,n,Q.yaw),(Z.feet.y<F(Z.feet.x,Z.feet.z)-6||ve(Z.feet.x,Z.feet.z)>78)&&lt();let r=Z.visualRoot(t);J.object.position.copy(r),J.object.rotation.set(0,Z.yaw,0),J.object.updateMatrixWorld(!0);let i=Z.vel.clone().applyAxisAngle(new O(0,1,0),-Z.yaw);Y.update(t,{speed:Z.mode===`move`?Z.speed:Math.hypot(i.x,i.z),moveAngle:Z.moveAngle,grounded:Z.grounded}),Y.relaxHands(Z.speed),Y.uprightTrunk(t,Z.speed,Z.grounded&&Z.mode!==`jump`&&Z.mode!==`air`?1:.3);let a=Z.mode===`move`||Z.mode===`idleExtra`?e.clamp(1-(Z.speed-1.5)/2,0,1):0;Y.lookToward(t,W.getWorldDirection(new O),a),Y.armClearance(t),Z.mode===`move`&&!Z.strafe?Y.leanInto(t,Z.turnRate,Z.speed,Z.accelF):Y.leanInto(t,0,0,0);let o=Z.grounded&&Z.mode!==`jump`&&Z.mode!==`air`;Y.placeFeet(t,(e,t,n)=>Z.ground(e,t,n,1.4),r.y,+!!o),J.object.updateMatrixWorld(!0),q.updateCloak(t,ct,F),J.object.visible=q.cloakMesh.visible=q.dabs.visible=!ut.bg,ut.frame(t),rt.update(t,r,{x:Math.sin(Z.yaw),z:Math.cos(Z.yaw)},Z.speed,o,F),Q.update(t,r,n.look,n.zoom,(e,t,n)=>Z.castRay(e,t,n),F),W.updateMatrixWorld(!0),V.getDrawingBufferSize(dt),H.uTime.value=st,H.uPixel.value=2*Math.tan(e.degToRad(W.fov)/2)/dt.y,H.uFocus.value.copy(r),$e.follow(W.position.x,W.position.z),nt.update(U,r),at.render(U,W)}window.lab={THREE:fe,player:Z,follow:Q,camera:W,input:it,animator:Y,figure:q,shared:H,frame:at,renderer:V,timings:We,counts:Qe.counts,heightAt:F,respawn:lt,way:_e,step(e=1/60,t=1){for(let n=0;n<t;n++)ft(e)},setInput(e){it.override=e},teleport(e,t,n,r){let i=F(e,t),a=Z.halfHeight();Z.body.setTranslation({x:e,y:i+Z.t.radius+a+.05,z:t},!0),K.propagateModifiedBodyPositionsToColliders(),Z.feet.set(e,i,t),Z.prevFeet.copy(Z.feet),Z.visualY=i,Z.vel.set(0,0,0),Z.speed=0,Z.mode=`move`,Z.grounded=!0,Z.yaw=Z.lastYaw=Math.atan2(n-e,r-t),Q.yaw=Z.yaw,Q.pivot.set(0,0,0),Y.lock=null,Y.lockOff=null,Y.enter(Y.locoState({strafe:!1}),.05),ft(1/60)},view(e,t){Q.free=e?{position:new O(...e),target:new O(...t)}:null}},G(.68,`Mixing paint`);function pt(){let e=V.getContext(),t=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);return e.flush(),new Promise(n=>{let r=()=>{if(e.clientWaitSync(t,0,0)===e.TIMEOUT_EXPIRED)return void setTimeout(r,4);e.deleteSync(t),n()};r()})}z||(V.debug.checkShaderErrors=!1,await V.compileAsync(U,W),B(`shaders`),G(.86,`Mixing paint`));for(let e=0;e<(z?1:5)&&(ft(1/60),!z);e++)await pt(),G(.88+.025*e,`First strokes`),await Xe();B(`first frame`);var mt=!1,ht=0;function gt(){let e=Ve&&!z;e!==mt&&(mt=e,ht=performance.now(),V.setAnimationLoop(e?()=>{let e=performance.now();ut.skip(e-ht)||(ft((e-ht)/1e3),ht=e)}:null))}if(!z){let e=document.getElementById(`hint`);addEventListener(`keydown`,t=>{t.code===`KeyH`&&e.classList.toggle(`off`)}),setTimeout(()=>e.classList.add(`faded`),9e3)}qe(),He=!0,gt(),document.getElementById(`loading`)?.remove(),(R.has(`clean`)||z)&&document.getElementById(`hint`)?.remove(),Ue.ready(),window.lab.ready=!0,ut.ready(),window.__block={ready:!0,block:Ue,timings:We,set(){}};