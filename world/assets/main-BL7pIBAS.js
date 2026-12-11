import{$ as e,A as t,B as n,C as r,D as i,E as a,F as o,G as s,H as c,J as l,K as u,M as d,N as f,O as p,P as m,Q as h,R as g,S as _,T as v,U as y,V as b,W as x,X as S,Y as C,Z as ee,_ as w,a as T,b as E,c as D,d as O,et as k,f as A,g as te,h as ne,i as j,j as M,k as re,l as ie,m as ae,n as oe,nt as se,o as ce,p as N,q as le,r as ue,s as de,t as fe,tt as P,u as F,v as pe,w as me,x as he,y as ge,z as _e}from"./tracker-BYgwOClq.js";var I=`
uniform vec3 uGlow; // x: how strongly the aurora burns just now (about 0.6..1.3)
uniform vec4 uWarm[3]; // the cabin's lit openings: where each is, and how strong (+ it looks south, - north)
uniform vec4 uRoom; // the cabin's floor: its middle (x, z) and half its width and depth

// Indoors: no snow lies there and none blows through.
bool inRoom(vec2 xz) { return abs(xz.x - uRoom.x) < uRoom.z && abs(xz.y - uRoom.y) < uRoom.w; }
// The light of the cabin's windows and door on what is outside them: a wedge that widens away from each opening.
float warmAt(vec3 P, vec3 Nn) {
  float sum = 0.0;
  for (int i = 0; i < 3; i++) {
    vec3 to = uWarm[i].xyz - P;
    float front = sign(uWarm[i].w) * (P.z - uWarm[i].z);
    float d2 = dot(to, to);
    float wedge = smoothstep(0.0, 0.8, front) * smoothstep(0.35, 1.3, front / (abs(to.x) + 0.4));
    sum += abs(uWarm[i].w) * wedge * clamp(dot(Nn, to) * inversesqrt(d2 + 1e-4) * 0.6 + 0.5, 0.0, 1.0) / (1.0 + d2 * 0.3);
  }
  return sum;
}

// How lit a spot is by the moon, for paint3: flat snow is in the light, ground turned from the moon in half-tone,
// and whatever the horns' shadow covers in shade.
float moonOn(vec3 P, vec3 Nn) {
  return woodSunAt(P + Nn * 0.6 + vec3(0.0, 0.3, 0.0)) * clamp(dot(Nn, uSunDir) * 1.4 + 0.06, 0.0, 1.0);
}
// The aurora's light comes down in slow patches that wander over the land; only what faces the sky takes it.
float auroraOn(vec2 xz, vec3 Nn) {
  float patch_ = texture(tNoise, xz / 900.0 + vec2(uTime * 0.009, -uTime * 0.0055)).r;
  return clamp(uGlow.x * smoothstep(0.2, 0.75, patch_) * max(Nn.y, 0.0), 0.0, 0.85);
}
// Snow: a blue white under the moon, mint where the aurora is on it. kind drifts slowly over the ground:
// packed snow, wind crust (greyer), and now and then blue ice.
vec3 snowPaint(float x, float r, float a, float kind) {
  vec3 L = mix(vec3(0.42, 0.6, 0.74), vec3(0.3, 0.68, 0.64), a);
  vec3 M = mix(vec3(0.16, 0.29, 0.46), vec3(0.1, 0.36, 0.42), a);
  vec3 S = mix(vec3(0.05, 0.1, 0.25), vec3(0.035, 0.13, 0.23), a);
  float crust = smoothstep(0.52, 0.66, kind), ice = smoothstep(0.8, 0.9, kind);
  L = mix(L, L * vec3(0.84, 0.9, 0.9), crust); M = mix(M, M * vec3(0.9, 0.96, 0.92), crust);
  L = mix(L, vec3(0.26, 0.58, 0.72), ice); M = mix(M, vec3(0.07, 0.28, 0.44), ice);
  return paint3(L, M, S, x, r);
}
// Rock: nearly black, blue in the shade, a grey green where the moon finds it; kind moves it between a cold
// slate and a warmer, browner stone.
vec3 rockPaint(float x, float r, float kind) {
  vec3 L = mix(vec3(0.12, 0.2, 0.28), vec3(0.16, 0.17, 0.27), smoothstep(0.45, 0.7, kind));
  vec3 M = mix(vec3(0.04, 0.07, 0.12), vec3(0.06, 0.06, 0.115), smoothstep(0.45, 0.7, kind));
  vec3 S = vec3(0.012, 0.024, 0.055);
  return paint3(L, M, S, x, r);
}

// Paint in the lantern's light is a warm colour of its own, not the night's colour with orange added (that only
// greys it): the nearer the lamp, the more wholly a thing is its own colour in that light.
vec3 lampOn(vec3 c, vec3 own, vec3 P, vec3 Nn) {
  float k = clamp((lampAt(P, Nn) + warmAt(P, Nn)) * 1.55, 0.0, 1.0);
  float whole = pow(k, 1.1);
  vec3 warm = own * vec3(1.0, 0.72, 0.38);
  // (the second part keeps the edge of the pool a warm light on the snow, where a plain mix of blue shade and
  // orange would go to mud)
  return mix(c, warm, whole) + warm * 0.4 * k * (1.0 - whole);
}

// The sky with nothing in it: deep above, a green teal low down where the aurora's light hangs in the air, and a
// pale ring round the moon.
vec3 nightSky(vec3 v) {
  if (v.y < 0.0) return airColour(v);
  float up = pow(clamp(v.y, 0.0, 1.0), 0.5);
  vec3 c = mix(vec3(0.04, 0.15, 0.2), vec3(0.01, 0.036, 0.09), up);
  float north = max(-v.z, 0.0) / max(length(v.xz), 1e-4);
  c += vec3(0.015, 0.11, 0.08) * north * north * exp(-pow((v.y - 0.24) / 0.3, 2.0)) * uGlow.x;
  float moon = max(dot(v, uSunDir), 0.0);
  c += vec3(0.1, 0.14, 0.18) * pow(moon, 30.0) + vec3(0.25, 0.3, 0.32) * pow(moon, 600.0);
  return mix(airColour(v), c, smoothstep(0.0, 0.06, v.y));
}
// Where the aurora is, roughly, for things that only catch its glow (water).
vec3 auroraSoft(vec3 v) {
  float az = atan(v.x, -v.z);
  float band = exp(-pow((v.y - 0.3 - 0.05 * sin(az * 3.0 + uTime * 0.02)) / 0.13, 2.0));
  float low = 0.55 * exp(-pow((v.y - 0.17) / 0.06, 2.0));
  return vec3(0.08, 0.6, 0.38) * (band + low) * smoothstep(1.7, 0.4, abs(az)) * uGlow.x;
}
`,ve=new P(-.78,.44,.3).normalize(),L=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},ye=(e,t,n)=>{let r=Math.max(0,Math.min(1,.5+.5*(t-e)/n));return t+(e-t)*r-n*r*(1-r)},R=e=>30*Math.sin(e/140)+12*Math.sin(e/47+1),be=e=>222+28*Math.exp(-(((e-150)/80)**2)),xe={x:R(300),z:300};R(150);var z={x:R(-64)-.5,y:226.6,z:-64},Se=[{x:R(-175)+4,z:-175,top:378,fall:1.52,sx:.94,sz:-.34,sheer:3,turn:.2},{x:R(-175)-96,z:-226,top:318,fall:1.5,sx:-.9,sz:-.44,sheer:1.8,turn:1.9}];Se[0];function Ce(e,t,n){let r=e-n.x,i=t-n.z,a=r*n.sx+i*n.sz;a>0&&(r+=n.sx*a*(n.sheer-1),i+=n.sz*a*(n.sheer-1));let o=Math.hypot(r,i),s=o*(1+.5*(1-Math.abs(Math.cos(1.5*(Math.atan2(i,r)-n.turn))))*L(0,30,o)+.26*N(e/52+n.x,t/52)+.09*N(e/19,t/19+n.z));return n.top-n.fall*100*(s/100)**.76}function we(e,t,n){let r=e-R(t),i=Math.abs(r),a=r<0?.95:.72,o=15+16*Math.exp(-(((t-150)/60)**2)),s=be(t)-a*(Math.sqrt(r*r+o*o)-o);s+=16*N(e/190+2.3,t/190-1.1)*L(15,120,i),s+=5*N(e/55,t/55+7)*L(8,60,i);let c=1-Math.abs(N(t/44+.5*N(e/90,t/90),e/420+3));s-=15*c*c*c*L(30,150,i),s+=.9*N(e/17+3,t/17)*L(3,25,i)+.3*N(e/9,t/9+2);let l=-ye(-Ce(e,t,Se[0]),-Ce(e,t,Se[1]),10),u=L(-6,30,l-s),d=Math.max(0,N(e/27+11,t/27-4)-.4);s+=24*d**1.15*L(8,26,i)*(1-u),s=-ye(-s,-l,14);let f=Math.max(u,.4*L(60,150,i),L(.05,.3,d)*(1-u)),p=s+.42*e+.2*t+9*N(e/90,t/90),m=L(-.25,.3,N(e/33+5,t/33-2));s+=f*(1.6*m*Math.sin(p*.571)+2.6*u*Math.sin(p*.17+1.3));let h=512-(e*e*e*e+t*t*t*t)**.25;s=ye(s,1.25*(h-18),22);let g=Math.hypot(e-z.x,t-z.z);return g<27&&(s+=(z.y-s)*L(27,9,g)),n[0]=s,n[1]=u,s}var B=w,V=new Float32Array(B*B),Te=new Uint8Array(B*B*4),Ee=e=>-512+e/(B-1)*2*512;async function De(e){let t=[0,0];for(let n=0;n<B;n++){e&&n%24==0&&await e(.8*n/B);let r=Ee(n);for(let e=0;e<B;e++)V[e+n*B]=we(Ee(e),r,t),Te[(e+n*B)*4+1]=Math.round(255*t[1])}for(let t=0;t<B;t++){e&&t%64==0&&await e(.8+.2*t/B);for(let e=0;e<B;e++){let n=Math.max(0,e-1),r=Math.min(B-1,e+1),i=Math.max(0,t-1),a=Math.min(B-1,t+1),o=(V[r+t*B]-V[n+t*B])/(r-n),s=(V[e+a*B]-V[e+i*B])/(a-i),c=1/Math.sqrt(1+o*o+s*s),l=(e+t*B)*4,u=Ee(e),d=Ee(t),f=.64+.05*(Te[l+1]/255);Te[l]=Math.round(255*L(f+.05,f-.05,c+.07*N(u/9,d/9)+.14*Math.max(0,N(u/41+8,d/41)))),Te[l+2]=Math.round(255*c),Te[l+3]=255}}}function H(e,t){let n=Math.min(B-1.001,Math.max(0,(e+512)/1024*(B-1))),r=Math.min(B-1.001,Math.max(0,(t+512)/1024*(B-1))),i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=V[i+a*B],l=V[i+1+a*B],u=V[i+(a+1)*B],d=V[i+1+(a+1)*B];return(c+(l-c)*o)*(1-s)+(u+(d-u)*o)*s}function Oe(e,t){let n=(Math.min(B-1,Math.max(0,Math.round((e+512)/1024*(B-1))))+Math.min(B-1,Math.max(0,Math.round((t+512)/1024*(B-1))))*B)*4;return[Te[n]/255,Te[n+1]/255]}function ke(e,t,n=new P){let r=1.2;return n.set(H(e-r,t)-H(e+r,t),2*r,H(e,t-r)-H(e,t+r)).normalize()}function Ae(e){let t=new M(V,B,B,l,f);t.minFilter=t.magFilter=g,t.needsUpdate=!0;let n=new M(Te,B,B);n.minFilter=n.magFilter=g,n.needsUpdate=!0,e.tHeight.value=t,e.tLand.value=n,e.uExtent.value=512;let r=new u(1024,1024,512,512);r.rotateX(-Math.PI/2);let i=r.attributes.position;for(let e=0;e<i.count;e++)i.setY(e,H(i.getX(e),i.getZ(e))-.06);let a=new ee({glslVersion:m,uniforms:e,vertexShader:`
      ${te}
      out vec3 vWorld;
      void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,fragmentShader:`
      ${te}
      ${I}
      in vec3 vWorld;
      layout(location = 0) out vec4 outC;
      void main() {
        if (vWorld.y < -3.0) discard;
        vec4 m = texture(tLand, landUv(vWorld.xz));
        vec3 Nn = normalAt(vWorld.xz);
        // near the eye it is asked square by ragged square, so that it is in touches; far off, point by point
        float near = 1.0 - smoothstep(25.0, 110.0, distance(vWorld, cameraPosition));
        vec4 n = texture(tNoise, vWorld.xz / 3.1);
        vec2 sq = mix(vWorld.xz, floor(vWorld.xz / 0.7 + (n.rg - 0.5) * 1.8) * 0.7, near);
        vec3 P = vec3(sq.x, vWorld.y, sq.y);
        float x = moonOn(P, Nn);
        float wide = texture(tNoise, vWorld.xz / 37.0).b;
        vec3 snow = snowPaint(x, wide, auroraOn(vWorld.xz, Nn), wide) * 0.9;
        vec3 rock = rockPaint(x, n.b, wide) * 0.85;
        vec3 c = mix(snow, rock, step(0.5, m.r + (n.a - 0.5) * 0.3));
        c = lampOn(c, mix(vec3(0.8), vec3(0.4), m.r), vWorld, Nn);
        outC = vec4(hazed(c, vWorld), 1.0);
      }`}),o=new y(r,a);o.frustumCulled=!1;let s=new y(r,new x({side:2}));s.frustumCulled=!1;let c=new S;c.add(s);function d(e=512,t=512){let n=new Float32Array((e+1)*(e+1));for(let r=0;r<=e;r++)for(let i=0;i<=e;i++)n[i+r*(e+1)]=H(-t+r/e*2*t,-t+i/e*2*t);return{heights:n,cells:e,half:t}}return{mesh:o,shade:c,heightField:d}}var je=`
void makeDab(inout Dab d) {
  vec2 cell; float sub;
  if (!ringCell(0.0, true, cell, sub)) { d.alive = 0.0; return; }
  vec4 r = hash4(cell, sub * 3.0 + 1.0);
  vec4 q = hash4(cell + 31.7, sub + 11.0);
  vec2 xz = (cell + r.xy) * uCell0;
  float lod;
  float dist = distance(xz, cameraPosition.xz);
  d.alive = ringGrow(dist, lod);
  if (d.alive <= 0.0) return;
  float h = heightAt(xz);
  if (h < 0.5 || max(abs(xz.x), abs(xz.y)) > uExtent || inRoom(xz)) { d.alive = 0.0; return; }
  vec3 P = vec3(xz.x, h, xz.y);
  vec3 Nn = normalAt(xz);
  vec4 m = texture(tLand, landUv(xz));
  float x = moonOn(P, Nn);
  vec3 contour = normalize(cross(Nn, vec3(0.0, 1.0, 0.0)) + vec3(1e-4, 0.0, 0.0));
  vec3 c1, c2, own;
  if (m.r + (q.x - 0.5) * 0.35 > 0.5) {
    // rock underfoot; further off the scattered strokes have it
    d.alive *= 1.0 - smoothstep(70.0, 130.0, dist);
    float kind = texture(tNoise, xz / 41.0).g;
    c1 = rockPaint(x, q.y, kind);
    c2 = rockPaint(x + 0.1, q.w, kind + 0.2) * 1.3;
    d.dir = normalize(mix(cross(contour, Nn), contour, step(0.7, r.z)) + (q.xyz - 0.5) * 0.5);
    d.size = uCell0 * vec2(1.0 + 0.6 * r.z, 1.9 + 1.2 * r.w) * lod;
    own = vec3(0.45, 0.42, 0.42);
  } else {
    float a = auroraOn(xz, Nn);
    float kind = texture(tNoise, xz / 23.0).r + (q.z - 0.5) * 0.25;
    c1 = snowPaint(x, q.y, a, kind);
    c2 = snowPaint(x + 0.14, q.w, a, kind + 0.12);
    // here and there the crust throws the moon straight back
    if (q.w > 0.955 && x > 0.6) c2 = vec3(0.72, 0.9, 0.9);
    // the wind has cut the snow into long low waves; where the ground turns, the strokes follow its form
    float wa = (texture(tNoise, xz / 31.0).a - 0.5) * 1.7 + (q.y - 0.5) * 0.5;
    vec3 along = vec3(uWind.x * cos(wa) - uWind.y * sin(wa), 0.0, uWind.x * sin(wa) + uWind.y * cos(wa));
    d.dir = normalize(mix(along, contour, smoothstep(0.97, 0.8, Nn.y)));
    d.size = uCell0 * vec2(0.9 + 0.5 * r.z, 2.4 + 1.6 * r.w) * lod;
    own = vec3(0.95);
  }
  d.pos = P;
  d.c1 = hazed(lampOn(jitter(c1, r.wzy, 0.3), own, P, Nn), P);
  d.c2 = hazed(lampOn(jitter(c2, q.wzy, 0.3), own * 1.12, P, Nn), P);
  d.seed = dot(cell, vec2(1.0, 57.0)) + sub * 0.37;
  d.turnabout = 1.0;
  d.lie = 1.0;
  d.nrm = Nn;
  d.height = (0.03 + 0.07 * q.z) * pow(lod, 0.35);
  d.glaze = 1.0;
}
`,Me=`
void makeDab(inout Dab d) {
  vec4 r = hash4(aData.x);
  vec4 q = hash4(aData.x * 1.7 + 41.0);
  vec3 P = aPos, Nn = normalize(aNrm);
  float dist = distance(P, cameraPosition);
  float x = moonOn(P, Nn);
  vec3 contour = normalize(cross(Nn, vec3(0.0, 1.0, 0.0)) + vec3(1e-4, 0.0, 0.0));
  vec3 down = cross(contour, Nn);
  vec3 c, own;
  if (aData.y > 0.5) {
    // close to, the strokes lying on the rock have it
    d.alive = smoothstep(10.0, 34.0, dist);
    if (d.alive <= 0.0) return;
    float kind = texture(tNoise, P.xz / 41.0).g + (q.x - 0.5) * 0.2;
    c = rockPaint(x, q.y, kind);
    // most strokes run down the rock; some lie along its beds, and those on a ledge are the snow caught there
    bool bed = r.z > 0.8 && aData.z < 0.97;
    d.dir = normalize((bed ? contour : down) + (q.xyz - 0.5) * 0.45);
    if (bed && Nn.y > 0.42 && q.w > 0.35) c = snowPaint(x + 0.1, q.y, 0.5 * auroraOn(P.xz, Nn), 0.3);
    // the sky's green finds the upper edges of things
    c += vec3(0.0, 0.05, 0.035) * max(Nn.y, 0.0) * uGlow.x;
    d.size = vec2(1.3, 3.8) * (0.65 + 0.9 * r.y) * aData.w;
    own = vec3(0.45, 0.42, 0.42);
  } else {
    d.alive = smoothstep(120.0, 240.0, dist);
    if (d.alive <= 0.0) return;
    float kind = texture(tNoise, P.xz / 23.0).r + (q.z - 0.5) * 0.25;
    c = snowPaint(x, q.y, 0.6 * auroraOn(P.xz, Nn), kind);
    // on open slopes the strokes follow the form round; on the horns snow lies in streaks down the rock
    d.dir = normalize(mix(contour, down, mix(0.25 + 0.5 * q.x, 0.9, aData.z)) + (q.yzw - 0.5) * 0.25);
    d.size = vec2(2.6, 7.5) * (0.7 + 0.8 * r.y) * aData.w;
    own = vec3(0.95);
  }
  // seen edge on, at the skyline, a stroke is kept small: the outline of a mountain is drawn, not feathered
  d.size *= mix(0.45, 1.0, smoothstep(0.05, 0.5, abs(dot(Nn, normalize(cameraPosition - P)))));
  c = lampOn(jitter(c, r.wzy, 0.32), own, P, Nn);
  d.pos = P + Nn * 0.12;
  d.c1 = hazed(c, P);
  d.c2 = hazed(c * 1.3 + vec3(0.0, 0.01, 0.015), P);
  d.seed = aData.x;
  d.turnabout = 1.0;
  d.lift = 0.15;
}
`;function Ne(e){let t=ie(e,{head:I,body:je,per:2,n:192,cell0:.4,levels:4,minPx:[5,9],maxPx:[4e3,4e3],cells:[0,8]}),n=ae(4141),r=[],i=new P,a=0,s=0;for(let e=0;e<26e5&&a<26e4;e++){let e=(n()*2-1)*512,t=(n()*2-1)*512,o=H(e,t);if(o<1.5)continue;let[c,l]=Oe(e,t),u=c>.5;n()>(u?.5:.07+.5*l)||(ke(e,t,i),r.push([e,o,t,i.x,i.y,i.z,n()*1e3,+!!u,l,u?1.2+.5*l:1+.2*l]),u?a++:s++)}r.sort((e,t)=>e[2]-t[2]);let c=r.length,l=new Float32Array(c*3),u=new Float32Array(c*3),d=new Float32Array(c*4);r.forEach((e,t)=>{l.set(e.slice(0,3),t*3),u.set(e.slice(3,6),t*3),d.set(e.slice(6),t*4)});let f=A(F(c,{aPos:[l,3],aNrm:[u,3],aData:[d,4]}),O(e,{head:I+`in vec3 aPos; in vec3 aNrm; in vec4 aData;`,body:Me,minPx:[6,14],maxPx:[150,380],cells:[0,8],depthWrite:!1}),3),p=new o;return p.add(t.group,f),{group:p,follow:t.follow,counts:{rock:a,snow:s}}}var Pe=11e3,Fe=`
// Where the foot of curtain k is at u (-1 west .. 1 east), in metres from the eye.
vec3 foot(float u, float k) {
  float t = uTime;
  if (k < 0.5) {
    float ph = u * 8.0 - t * 0.05; // the great folds travel east
    return vec3(11000.0 * u + 1500.0 * sin(ph),
      2300.0 + 260.0 * sin(u * 5.0 + t * 0.05) + 90.0 * sin(u * 31.0 - t * 0.7),
      -9200.0 + 2300.0 * cos(ph * 0.83 + 0.5) + 800.0 * sin(u * 19.0 + t * 0.33) + 260.0 * sin(u * 47.0 - t * 0.65));
  }
  if (k < 1.5) return vec3(16000.0 * u + 800.0 * sin(u * 6.0 + t * 0.04), 2700.0 + 120.0 * sin(u * 23.0 + t * 0.5),
    -17500.0 + 1600.0 * sin(u * 5.0 + 1.3 + t * 0.03) + 500.0 * sin(u * 29.0 - t * 0.4));
  // The third is seen along its length: a river of it that comes up out of the north behind the horn, climbs,
  // and passes overhead. u is the angle it is seen at from straight above, so that its strokes are as thick on
  // the canvas far off as near.
  float z = 2600.0 * tan(mix(-1.46, 1.15, u * 0.5 + 0.5));
  return vec3(1900.0 + 1500.0 * sin(z / 2600.0 + t * 0.05) + 420.0 * sin(z / 700.0 - t * 0.33), 2600.0 + 120.0 * sin(z / 500.0 + t * 0.6), z);
}
// One stroke of a curtain. Every stroke is planted: it starts at a height on the curtain (s0, a share of the
// curtain's height above its foot) and runs from there, so the loaded end of the brush is where it starts and the
// dry, broken end is where it leaves off. The curtain's lower edge is nothing but the feet of its rays.
struct Hang { vec3 P; float u; float s; float I; float len; float edge; float surge; };
Hang hang(vec4 aC, float s0) {
  Hang h;
  float k = aC.w;
  // carried along the curtain: east on the near ones, west on the far one
  float u = fract(aC.x + uTime * (k > 0.5 && k < 1.5 ? -0.002 : 0.0032)) * 2.0 - 1.0;
  h.u = u;
  // where along the curtain the light is: broad reaches of it, the rays within them going with the strokes, and
  // a finer shimmer running against them
  float reach = smoothstep(0.3, 0.7, texture(tNoise, vec2(u * 0.33 + uTime * 0.004 + k * 0.31, 0.21 + k * 0.17)).r);
  // (the river is seen from close under it, where its rays must be finer or they are lumps; and it never quite
  // goes out, or overhead it would be a string of beads)
  float near = step(1.5, k);
  reach = max(reach, 0.5 * near);
  float ray = mix(1.0, 0.45, near) * texture(tNoise, vec2(u * mix(5.0, 17.0, near) - uTime * 0.028, 0.63 + k * 0.29)).g + 0.33 * near;
  float fine = texture(tNoise, vec2(u * mix(21.0, 55.0, near) + uTime * 0.07, 0.11 + k * 0.4)).b;
  // and now and then a surge: one wave of brightness that travels the whole length of the curtain, through its
  // dark reaches too, with the rays leaping up as it passes
  h.surge = exp(-pow((fract(u * 0.5 + 0.5 - uTime * 0.035 + k * 0.37) - 0.5) / 0.07, 2.0));
  h.I = max(reach, 0.55 * h.surge) * (0.3 + 0.7 * smoothstep(0.3, 0.75, ray)) * (0.55 + 0.9 * fine) * (1.0 + 1.5 * h.surge);
  h.len = (k > 0.5 && k < 1.5 ? 2000.0 : 2600.0) * (0.5 + 0.9 * texture(tNoise, vec2(u * 1.1 - uTime * 0.003, 0.77)).a) * (1.0 + 0.45 * h.surge);
  h.s = s0;
  h.P = foot(u, k) + vec3(0.0, s0 * h.len, 0.0);
  h.edge = smoothstep(1.0, 0.8, abs(u)) * uGlow.x;
  return h;
}
// The rays are not of a height: here and there one stands far above its neighbours (0..1, squared when used).
float spire(Hang h, float k) { return texture(tNoise, vec2(h.u * (k > 1.5 ? 83.0 : 37.0) - uTime * 0.02, 0.37 + k * 0.2)).a; }
// How strongly the curtain burns at height s: most at its foot, dying upward; over its brightest reaches a second,
// fainter light stands high above, and that one is violet. The light climbs the rays in pulses.
float burn(Hang h, float s) {
  float crown = 0.24 * smoothstep(0.4, 0.75, s) * smoothstep(0.4, 0.85, h.I);
  return h.I * (exp(-s * 2.3) + crown) * (0.8 + 0.3 * sin(s * 7.0 - uTime * 1.7 + h.u * 55.0)) * h.edge;
}
// Yellow green where it burns hardest at the foot, emerald above that, then teal, then violet going to rose.
vec3 curtainColour(float s, float I) {
  vec3 c = mix(vec3(0.05, 0.92, 0.45), vec3(0.03, 0.55, 0.62), smoothstep(0.18, 0.5, s));
  c = mix(c, vec3(0.5, 0.2, 0.82), smoothstep(0.45, 0.8, s));
  c = mix(c, vec3(0.78, 0.2, 0.55), smoothstep(0.8, 1.1, s));
  return mix(c, vec3(0.38, 1.0, 0.36), (1.0 - smoothstep(0.0, 0.16, s)) * smoothstep(0.3, 0.85, I));
}
// Pins a stroke of the curtain to the sky by its foot: its place, the way it runs on the canvas (with the
// leaning-together that distance gives things overhead) and its size as seen from here.
void pin(inout Dab d, Hang h, vec3 run, vec2 size) {
  float dist = length(h.P);
  vec3 v = h.P / dist;
  vec3 vp = mat3(viewMatrix) * v, vd = mat3(viewMatrix) * run;
  vec2 on = vd.xy * (-vp.z) + vp.xy * vd.z;
  d.dir = dot(on, on) > 1e-8 ? transpose(mat3(viewMatrix)) * vec3(on, 0.0) : run;
  size.y *= max(length(run - v * dot(run, v)), 0.15); // a ray pointed at the eye is seen end on
  d.pos = cameraPosition + v * ${Pe}.0;
  d.size = size * ${Pe}.0 / dist;
  d.lift = 0.0;
  d.base = 1.0;
}
`;function Ie(e){let t=new o,n=new y(new h(900,24,16),new ee({glslVersion:m,uniforms:e,side:1,depthTest:!1,depthWrite:!1,vertexShader:`
      ${te}
      out vec3 vDir;
      void main() { vDir = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }`,fragmentShader:`
      ${te}
      ${I}
      in vec3 vDir;
      layout(location = 0) out vec4 outC;
      void main() { outC = vec4(nightSky(normalize(vDir)) * 0.96, 1.0); }`}));n.frustumCulled=!1,n.renderOrder=-10,t.add(n);let r=ae(909);{let n=2600,i=new Float32Array(n*4);for(let e=0;e<n;e++){let t=r()*Math.PI*2,n=.02+r()**1.4*.98,a=Math.sqrt(Math.max(0,1-n*n));i.set([Math.cos(t)*a,n,Math.sin(t)*a,r()*1e3],e*4)}t.add(A(F(n,{aDir:[i,4]}),O(e,{head:I+`in vec4 aDir;`,body:`
        void makeDab(inout Dab d) {
          vec4 r = hash4(aDir.w);
          vec3 v = normalize(aDir.xyz);
          d.pos = cameraPosition + v * 800.0;
          // strokes lie level, tipping a little
          vec3 level = normalize(cross(vec3(0.0, 1.0, 0.0), v));
          d.dir = normalize(level + vec3(0.0, (r.x - 0.5) * 0.7, 0.0));
          d.size = vec2(46.0 + 40.0 * r.y, 150.0 + 130.0 * r.z);
          vec3 c = nightSky(v);
          d.c1 = jitter(c, r.yzw, 0.13);
          d.c2 = jitter(c * 1.06 + vec3(0.0, 0.004, 0.005), r.wxy, 0.18);
          d.seed = aDir.w;
          d.lift = 0.0;
        }`,uniforms:{uImpasto:{value:.55}},minPx:[10,20],maxPx:[900,1800],cells:[0,8],depthTest:!1,depthWrite:!1}),-9))}{let n=3e3,i=new Float32Array(n*4);for(let e=0;e<n;e++){let t=r()*Math.PI*2,n=.03+r()*.97,a=Math.sqrt(Math.max(0,1-n*n));i.set([Math.cos(t)*a,n,Math.sin(t)*a,r()*1e3],e*4)}t.add(A(F(n,{aDir:[i,4]}),O(e,{head:I+`in vec4 aDir;`,body:`
        void makeDab(inout Dab d) {
          vec4 r = hash4(aDir.w);
          bool moon = gl_InstanceID == 0;
          vec3 v = moon ? uSunDir : normalize(aDir.xyz);
          float big = r.x * r.x * r.x;
          d.pos = cameraPosition + v * 800.0;
          d.dir = vec3(0.0, 1.0, 0.0);
          d.spin = r.z * TAU;
          d.size = moon ? vec2(30.0) : vec2(800.0 * (0.0016 + 0.0042 * big));
          // a star wavers; the low ones are drowned in the glow
          float waver = 0.8 + 0.2 * sin(uTime * (1.5 + 4.0 * r.y) + r.w * 60.0);
          vec3 c = mix(vec3(0.7, 0.84, 1.0), vec3(1.0, 0.9, 0.72), step(0.8, r.w)) * (0.4 + 0.75 * big) * waver * smoothstep(0.03, 0.2, v.y);
          d.c1 = moon ? vec3(0.9, 0.93, 0.86) : max(c, nightSky(v));
          d.c2 = d.c1;
          d.seed = aDir.w;
          d.lift = 0.0;
        }`,uniforms:{uImpasto:{value:.2}},minPx:[2.2,2.2],maxPx:[60,60],cells:[4,2],depthTest:!1,depthWrite:!1}),-8))}let i=e=>{let t=[];return e.forEach((e,n)=>{for(let i=0;i<e;i++){let e=r();t.push(r(),e*e,r()*1e3,n)}}),new Float32Array(t)},a=i([5200,0,4200]);t.add(A(F(a.length/4,{aC:[a,4]}),O(e,{head:I+Fe+`in vec4 aC;`,body:`
      void makeDab(inout Dab d) {
        vec4 r = hash4(aC.z + 7.7);
        Hang h = hang(aC, r.x < 0.6 ? (r.w - 0.35) * 0.05 : aC.y * 0.45);
        float tall = 0.16 + 0.2 * r.z, mid = h.s + tall * 0.5;
        float tone = clamp(burn(h, mid) * 2.0, 0.0, 1.0);
        d.alive = smoothstep(0.2, 0.55, tone + (r.y - 0.5) * 0.2);
        if (d.alive <= 0.0) return;
        vec3 c = curtainColour(mid, h.I);
        pin(d, h, normalize(vec3((r.w - 0.5) * 0.16, 1.0, 0.0)), vec2(150.0 + 130.0 * r.y, h.len * tall));
        vec3 sky = nightSky(normalize(h.P));
        float body = smoothstep(0.15, 0.75, tone);
        d.c1 = mix(sky, jitter(c, r.yzx, 0.35) * (0.12 + 0.32 * tone), body);
        d.c2 = mix(sky, mix(c, vec3(0.6, 1.0, 0.8), 0.3) * (0.16 + 0.4 * tone), body);
        d.seed = aC.z;
      }`,uniforms:{uImpasto:{value:.9}},minPx:[4,10],maxPx:[500,1600],cells:[0,3],depthTest:!1,depthWrite:!1}),-7.9));{let n=new Float32Array(1680);for(let e=0;e<420;e++){let t=(r()-.5)*Math.PI*1.7,i=.12+.8*r(),a=Math.sqrt(1-i*i);n.set([Math.sin(t)*a,i,-Math.cos(t)*a,r()*1e3],e*4)}let i=A(F(420,{aDir:[n,4]}),O(e,{head:I+`in vec4 aDir;`,body:`
        void makeDab(inout Dab d) {
          vec4 r = hash4(aDir.w);
          vec3 v = normalize(aDir.xyz);
          float az = atan(v.x, -v.z);
          float patch_ = texture(tNoise, vec2(az * 0.3 + uTime * 0.004, v.y * 0.8 - uTime * 0.003)).r;
          float beat = 0.7 + 0.3 * sin(uTime * (0.7 + 0.6 * r.x) + r.y * TAU);
          float power = smoothstep(0.42, 0.75, patch_) * beat * uGlow.x;
          d.alive = smoothstep(0.0, 0.3, power);
          if (d.alive <= 0.0) return;
          d.pos = cameraPosition + v * 800.0;
          d.dir = normalize(cross(vec3(0.0, 1.0, 0.0), v) + vec3(0.0, (r.z - 0.5) * 0.5, 0.0));
          d.size = vec2(110.0 + 90.0 * r.y, 300.0 + 240.0 * r.w);
          d.c1 = jitter(mix(vec3(0.05, 0.5, 0.3), vec3(0.04, 0.36, 0.42), r.z), r.yzx, 0.3) * power * 0.085;
          d.c2 = d.c1 * 1.3;
          d.seed = aDir.w;
          d.lift = 0.0;
        }`,uniforms:{uImpasto:{value:.4}},minPx:[10,20],maxPx:[900,1800],cells:[0,8],depthTest:!1,depthWrite:!1}),-7.85);i.material.blending=2,i.material.alphaToCoverage=!1,i.name=`veil`,t.add(i)}let s=i([14e3,4e3,11e3]),c=A(F(s.length/4,{aC:[s,4]}),O(e,{head:I+Fe+`in vec4 aC; uniform float uGain;`,body:`
      void makeDab(inout Dab d) {
        vec4 r = hash4(aC.z);
        float kind = r.w < 0.52 ? 0.0 : r.w < 0.78 ? 1.0 : r.w < 0.93 ? 2.0 : 3.0;
        vec4 q = hash4(aC.z * 1.7 + 3.0);
        // (the feet of the rays are not all on one line: the edge is ragged, as a brush leaves it)
        Hang h = hang(aC, kind < 0.5 ? (r.x < 0.5 ? (q.y - 0.35) * 0.05 : aC.y * 0.8) : kind < 1.5 ? aC.y * 0.6 : (q.y - 0.5) * 0.03);
        vec3 run = vec3(0.0, 1.0, 0.0), c;
        vec2 size;
        float power;
        if (kind < 0.5) {
          float sp = spire(h, aC.w);
          float tall = (0.2 + 0.3 * r.z) * (0.65 + 1.7 * sp * sp), mid = h.s + (0.2 + 0.3 * r.z) * 0.4;
          // no two rays are loaded alike, and one in eight is a broad bold one: they are what reads as brushwork
          bool bold = q.x > 0.875;
          power = burn(h, mid) * (0.5 + 1.0 * q.z * q.z) * (bold ? 1.25 : 1.0);
          c = curtainColour(mid, h.I);
          size = vec2((95.0 + 110.0 * r.y) * (bold ? 2.3 : 1.0), h.len * tall);
        } else if (kind < 1.5) {
          float tall = 0.22 + 0.22 * r.z, mid = h.s + tall * 0.5;
          power = burn(h, mid) * 0.42;
          c = curtainColour(mid, h.I);
          size = vec2(520.0 + 160.0 * r.y, h.len * tall);
        } else if (kind < 2.5) {
          power = smoothstep(0.28, 0.8, h.I) * 0.85 * h.edge;
          c = mix(vec3(0.38, 1.0, 0.36), vec3(0.8, 1.0, 0.78), 0.35 + 0.4 * r.x);
          size = vec2(130.0 + 130.0 * r.y, h.len * (0.05 + 0.07 * r.z));
        } else {
          power = smoothstep(0.45, 0.9, h.I) * (0.45 + 0.5 * h.surge) * h.edge;
          c = mix(vec3(1.0, 0.25, 0.5), vec3(0.85, 0.2, 0.75), r.x);
          run = vec3(0.0, -1.0, 0.0);
          size = vec2(80.0 + 80.0 * r.y, h.len * (0.07 + 0.09 * r.z));
        }
        power = min(power, 0.75); // where strokes stand behind each other it adds up by itself
        d.alive = smoothstep(0.03, 0.14, power);
        if (d.alive <= 0.0) return;
        pin(d, h, run, size);
        d.c1 = jitter(c, r.yzx, 0.3) * power * uGain;
        d.c2 = d.c1 * 1.4;
        d.seed = aC.z;
      }`,uniforms:{uGain:{value:.075},uImpasto:{value:.3}},minPx:[3,8],maxPx:[500,1600],cells:[0,3],depthTest:!1,depthWrite:!1}),-7.8);return c.material.blending=2,c.material.alphaToCoverage=!1,t.add(c),{group:t}}var Le=`
// The fjord gives back the sky it faces, darker, and nearly black where the eye looks down into it.
vec3 waterPaint(vec3 P, vec3 wobble) {
  vec3 v = normalize(P - cameraPosition);
  vec3 up = normalize(vec3(v.x, -v.y, v.z) + wobble);
  up.y = abs(up.y);
  vec3 sky = nightSky(up) * 1.5 + auroraSoft(up) * 0.75;
  // moving water draws a light out into a long column: it gives back the aurora from far above where a mirror would
  sky += auroraSoft(normalize(vec3(up.x, up.y * 2.6 + 0.13, up.z))) * 0.5;
  float graze = pow(1.0 - clamp(-v.y, 0.0, 1.0), 3.0);
  return mix(vec3(0.012, 0.06, 0.09), sky, 0.35 + 0.65 * graze);
}
`,Re=[{r:2300,top:620,seed:3.1,open:[0,.3,1],count:52e3},{r:4300,top:1e3,seed:11.7,open:[.35,.12,.6],count:46e3},{r:7600,top:1500,seed:23.9,open:[0,0,0],count:4e4}],ze=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function Be(e,t,n=!1){let r=Re[e],i=Math.cos(t),a=Math.sin(t),o=.45+.55*N(i*2.2+r.seed,a*2.2)+.28*N(i*6.5,a*6.5+r.seed);n||(o+=.12*N(i*17+r.seed,a*17)+.05*N(i*41,a*41+r.seed));let s=Math.abs((t-r.open[0]+Math.PI*3)%(Math.PI*2)-Math.PI),c=r.open[2]>0?.1+.9*ze(r.open[1],r.open[2],s):1;return r.top*c*Math.min(1.4,Math.max(.1,o))}function Ve(e){let t=new o,n=ae(7373),r=(e,n)=>(e.material.depthTest=!1,e.material.depthWrite=!1,e.renderOrder=n,e.frustumCulled=!1,t.add(e),e),s=[[60,2200],[2200,4200],[4200,7500],[7500,15500]],c=()=>new ee({glslVersion:m,uniforms:e,vertexShader:`
      out vec3 vWorld;
      void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,fragmentShader:`
      ${te}
      ${I}
      ${Le}
      in vec3 vWorld;
      layout(location = 0) out vec4 outC;
      void main() { outC = vec4(hazed(waterPaint(vWorld, vec3(0.0)) * 0.9, vWorld), 1.0); }`}),l=()=>O(e,{head:I+Le+`in vec4 aW;`,body:`
      void makeDab(inout Dab d) {
        vec4 r = hash4(aW.z);
        float rad = aW.y;
        vec3 P = vec3(sin(aW.x) * rad, 0.0, -cos(aW.x) * rad);
        if (heightAt(P.xz) > -0.5 && max(abs(P.x), abs(P.z)) < uExtent) { d.alive = 0.0; return; }
        vec2 q = normalize(P.xz - cameraPosition.xz);
        vec3 along = vec3(-q.y, 0.0, q.x);
        vec2 size = rad * vec2(0.035 + 0.04 * r.y, 0.045 + 0.06 * r.w);
        // the swell: it comes up the fjord from the south-west, and each stroke slides along its own length with
        // it and back, lengthening on the crest
        float swell = (dot(P.xz, vec2(0.6, -0.8)) / 240.0 - uTime * 0.21 + r.z * 0.35) * TAU;
        P += along * sin(swell) * size.y * 0.4;
        size.y *= 1.0 + 0.3 * cos(swell);
        // each stroke takes its piece of sky a little wrong, and wrong a different way as the swell passes: that
        // is what breaks the reflection up and keeps it alive
        vec3 c = waterPaint(P, (vec3(r.x - 0.5, (r.y - 0.5) * 0.5, r.z - 0.5) + 0.5 * vec3(sin(swell + r.x * 9.0), 0.0, cos(swell * 0.7 + r.y * 9.0))) * 0.16);
        // a few catch the light whole, on the face of the swell that is turned to it
        if (aW.w > 0.84) {
          float flash = pow(0.5 + 0.5 * sin(swell * 2.0 + r.y * TAU), 3.0);
          c += (auroraSoft(normalize(vec3(P.x - cameraPosition.x, 0.3 * length(P.xz - cameraPosition.xz), P.z - cameraPosition.z))) * 0.45 + vec3(0.01, 0.045, 0.05)) * (0.25 + 1.5 * flash);
        }
        // and no two are loaded alike: some dark, a few bright
        c *= 0.55 + 1.1 * r.x * r.x;
        d.dir = along;
        d.pos = P;
        d.size = size;
        d.c1 = hazed(jitter(c, r.yzw, 0.3), P);
        d.c2 = hazed(c * 1.4 + vec3(0.0, 0.012, 0.01), P);
        d.seed = aW.z;
        d.lie = 1.0;
        d.nrm = vec3(0.0, 1.0, 0.0);
        d.height = 0.5;
      }`,minPx:[4,9],maxPx:[4e3,4e3],cells:[0,3]});{let e=[];for(let t=0;t<52e3;t++)e.push([n()*Math.PI*2,330*Math.exp(n()*Math.log(15e3/330)),n()*1e3,n()]);s.forEach(([t,n],i)=>{let a=-6.4-.4*i;r(new y(new C(t,n,128,1).rotateX(-Math.PI/2),c()),a);let o=e.filter(e=>e[1]>=t&&e[1]<n).sort((e,t)=>t[1]-e[1]);o.length&&r(A(F(o.length,{aW:[new Float32Array(o.flat()),4]}),l()),a+.1)})}Re.forEach((t,o)=>{let s=-6.6-.4*o,c=new i,l=new Float32Array(4326),u=[];for(let e=0;e<=720;e++){let n=e/720*Math.PI*2,r=Math.sin(n)*t.r,i=-Math.cos(n)*t.r;l.set([r,-20,i,r,Be(o,n),i],e*6),e<720&&u.push(e*2,e*2+1,e*2+2,e*2+1,e*2+3,e*2+2)}c.setAttribute(`position`,new a(l,3)),c.setIndex(u),r(new y(c,new ee({glslVersion:m,uniforms:e,side:2,vertexShader:`
        out vec3 vWorld;
        void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        ${te}
        ${I}
        in vec3 vWorld;
        layout(location = 0) out vec4 outC;
        void main() { outC = vec4(hazed(mix(vec3(0.03, 0.05, 0.08), vec3(0.1, 0.2, 0.3), smoothstep(40.0, 420.0, vWorld.y)), vWorld), 1.0); }`})),s);let d=new Float32Array(t.count*3),f=new Float32Array(t.count*3),p=new Float32Array(t.count*4);for(let e=0;e<t.count;e++){let r=n()*Math.PI*2,i=Be(o,r),a=n()**.8,s=.012,c=r+(1-a)*.04*N(r*9+o*5,.5),l=(Be(o,c+s)-Be(o,c-s))/(2*s*t.r),u=(Be(o,c+3*s,!0)-Be(o,c-3*s,!0))/(6*s*t.r),m=u+(l-u)*a,h=Math.sin(r),g=-Math.cos(r),_=Math.cos(r),v=Math.sin(r),y=m*1.7+.2*N(r*38+o*9,a*3.5)+(n()-.5)*.12,b=t.r-40-60*n();d.set([h*b,a*i,g*b],e*3);let x=Math.hypot(.75,y,.55);f.set([(-h*.75-_*y)/x,.55/x,(-g*.75-v*y)/x],e*3),p.set([n()*1e3,a,i,t.r],e*4)}r(A(F(t.count,{aPos:[d,3],aNrm:[f,3],aData:[p,4]}),O(e,{head:I+`in vec3 aPos; in vec3 aNrm; in vec4 aData;`,body:`
        void makeDab(inout Dab d) {
          vec4 r = hash4(aData.x);
          vec3 Nn = normalize(aNrm);
          float x = clamp(dot(Nn, uSunDir) * 1.5 + 0.25, 0.0, 1.0);
          // rock shows in bands and along the shore; the rest is snow
          float band = texture(tNoise, vec2(aPos.x + aPos.z, aPos.y * 2.0) / 2600.0).g;
          bool stone = aData.y < 0.07 || band + (r.x - 0.5) * 0.08 > 0.6;
          vec3 c = stone ? rockPaint(x, r.y, r.z) : snowPaint(x, r.y, clamp(uGlow.x * 0.6 * Nn.y, 0.0, 1.0), r.z * 0.6);
          vec3 side = normalize(cross(Nn, vec3(0.0, 1.0, 0.0)));
          d.dir = normalize(cross(side, Nn) * 0.6 + side * (Nn.x * side.z - Nn.z * side.x > 0.0 ? 1.0 : -1.0) + vec3(0.0, (r.w - 0.5) * 0.4, 0.0));
          d.pos = aPos;
          d.size = aData.w * vec2(0.008 + 0.006 * r.z, 0.02 + 0.02 * r.w);
          d.c1 = hazed(jitter(c, r.yzw, 0.18) * 0.82, aPos);
          d.c2 = hazed(c * 0.92, aPos);
          d.seed = aData.x;
          d.turnabout = 1.0;
          d.lift = 0.0;
        }`,uniforms:{uImpasto:{value:.45}},minPx:[4,8],maxPx:[200,500],cells:[0,8]})),s+.1)});{let t=[];for(let[e,r]of[[.86,16],[-1.12,9],[2.3,7]])for(let i=0;i<r;i++){let r=e+(n()-.5)*.09,i=Re[0].r-110-n()*50;t.push(Math.sin(r)*i,4+n()*16,-Math.cos(r)*i,n()*1e3)}let i=t.length/4;r(A(F(i*4,{aL:[new Float32Array([...t,...t,...t,...t]),4]}),O(e,{head:`in vec4 aL;`,body:`
        void makeDab(inout Dab d) {
          vec4 r = hash4(aL.w);
          float glint = floor(float(gl_InstanceID) / ${i}.0); // 0: the lamp itself
          bool onWater = glint > 0.5;
          vec3 run = vec3(0.0, 1.0, 0.0);
          vec3 P = aL.xyz;
          vec3 c = mix(vec3(1.0, 0.7, 0.32), vec3(1.0, 0.86, 0.6), r.x) * (0.75 + 0.25 * sin(uTime * (1.0 + r.y) + r.z * 40.0));
          if (onWater) {
            // its light on the water: short level touches below it, each dimmer and shorter than the last, that the
            // water keeps breaking and mending
            vec4 g = hash4(aL.w + glint * 13.7);
            vec2 toEye = normalize(cameraPosition.xz - P.xz);
            float reach = 130.0 + 75.0 * glint + 40.0 * g.x;
            P = vec3(P.x + toEye.x * reach + toEye.y * (g.y - 0.5) * 14.0, 1.5, P.z + toEye.y * reach - toEye.x * (g.y - 0.5) * 14.0);
            c *= (0.5 - 0.11 * glint) * (0.6 + 0.4 * sin(uTime * (1.1 + g.z) + g.w * 30.0));
            run = vec3(-toEye.y, 0.0, toEye.x);
            d.size = vec2(3.5, (30.0 - 6.0 * glint) * (0.7 + 0.6 * g.z));
          } else d.size = vec2(7.0 + 6.0 * r.y);
          d.pos = P;
          d.dir = run;
          d.c1 = hazed(c, P);
          d.c2 = d.c1 * 1.2;
          d.seed = aL.w;
          d.lift = 0.0;
        }`,uniforms:{uImpasto:{value:.2}},minPx:[2.4,2.4],maxPx:[40,200],cells:[4,2]})),-6.2)}return{group:t}}function He(e,t=900){let n=new Float32Array(t*2*3),r=new Float32Array(t*2*4),i=F(t*2,{aPos:[n,3],aData:[r,4]},!0),a=A(i,O(e,{head:I+`in vec3 aPos; in vec4 aData;`,body:`
      void makeDab(inout Dab d) {
        if (aData.y < 0.5) { d.alive = 0.0; return; }
        vec4 r = hash4(aData.z);
        vec3 Nn = normalAt(aPos.xz);
        if (texture(tLand, landUv(aPos.xz)).r > 0.5) { d.alive = 0.0; return; } // rock keeps no prints
        vec3 P = vec3(aPos.x, heightAt(aPos.xz), aPos.z);
        float x = moonOn(P, Nn);
        vec3 ahead = vec3(sin(aData.x), 0.0, cos(aData.x));
        vec3 c;
        if (aData.w < 0.5) {
          c = mix(vec3(0.05, 0.1, 0.27), vec3(0.13, 0.26, 0.47), x * 0.7 + (r.x - 0.5) * 0.2);
          d.dir = ahead;
          d.size = vec2(0.17, 0.37) * (0.9 + 0.2 * r.y);
          d.height = 0.2;
        } else {
          vec3 away = normalize(vec3(-uSunDir.x, 0.0, -uSunDir.z));
          P += away * 0.1;
          c = snowPaint(x + 0.25, r.x, auroraOn(P.xz, Nn), 0.2) * 1.08;
          d.dir = cross(vec3(0.0, 1.0, 0.0), away) + ahead * 0.4;
          d.size = vec2(0.06, 0.3);
          d.height = 0.23;
        }
        c = lampOn(c, aData.w < 0.5 ? vec3(0.5, 0.42, 0.5) : vec3(0.95), P, Nn);
        d.pos = P;
        d.c1 = hazed(c, P);
        d.c2 = hazed(c * 1.15, P);
        d.seed = aData.z;
        d.lie = 1.0;
        d.nrm = Nn;
        d.glaze = 1.0;
        d.cell = aData.w < 0.5 ? 4.0 + step(0.5, r.z) : floor(r.z * 2.99);
      }`,minPx:[1.5,3],maxPx:[4e3,4e3],cells:[0,8]}),4),o=0,s=0,c=!1,l=null,u=0;function d(e,a,s){for(let t of[0,1]){let i=o*2+t;n.set([e,0,a],i*3),r.set([s,1,(o*7.31+t*3.7)%1e3,t],i*4)}o=(o+1)%t,i.attributes.aPos.needsUpdate=!0,i.attributes.aData.needsUpdate=!0}return{mesh:a,update(e,t,n,r){if(l==null){l=e.x,u=e.z;return}let i=Math.hypot(e.x-l,e.z-u);if(l=e.x,u=e.z,!r||i>3)return;s+=i;let a=.62+.09*Math.min(n,6);if(s<a)return;s=0,c=!c;let o=c?.1:-.1;d(e.x+Math.cos(t)*o,e.z-Math.sin(t)*o,t)},lay(e,t,n){let r=Math.sign(n-t);for(let i=t;(n-i)*r>0;i+=r*.72){let t=e(i),n=Math.atan2(e(i+r)-t,r);c=!c;let a=(c?.1:-.1)+Math.sin(i*12.9898)*.03;d(t+Math.cos(n)*a,i-Math.sin(n)*a,n)}}}}var Ue=.18;function We(n){let r=new o;r.rotation.order=`YXZ`;let i=new x({color:new p(.05,.045,.05)}),a=new x({color:new p(1,.8,.42)}),s=new y(new t(.05,.058,.15,6),a),c=new y(new re(.075,.06,6),i);c.position.y=.105;let l=new y(new t(.066,.066,.025,6),i);l.position.y=-.085;let u=new y(new e(.062,.008,5,12,Math.PI),i);u.position.y=.115,r.add(s,c,l,u);for(let e of[-.062,.062]){let t=new y(new v(.018,.055,.018),i);t.position.set(e,.095,0),r.add(t)}for(let e=0;e<3;e++){let t=new y(new v(.008,.16,.008),i);t.position.set(Math.cos(e*2.094)*.058,0,Math.sin(e*2.094)*.058),r.add(t)}let d=A(F(22),O(n,{body:`
      void makeDab(inout Dab d) {
        float id = float(gl_InstanceID);
        vec4 r = hash4(id * 7.3 + 2.0);
        float a = r.x * TAU + uTime * 0.2 * (r.w - 0.5);
        vec3 out_ = normalize(vec3(cos(a), (r.y - 0.45) * 1.6, sin(a)));
        bool flame = id < 3.5;
        float flicker = 0.85 + 0.15 * sin(uTime * (7.0 + 9.0 * r.z) + r.w * 30.0);
        d.pos = uLamp.xyz + (flame ? vec3(0.0) : out_ * (0.1 + 0.3 * r.z));
        d.dir = flame ? vec3(0.0, 1.0, 0.0) : out_;
        d.size = flame ? vec2(0.11, 0.17) : vec2(0.14, 0.34) * (0.6 + 0.9 * r.w);
        d.c1 = (flame ? vec3(1.0, 0.9, 0.62) * 0.55 : uLampCol * 0.13 / (1.0 + 3.0 * r.z)) * flicker * uLamp.w;
        d.c2 = d.c1 * 1.3;
        d.seed = id;
        d.lift = 0.0;
      }`,uniforms:{uImpasto:{value:.3}},minPx:[3,5],maxPx:[300,600],cells:[0,6]}),21),f=d.material;f.transparent=!0,f.blending=2,f.alphaToCoverage=!1,f.depthWrite=!1;let m=0,h=0,g=null,_=0;return{object:r,glow:d,update(e,t,i){g??(g=t.x,_=t.z);let a=(t.x-g)/Math.max(e,.001),o=(t.z-_)/Math.max(e,.001);g=t.x,_=t.z;let s=Math.max(-6,Math.min(6,a*Math.sin(i)+o*Math.cos(i)));h+=(-m*30-h*3.5-s*.9)*e,m=Math.max(-.6,Math.min(.6,m+h*e)),r.position.set(t.x+Math.sin(i)*Math.sin(m)*Ue,t.y-Math.cos(m)*Ue,t.z+Math.cos(i)*Math.sin(m)*Ue),r.rotation.set(-m,i,0),n.uLamp.value.set(r.position.x,r.position.y+.02,r.position.z,1)}}}function Ge(e,t=2400){return A(F(t),O(e,{head:I,body:`
      const vec3 BOX = vec3(56.0, 14.0, 56.0);
      void makeDab(inout Dab d) {
        float id = float(gl_InstanceID);
        vec4 r = hash4(id * 1.13 + 3.0);
        vec4 q = hash4(id * 2.71 + 19.0);
        bool flake = q.x > 0.7;
        vec3 p = r.xyz * BOX;
        p.xz += uWind.xy * uTime * (flake ? 1.2 + 1.5 * q.y : 5.0 + 6.0 * q.y);
        if (flake) {
          p.y -= uTime * (0.35 + 0.4 * r.w);
          p.xz += vec2(sin(uTime * (0.7 + q.z) + q.w * 20.0), cos(uTime * (0.9 + q.w) + q.z * 20.0)) * 0.5;
        }
        vec3 origin = vec3(cameraPosition.x, uFocus.y + 5.0, cameraPosition.z);
        p = mod(p - origin + BOX * 0.5, BOX) - BOX * 0.5 + origin;
        float ground = heightAt(p.xz);
        float edge = 1.0 - smoothstep(BOX.x * 0.36, BOX.x * 0.5, distance(p.xz, cameraPosition.xz));
        if (flake) {
          d.alive = smoothstep(ground, ground + 0.4, p.y) * edge;
          d.size = vec2(0.028 + 0.02 * q.z);
          d.cell = 4.0;
        } else {
          float gust = gustAt(p.xz);
          p.y = ground + 0.05 + 0.5 * r.y * r.y + 0.12 * sin(uTime * 3.0 + q.z * 30.0) * gust;
          d.alive = smoothstep(0.35, 0.7, gust + (q.w - 0.5) * 0.4) * edge;
          d.dir = normalize(vec3(uWind.x, 0.12 * sin(uTime * 2.0 + q.w * 9.0), uWind.y));
          d.size = vec2(0.035, 0.5 + 0.7 * q.z);
        }
        if (d.alive <= 0.0 || inRoom(p.xz)) { d.alive = 0.0; return; }
        vec3 c = mix(vec3(0.28, 0.46, 0.56), vec3(0.46, 0.68, 0.72), q.z) * (flake ? 0.8 : 1.0) * (0.45 + 0.55 * woodSunAt(p));
        c = mix(c, vec3(0.95, 0.74, 0.46), clamp(lampAt(p, normalize(uLamp.xyz - p)) * 1.3, 0.0, 0.75));
        d.pos = p;
        d.c1 = hazed(c, p);
        d.c2 = d.c1 * 1.15;
        d.seed = id;
        d.lift = 0.0;
      }`,uniforms:{uImpasto:{value:.3}},minPx:[1.6,2.4],maxPx:[6,160],cells:[0,3]}),6)}var Ke=Math.PI*2,qe=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function Je(e){let t=ae(31337),n=[],r=new P,s=(e,t,r)=>n.every(n=>Math.hypot(n.x-e,n.z-t)>r),c=(e,r,i,a)=>{let o=H(e,r);n.push({x:e,y:o-.25,z:r,h:i,r:i*(.13+.07*t())+.25,full:a})};for(let e=172;e<350;e+=3.6)for(let n=-96;n<=96;n+=3.6){let i=R(e)+n+(t()-.5)*3,a=e+(t()-.5)*3,o=Math.abs(i-R(a)),l=.5+.5*N(i/23+4,a/23-9),u=qe(176,250,a)*(.2+.8*l)*(1-.5*qe(40,96,o));if(t()>u||o<2.7||H(i,a)<12||Oe(i,a)[0]>.4||ke(i,a,r).y<.66)continue;let d=(3+8.5*t()**1.4)*(.55+.45*qe(180,240,a))*(.7+.3*qe(2.7,7,o));s(i,a,1.6+d*.16)&&c(i,a,d,!0)}for(let[e,t,n]of[[-7.5,143,5.6],[12.5,137,4.1],[-11,122,3.3],[8.5,104,2.7],[-6,166,4.6],[15,171,6.2]])c(R(t)+e,t,n,!0);for(let e=0;e<9e3;e++){let e=(t()*2-1)*440,n=-330+t()*780,i=H(e,n);i<10||i>150+70*qe(100,250,n)||Math.abs(e-R(n))<100&&n>165||N(e/37+1,n/37+6)<.12||Oe(e,n)[0]>.4||ke(e,n,r).y<.7||s(e,n,3)&&c(e,n,3+6*t(),!1)}n.sort((e,t)=>e.z-t.z);let l=new Float32Array(n.length*7*9);n.forEach((e,t)=>{for(let n=0;n<7;n++){let r=n/7*Ke,i=(n+1)/7*Ke,a=e.r*.72;l.set([e.x,e.y+e.h*.98,e.z,e.x+Math.cos(i)*a,e.y,e.z+Math.sin(i)*a,e.x+Math.cos(r)*a,e.y,e.z+Math.sin(r)*a],(t*7+n)*9)}});let u=new i;u.setAttribute(`position`,new a(l,3));let d=new y(u,new ee({glslVersion:m,uniforms:e,vertexShader:`
      out vec3 vWorld;
      void main() { vWorld = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,fragmentShader:`
      ${te}
      in vec3 vWorld;
      layout(location = 0) out vec4 outC;
      void main() { outC = vec4(hazed(vec3(0.012, 0.03, 0.045), vWorld), 1.0); }`}));d.frustumCulled=!1;let f=new y(u,new x({side:2}));f.frustumCulled=!1;let p=[],h=[],g=[],_=[],v=(e,n,r,i,a,o)=>{p.push(...e),h.push(...n),g.push(...r),_.push(t()*1e3,i,a,o)};for(let e of n){let n=e.full?Math.round(5+e.h*.95):4,r=[(t()-.5)*.07,(t()-.5)*.07],i=[(t()-.5)*.2,(t()-.5)*.2];for(let a=0;a<n;a++){let o=(a+.4)/n,s=e.y+e.h*(.12+.86*o),c=e.r*(1-o)**.8+.1,l=e.x+e.h*(r[0]*o+i[0]*o*o*o),u=e.z+e.h*(r[1]*o+i[1]*o*o*o),d=e.full?Math.max(3,Math.round(3+c*4.2)):3,f=t()*Ke,p=.35+.55*(1-o);for(let e=0;e<d;e++){let n=f+(e+t()*.5)/d*Ke,r=Math.cos(n),i=Math.sin(n);v([l+r*c*.55,s-c*p*.45,u+i*c*.55],[r,-p,i],[r,-.25,i],0,c*(.85-.3*o),c*(1.35-.4*o)),v([l+r*c*.6,s-c*p*.22+.06,u+i*c*.6],[r,-p*.7,i],[r*.6,1,i*.6],1,c*(.62+.3*o),c*(.95+.25*o))}}let a=e.x+e.h*(r[0]+i[0]),o=e.z+e.h*(r[1]+i[1]);v([a,e.y+e.h*.99,o],[i[0]*2,1,i[1]*2],[0,1,0],1,.2+e.h*.02,.45+e.h*.04)}let b=_.length/4,S=A(F(b,{aPos:[new Float32Array(p),3],aDir:[new Float32Array(h),3],aNrm:[new Float32Array(g),3],aData:[new Float32Array(_),4]}),O(e,{head:I+`in vec3 aPos; in vec3 aDir; in vec3 aNrm; in vec4 aData;`,body:`
      void makeDab(inout Dab d) {
        vec4 r = hash4(aData.x);
        vec3 P = aPos, Nn = normalize(aNrm);
        bool snow = aData.y > 0.5;
        // a breath of wind in the boughs
        P.xz += uWind.xy * gustAt(P.xz) * 0.035 * sin(uTime * (1.3 + r.x) + r.y * 30.0) * smoothstep(0.0, 4.0, P.y - heightAt(P.xz));
        float x = moonOn(P, Nn);
        vec3 c, own;
        if (snow) {
          c = snowPaint(x, r.y, 0.7 * auroraOn(P.xz, Nn), 0.25 + 0.25 * r.z);
          own = vec3(0.95);
        } else {
          c = paint3(vec3(0.085, 0.2, 0.19), vec3(0.035, 0.085, 0.1), vec3(0.012, 0.03, 0.055), x * 0.8, r.y);
          c += vec3(0.0, 0.028, 0.02) * max(Nn.y + 0.4, 0.0) * uGlow.x;
          own = vec3(0.15, 0.2, 0.09);
        }
        c = lampOn(jitter(c, r.wzy, snow ? 0.25 : 0.4), own, P, Nn);
        d.pos = P;
        d.dir = aDir;
        d.size = aData.zw * (0.85 + 0.3 * r.x);
        d.c1 = hazed(c, P);
        d.c2 = hazed(c * (snow ? 1.25 : 1.5) + vec3(0.0, 0.006, 0.01), P);
        d.seed = aData.x;
        d.lift = snow ? 0.55 : 0.25;
        d.turnabout = snow ? 1.0 : 0.0;
      }`,minPx:[3,6],maxPx:[100,210],cells:[0,8]}),3),C=new o;C.add(d,S);let w=n.filter(e=>e.full&&Math.abs(e.x-R(e.z))<40).map(e=>({x:e.x,y:e.y,z:e.z,r:e.r*.45})),T=n.filter(e=>e.full);function E(e,t,n){let r=null,i=t.x*t.x+t.z*t.z;if(i<1e-6)return null;for(let a of T){let o=e.x-a.x,s=e.z-a.z;if(Math.abs(o)>n+3||Math.abs(s)>n+3)continue;let c=a.r*.8,l=2*(o*t.x+s*t.z),u=o*o+s*s-c*c,d=l*l-4*i*u;if(d<=0||u<0)continue;let f=Math.max(0,(-l-Math.sqrt(d))/(2*i));if(f>=n||(-l+Math.sqrt(d))/(2*i)<0)continue;let p=(e.y+t.y*f-a.y)/a.h;p<0||p>.8||(r==null||f<r)&&(r=f)}return r}return{group:C,caster:f,colliders:w,block:E,counts:{trees:n.length,strokes:b}}}function Ye(e,{palettes:n,head:r=``,light:a,origin:s=[0,0,0],seed:l=1,haze:u=!1,order:f=3}){let p=ae(l),h=Object.keys(n),g=e=>{let t=h.indexOf(e);if(t<0)throw Error(`no palette ${e}`);return t},_=new P(...s),x={pos:[],nrm:[],pal:[],tone:[]},S={pos:[],nrm:[],dir:[],data:[],more:[]},C=new P,w=new P,T=new P,E=new P,D=new P,k=new P,ne=new P,j=new P;function M(e,t,n,r,i,a,o=1,s=0){S.pos.push(e.x+_.x,e.y+_.y,e.z+_.z),S.nrm.push(t.x,t.y,t.z),S.dir.push(n.x,n.y,n.z),S.data.push(p()*1e3,r,i,g(a)),S.more.push(o,s)}function re(e,t,n,r,i,a,o,s){for(let[c,l]of[[e,r],[t,i],[n,a]])x.pos.push(c.x+_.x,c.y+_.y,c.z+_.z),x.nrm.push(l.x,l.y,l.z),x.pal.push(g(o)),x.tone.push(s)}function ie(e,t,n,r,i,a,o,{grain:s=null,stroke:c=[.07,.2],density:l=1,tone:u=1,free:d=!1,lift:f=0}){E.subVectors(t,e),D.subVectors(n,e),k.crossVectors(E,D);let m=k.length()/2;k.normalize();let h=new P().copy(s??E);h.addScaledVector(k,-h.dot(k)),h.lengthSq()<1e-8&&h.copy(E),h.normalize();let g=new P().crossVectors(k,h),_=new P().subVectors(D,E),v=Math.max(Math.abs(E.dot(h)),Math.abs(D.dot(h)),Math.abs(_.dot(h))),y=Math.max(Math.abs(E.dot(g)),Math.abs(D.dot(g)),Math.abs(_.dot(g)));d||(c=[Math.max(.012,Math.min(c[0],y*1.05)),Math.max(.02,Math.min(c[1],v*1.05))]);let b=new P().copy(e).add(t).add(n).divideScalar(3),x=d?0:.7*Math.min(1,Math.max(c[0]/Math.max(y,1e-4),c[1]/Math.max(v,1e-4))),S=m/(c[0]*c[1])*2.6*l,C=Math.min(3e3,Math.floor(S+p()));for(let t=0;t<C;t++){let t=p(),n=p();t+n>1&&(t=1-t,n=1-n),ne.copy(e).addScaledVector(E,t).addScaledVector(D,n).lerp(b,x);let l=new P().copy(r).multiplyScalar(1-t-n).addScaledVector(i,t).addScaledVector(a,n).normalize();j.copy(s??E),j.addScaledVector(l,-j.dot(l)),j.lengthSq()<1e-6&&j.copy(E),j.normalize().addScaledVector(new P().crossVectors(l,j),(p()-.5)*.35),M(ne,l,j,c[0]*(.8+.4*p()),c[1]*(.75+.5*p()),o,u*(.88+.24*p()),f*(.4+1.2*p()))}}function oe(e,t,n,r={}){let i=e.index?e.toNonIndexed():e,a=i.attributes.position,o=i.attributes.normal,s=new b().getNormalMatrix(t);for(let e=0;e<a.count;e+=3){C.fromBufferAttribute(a,e).applyMatrix4(t),w.fromBufferAttribute(a,e+1).applyMatrix4(t),T.fromBufferAttribute(a,e+2).applyMatrix4(t);let i=new P().crossVectors(E.subVectors(w,C),D.subVectors(T,C)).normalize(),c=r.smooth?new P().fromBufferAttribute(o,e).applyMatrix3(s).normalize():i,l=r.smooth?new P().fromBufferAttribute(o,e+1).applyMatrix3(s).normalize():i,u=r.smooth?new P().fromBufferAttribute(o,e+2).applyMatrix3(s).normalize():i;re(C,w,T,c,l,u,n,r.tone??1),ie(C.clone(),w.clone(),T.clone(),c,l,u,n,r)}}let se=(e,t,n,r=0,i=[1,1,1])=>new c().compose(new P(e,t,n),new le().setFromAxisAngle(new P(0,1,0),r),new P(...i));function ce(e,t,n,r,i,a,o,s={}){let c=s.grain?new P(+(s.grain===`x`),+(s.grain===`y`),+(s.grain===`z`)):null;c&&s.rotY&&c.applyAxisAngle(new P(0,1,0),s.rotY),oe(new v(r,i,a),se(e,t,n,s.rotY??0),o,{...s,grain:c})}function N(e,n,r,i,a,o,s={}){oe(new t(s.top??i,i,a,s.sides??9),se(e,n,r,0).multiply(s.turn??new c),o,{smooth:!0,grain:s.grain??new P(0,1,0),...s})}function ue(e,t,n,r,{grain:i=`u`,stroke:a=[.07,.2],density:o=1,rows:s=0,holes:c=[],tone:l=1,detail:u=!1}={}){e=new P(...e),t=new P(...t),n=new P(...n);let d=new P().crossVectors(t,n).normalize(),f=(r,i)=>new P().copy(e).addScaledVector(t,r).addScaledVector(n,i),m=(e,t)=>c.some(n=>e>n[0]&&e<n[1]&&t>n[2]&&t<n[3]),h=[],g=0;for(let e of[...c].sort((e,t)=>e[0]-t[0]))e[0]>g&&h.push([g,e[0],0,1]),e[2]>0&&h.push([e[0],e[1],0,e[2]]),e[3]<1&&h.push([e[0],e[1],e[3],1]),g=e[1];g<1&&h.push([g,1,0,1]);let _=t.length(),v=n.length();for(let[e,c,u,p]of h){let m=f(e,u),h=f(c,u),g=f(c,p),_=f(e,p);if(re(m,h,g,d,d,d,r,l),re(m,g,_,d,d,d,r,l),s)continue;let v={grain:i===`u`?t:n,stroke:a,density:o,tone:l};ie(m,h,g,d,d,d,r,v),ie(m,g,_,d,d,d,r,v)}if(!s)return;let y=t.clone().normalize(),b=(e,t,n)=>e>.01&&e<.99&&!m(e,t)&&!m(e-n/2/_,t)&&!m(e+n/2/_,t),x=Math.max(1,Math.round(v/s)),S=v/x;for(let e=0;e<x;e++){let t=l*(.78+.44*p());for(let n=0;n<2;n++)for(let i=-p()*a[1];i<_;){let o=a[1]*(.7+.7*p()),s=(i+o/2)/_,c=(e+.5+(n?(p()-.5)*.3:0))/x,l=Math.min(o*1.15,_);b(s,c,l)||(l=o*.35),b(s,c,l)&&M(f(s,c),d,y,S*1.12,l,r,t*(.9+.2*p()),n*.002),i+=o*.9}if(u){for(let n=p()*a[1];n<_;){let i=a[1]*(.35+.6*p()),o=(n+i/2)/_,s=(e+.66+.16*p())/x;b(o,s,i)&&p()<.7&&M(f(o,s),d,y,S*.16,i,r,t*1.3,.008),n+=i*(1.1+p())}for(let n=p()*1.6;n<_;n+=.9+2.4*p()){let i=n/_,a=(e+.3+.4*p())/x;b(i,a,.14)&&(M(f(i,a),d,y,S*.34,S*.52,r,t*.5,.009),M(f(i,a),d,y,S*.14,S*.2,r,t*.28,.011))}}if(e>0)for(let t=0;t<_;){let n=a[1]*(.6+.6*p()),i=(t+n/2)/_,o=e/x;b(i,o,n)&&p()<.85&&M(f(i,o),d,y,S*.2,n,r,l*.32,.006),t+=n*.95}}}function de(e,t,n,r,i={}){C.set(...e),w.set(...t),T.set(...n);let a=new P().crossVectors(E.subVectors(w,C),D.subVectors(T,C)).normalize();re(C,w,T,a,a,a,r,i.tone??1),ie(C.clone(),w.clone(),T.clone(),a,a,a,r,{...i,grain:i.grain?new P(...i.grain):null})}function fe(){let t=(e,t)=>h.map(r=>`vec3(${(n[r][e]??n[r][t]).map(e=>e.toFixed(3))})`).join(`, `),s=h.length,c=`
      const vec3 PAL_L[${s}] = vec3[${s}](${t(`l`,`l`)});
      const vec3 PAL_M[${s}] = vec3[${s}](${t(`m`,`l`)});
      const vec3 PAL_S[${s}] = vec3[${s}](${t(`s`,`l`)});
      const vec3 PAL_O[${s}] = vec3[${s}](${t(`own`,`l`)});
      const float PAL_G[${s}] = float[${s}](${h.map(e=>n[e].glow===2?`2.0`:n[e].glow?`1.0`:`0.0`).join(`, `)});
      ${r}
      ${a}`,l=new i;l.setAttribute(`position`,new d(x.pos,3)),l.setAttribute(`normal`,new d(x.nrm,3)),l.setAttribute(`aPal`,new d(x.pal,1)),l.setAttribute(`aTone`,new d(x.tone,1));let p=new y(l,new ee({glslVersion:m,uniforms:e,vertexShader:`
        in float aPal; in float aTone;
        out vec3 vWorld; out vec3 vN; out float vPal; out float vTone;
        void main() { vWorld = position; vN = normal; vPal = aPal; vTone = aTone; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,fragmentShader:`
        ${te}
        ${c}
        in vec3 vWorld; in vec3 vN; in float vPal; in float vTone;
        layout(location = 0) out vec4 outC;
        void main() {
          float r = texture(tNoise, (vWorld.xz + vWorld.y) * 0.9).r;
          vec3 c = kitPaint(vWorld, normalize(vN), int(vPal + 0.5), vTone, r) * 0.82;
          outC = vec4(${u?`hazed(c, vWorld)`:`c`}, 1.0);
        }`}));p.frustumCulled=!1;let g=A(F(S.data.length/4,{aPos:[new Float32Array(S.pos),3],aNrm:[new Float32Array(S.nrm),3],aDir:[new Float32Array(S.dir),3],aData:[new Float32Array(S.data),4],aMore:[new Float32Array(S.more),2]}),O(e,{head:`in vec3 aPos; in vec3 aNrm; in vec3 aDir; in vec4 aData; in vec2 aMore;`+c,body:`
        void makeDab(inout Dab d) {
          vec3 Nn = normalize(aNrm);
          // seen from its outer side only
          if (dot(Nn, cameraPosition - aPos) < 0.0) { d.alive = 0.0; return; }
          vec4 r = hash4(aData.x);
          int k = int(aData.w + 0.5);
          vec3 c = kitPaint(aPos, Nn, k, aMore.x, r.y);
          float wild = PAL_G[k] > 0.5 ? 0.12 : 0.3;
          vec3 c1 = jitter(c, r.wzy, wild), c2 = c * 1.22 + vec3(0.012, 0.008, 0.004);
          d.pos = aPos;
          d.dir = aDir;
          d.size = aData.yz;
          d.c1 = ${u?`hazed(c1, aPos)`:`c1`};
          d.c2 = ${u?`hazed(c2, aPos)`:`c2`};
          d.seed = aData.x;
          d.turnabout = 1.0;
          d.lie = 1.0;
          d.nrm = Nn;
          d.height = 0.004 + aMore.y + 0.01 * r.z;
        }`,minPx:[1.5,3],maxPx:[4e3,4e3],cells:[0,8]}),f),_=new o;return _.add(p,g),{group:_,under:p,strokes:g,count:S.data.length/4}}return{stroke:M,add:oe,box:ce,round:N,quad:ue,tri:de,place:se,build:fe,rand:p}}var U=(e,t,n)=>new P(e,t,n);function Xe(t,n){let r=t.rand,i=(e,n,r,i,a,o,s)=>t.quad([e-r/2,a,n+i/2],[r,0,0],[0,0,-i],o,s),a=(e,t,n,r,i,a={})=>{let o=U(...t),s=U(...n),l=new c().lookAt(o,s,U(.01,1,.02));l.setPosition(o.clone().add(s).multiplyScalar(.5)),e.add(new v(r,r,o.distanceTo(s)),l,i,{grain:s.clone().sub(o).normalize(),stroke:[r*1.1,.16],...a})},o=(e,n,r,i,a,o={})=>t.add(new h(i,7,5),t.place(e,n,r),a,{smooth:!0,stroke:[i*.7,i*1.1],...o}),s=(e,n,r,i,a=.035)=>t.stroke(U(e,n,r),U(...i).normalize(),U(.2,1,.1),a*.55,a,`glint`,1,.014),l=(e,n,r,i,a,o,s,c,l=1)=>t.stroke(U(e,n,r),i,a,o,s,c,l,.006),u=(e,t,n,r)=>i(e,t,n,r,.027,`umbra`,{stroke:[.09,.24],density:1.7});u(1.2,.62,1.55,.92),u(1.2,1.42,.5,.36),u(.2,.98,.5,.36),u(-1.16,-1.05,.72,.6),u(1.95,-1.3,2,.2),u(.62,-1.33,.56,.16),u(-2.4,1.72,.2,1.2),u(-1.5,-1.62,.4,.34);{let e=U(.07,.029,1.72),n=U(1.1,0,0),r=U(1.6,0,-.62);for(let i of[0,1])for(let a of[0,1]){let o=e.clone().addScaledVector(n,i*.53).addScaledVector(r,a*.53);t.quad(o.toArray(),n.clone().multiplyScalar(.47).toArray(),r.clone().multiplyScalar(.47).toArray(),`moon`,{grain:`v`,stroke:[.1,.26],density:2.2})}}i(.9,.6,1.3,.24,.794,`crimson`,{stroke:[.05,.14]}),i(.9,.735,1.3,.03,.796,`ochre`,{stroke:[.025,.1]}),i(.9,.465,1.3,.03,.796,`ochre`,{stroke:[.025,.1]}),o(1.11,.9,.7,.045,`crimson`),o(1.19,.9,.76,.045,`green`),o(1.16,.905,.66,.04,`crimson`),s(1.1,.94,.72,[-.6,.7,-.2],.025),s(1.18,.94,.76,[-.6,.7,-.2],.025),t.round(.5,.8,.33,.11,.012,`cream`,{stroke:[.04,.07]}),t.box(.5,.835,.33,.09,.05,.06,`ochre`,{stroke:[.03,.05],rotY:.5}),a(t,[.34,.8,.27],[.56,.8,.2],.012,`iron`),t.round(1.4,.89,.8,.06,.2,`cream`,{top:.042,stroke:[.04,.08]});for(let e=0;e<7;e++){let n=e/7*Math.PI*2;t.stroke(U(1.4+Math.cos(n)*.058,.88,.8+Math.sin(n)*.058),U(Math.cos(n),0,Math.sin(n)),U(-Math.sin(n),0,Math.cos(n)),.018,.045,`blue`,1,.006)}s(1.36,.93,.76,[-.7,.4,-.5]),s(1.29,.86,.4,[-.8,.4,-.2],.025);for(let e=0;e<16;e++)l(-2.598,1.21+.22*r(),-.55+1.1*r(),U(1,0,0),U(0,1,(r()-.5)*.5),.07,.17,`soot`,.8+.5*r());t.round(-2.74,.62,0,.11,.16,`iron`,{top:.14,stroke:[.05,.09]}),a(t,[-2.74,.72,0],[-2.74,1.19,0],.014,`iron`),s(-2.63,.66,.04,[1,.3,.2]),a(t,[-2.06,.09,-.86],[-2.5,1.02,-.74],.018,`iron`),a(t,[-2,.09,-.74],[-2.46,.95,-.68],.018,`iron`),t.box(-2.03,.1,-.74,.12,.02,.1,`iron`,{stroke:[.04,.06]}),s(-2.14,.3,.74,[.4,.7,-.6]),s(-2.59,1.71,-.72,[1,.4,.2]),s(-2.62,1.67,-.48,[1,.4,.2],.025),s(-2.6,1.74,.28,[1,.4,-.2]),s(-2.93,1.67,-1.3,[1,.1,.3],.05),s(-2.93,1.47,-1.71,[1,.1,.3],.04);for(let e of[-.9,.9])n.box(e,2.44,0,.16,.16,4.8,`wood`,{grain:`z`,stroke:[.14,.6],tone:.72});let d=new c().makeRotationX(Math.PI);for(let[e,n]of[[-1.5,`green`],[-1.12,`ochre`],[-.74,`green`],[1.9,`ochre`]])t.add(new re(.09,.34,6),t.place(-.9,2.14,e).multiply(d),n,{stroke:[.03,.1],grain:U(0,1,0),tone:.85}),a(t,[-.9,2.3,e],[-.9,2.37,e],.012,`wood`);for(let e=0;e<6;e++)o(.9+(e%2?.035:-.035),2.3-e*.075,-1.6,.045,e%3?`cream`:`ochre`);a(t,[.9,2.36,.6],[.9,2.08,.6],.012,`iron`),t.round(.9,2.06,.6,.085,.03,`iron`,{top:.03,stroke:[.04,.05]}),t.round(.9,1.985,.6,.045,.11,`flame`,{stroke:[.03,.06]}),t.round(.9,1.92,.6,.06,.025,`iron`,{stroke:[.04,.05]});let f=(e,n,i,a,o)=>{for(let[s,c]of[[0,0],[.5,0],[0,.5],[.5,.5]])for(let[l,u]of[[0,0],[1,0],[0,1],[1,1]])for(let d=0;d<(u?2:4);d++){let d=l?-1:1,f=u?-1:1,p=(.1+.8*r())*Math.PI/2,m=.05+.09*r(),h=Math.cos(p)*d,g=Math.sin(p)*f,_=U(...e).addScaledVector(n,(s+l*.5)*i+d*.035+h*m/2).add(U(0,(c+u*.5)*a+f*.03+g*m/2,0));t.stroke(_,o,U(0,g,0).addScaledVector(n,h),.024,m,`frost`,.7+.5*r(),.002)}};f([-.9,1,-2.385],U(1,0,0),1.2,.9,U(0,0,1)),f([-1.7,1,2.385],U(1,0,0),1.1,.9,U(0,0,-1)),f([2.985,1,.1],U(0,0,1),1.2,.9,U(-1,0,0)),t.round(-1.45,1.05,2.3,.055,.1,`crimson`,{top:.07,stroke:[.04,.07]}),t.add(new re(.1,.24,6),t.place(-1.45,1.22,2.3),`green`,{stroke:[.03,.09],grain:U(0,1,0)}),t.box(2.9,1.02,1.06,.14,.04,.2,`blue`,{stroke:[.04,.1]}),t.box(2.9,1.06,1.05,.13,.035,.18,`crimson`,{stroke:[.04,.1],rotY:.2});for(let e=1;e<5;e++)for(let n=-2.33;n<-1.37;n+=.085)t.stroke(U(.95+.28*e,.542,n),U(0,1,0),U(0,0,1),.012,.05,`cream`,1,.004);for(let e=1;e<3;e++)for(let n=.98;n<2.34;n+=.085)t.stroke(U(n,.542,-2.36+.333*e),U(0,1,0),U(1,0,0),.012,.05,`cream`,1,.004);t.box(2.42,.66,-1.62,.3,.1,.32,`teal`,{stroke:[.06,.12],rotY:.3});for(let e=0;e<9;e++){let n=e/9*Math.PI*2;t.stroke(U(2.6+Math.cos(n)*.12,.688,-1.86+Math.sin(n)*.2),U(0,1,0),U(-Math.sin(n),0,Math.cos(n)),.02,.05,e%2?`crimson`:`blue`,1,.004)}t.box(2.88,1.6,-1.75,.2,.035,1,`wood`,{grain:`z`}),[`crimson`,`ochre`,`crimson`,`green`,`ochre`].forEach((e,n)=>{let r=-2.15+n*.2;t.round(2.88,1.69,r,.055,.14,e,{stroke:[.035,.07]}),t.round(2.88,1.77,r,.058,.025,`cream`,{stroke:[.03,.05]}),s(2.83,1.71,r+.02,[-1,.3,.3],.03)});for(let e of[1.25,1.75])for(let t=0;t<9;t++)l(-2.6+r()*(e>1.5?.8:1.15),e+.1+.1*r(),-2.188,U(0,0,1),U(1,0,0),.012,.035,`ochre`,1.3);[`teal`,`cream`,`crimson`,`ochre`].forEach((e,n)=>t.round(-2.5+n*.27,1.13,-2.3,.04,.08,e,{stroke:[.03,.05]}));{let e=U(.98,-.2,0),n=U(.2,.98,0),r=U(0,0,1);for(let i of[1.33,1.71])for(let a of[1.33,1.61,1.89,2.17])for(let o=0;o<9;o++){let s=o/9*Math.PI*2,c=U(-2.69,i,a).addScaledVector(e,.016);t.stroke(c.addScaledVector(n,Math.sin(s)*.085).addScaledVector(r,Math.cos(s)*.085),e,n.clone().multiplyScalar(Math.cos(s)).addScaledVector(r,-Math.sin(s)),.016,.034,`blue`,1,.004)}}for(let e of[-1.6,-.95,-.3])for(let[n,r,i]of[[.2,.058,`ochre`],[.1,.062,`blue`]])t.quad([e,r,.1+n],[n,0,-n],[-n,0,-n],i,{stroke:[.05,.1]});for(let e=-.68;e<.9;e+=.055)t.stroke(U(.25,.031,e),U(0,1,0),U(1,0,(r()-.5)*.4),.018,.1,`cream`,.8+.3*r(),.002);i(1.75,2.05,.9,.5,.03,`ochre`,{stroke:[.05,.14],tone:.8}),i(1.75,2.17,.9,.05,.034,`crimson`,{stroke:[.03,.1]}),i(1.75,1.93,.9,.05,.034,`crimson`,{stroke:[.03,.1]}),i(2.6,1.85,.6,.5,.028,`teal`,{stroke:[.06,.14],tone:.55,density:.7});for(let e of[1.78,1.94])t.box(2.62,.14,e,.1,.26,.11,`soot`,{stroke:[.05,.1],tone:1.6}),t.box(2.56,.05,e,.22,.08,.11,`soot`,{stroke:[.05,.1],tone:1.6});a(t,[2.8,.03,2.12],[2.9,1.95,2.3],.07,`crimson`,{stroke:[.05,.3]}),a(t,[2.68,.03,2.2],[2.8,1.92,2.32],.07,`crimson`,{stroke:[.05,.3]}),a(t,[2.58,.03,2.28],[2.62,1.5,2.34],.02,`wood`);for(let n of[-.22,.14]){t.add(new e(.16,.016,4,12),t.place(n,1.5,2.36,0,[.62,1.5,1]),`wood`,{stroke:[.02,.08]});for(let e of[-.08,.02,.12])a(t,[n-.09,1.5+e,2.36],[n+.09,1.5+e,2.36],.01,`cream`)}t.box(-1.45,.475,-1,.44,.05,.44,`teal`,{stroke:[.06,.12]});{let e=U(-1,0,0),n=U(0,1,0),i=2.95;t.box(2.975,1.5,-.6,.03,.54,.68,`wood`,{tone:.65}),t.quad([2.957,1.27,-.9],[0,0,.6],[0,.46,0],`ochre`,{stroke:[.05,.09],tone:.95});for(let t=0;t<9;t++)l(i,1.29+.05*r(),-.88+.56*r(),e,U(0,.1,1),.03,.09,`fur`,.7+.5*r());for(let t of[-.84,-.71,-.47,-.38])l(i,1.5,t,e,n,.022+.012*r(),.34,`soot`,1.4);for(let t=0;t<16;t++)l(i,1.56+.14*r(),-.88+.56*r(),e,U(0,r()-.5,1),.04,.07,t%3?`crimson`:`fur`,.9+.3*r());l(2.9480000000000004,1.5,-.6,e,U(0,1,.5),.018,.2,`glint`,.75),l(2.947,1.365,-.6,e,n,.026,.06,`blue`,1.2),l(2.946,1.402,-.6,e,U(0,0,1),.012,.036,`glint`,.9)}}var Ze=(e,t,n)=>new P(e,t,n),Qe=.654,$e=e=>4.25-Qe*Math.abs(e),et=(e,t)=>.22+.12*N(e*.8+3,t*.9)+.05*N(e*2.3,t*2.1+5)+.07*Math.exp(-((t/.5)**2));function tt(e){let{rand:t}=e,n={grain:`v`,stroke:[.14,.6]};e.quad([-3.55,2.138,3],[0,1.962,-3],[7.1,0,0],`frame`,n),e.quad([3.55,2.138,-3],[0,1.962,3],[-7.1,0,0],`frame`,n),e.quad([-3.55,2.138,3],[7.1,0,0],[0,.15,0],`frame`,{stroke:[.12,.6]}),e.quad([3.55,2.138,-3],[-7.1,0,0],[0,.15,0],`frame`,{stroke:[.12,.6]});let r={stroke:[.12,.6]};e.quad([-3.55,2.138,3],[0,.15,0],[0,1.962,-3],`frame`,{...r,grain:`v`}),e.quad([-3.55,2.138,-3],[0,1.962,3],[0,.15,0],`frame`,r),e.quad([3.55,2.138,3],[0,1.962,-3],[0,.15,0],`frame`,r),e.quad([3.55,2.138,-3],[0,.15,0],[0,1.962,3],`frame`,{...r,grain:`v`});let o=[-3.58,-3.68,-3.48],s=[.04,.6,1];for(let e=-3.2;e<3.21;e+=.4)o.push(e),s.push(1);o.push(3.48,3.68,3.58),s.push(1,.6,.04);let l=[2.86,2.5,2.14,1.78,1.42,1.06,.7,.35,0],u=o.length,d=3+l.length;for(let n of[1,-1]){let r=new Float32Array(u*d*3);for(let e=0;e<d;e++)for(let t=0;t<u;t++){let i=o[t],a=s[t],c=.05*N(i*1.1,7.3+n),d,f;e===0?(d=3.03,f=2.25):e===1?(d=3.13+c,f=2.25+.1*a):e===2?(d=3.09+c,f=2.25+.25*a):(d=l[e-3],f=$e(d)+et(i,d*n)*a),r.set([i,f,d*n],(t+e*u)*3)}let f=[],p=[];for(let e=0;e<d-1;e++)for(let t=0;t<u-1;t++){let r=t+e*u,i=r+1,a=i+u,o=r+u;(e<2?f:p).push(...n>0?[r,i,a,r,a,o]:[r,a,i,r,o,a])}let m=new i;m.setAttribute(`position`,new a(r,3)),m.setIndex([...f,...p]),m.computeVertexNormals();let h=e=>{let t=new i;return t.setAttribute(`position`,m.attributes.position),t.setAttribute(`normal`,m.attributes.normal),t.setIndex(e),t},g=new c;e.add(h(p),g,`snow`,{smooth:!0,free:!0,lift:.02,grain:Ze(0,-.55,n*.84),stroke:[.3,.62],density:2.1}),e.add(h(f),g,`snow`,{smooth:!0,grain:Ze(1,0,0),stroke:[.15,.32],density:1.7});let _=Ze(0,.84,n*.55);for(let r=0;r<260;r++){let i=-3.3+6.6*t(),a=(.15+2.6*t())*n,o=et(i,a)-.22,s=Ze(i,$e(a)+et(i,a)+.05,a),c=Ze(1,(t()-.5)*.3,(t()-.5)*.5);o>.05?e.stroke(s,_,c,.07,.24+.2*t(),`ice`,1,.01):o<-.06&&r%2&&e.stroke(s,_,Ze(.3,-.55,n*.84),.2,.45+.3*t(),`snow`,.72,.01)}for(let r=0;r<26;r++){let r=-3.4+6.8*t(),i=.14+.45*t()*t();e.stroke(Ze(r,2.26-i/2,n*3.07),Ze(0,0,n),Ze(0,1,0),.045,i,`ice`,1,.01)}}}var W=(e,t,n)=>new P(e,t,n);function nt(e){let t=[z.x,z.y,z.z],n=(e,t,n)=>W(z.x+e,z.y+t,z.z+n),r=n(-2.4,.6,0),i=n(.6,1.03,.5);e.uFire={value:new se(r.x,r.y,r.z,1)},e.uCandle={value:new se(i.x,i.y,i.z,.5)},e.uPane={value:n(-.3,1.45,-2.4)},e.uWarm.value[0].set(...n(-1.15,1.3,2.75).toArray(),.75),e.uWarm.value[1].set(...n(1.75,1.1,2.75).toArray(),1.1),e.uWarm.value[2].set(...n(-.3,1.3,-2.75).toArray(),-.7),e.uRoom.value.set(z.x,z.z,3.15,2.55);let a=Ye(e,{origin:t,seed:811,haze:!0,order:3,head:I,palettes:{log:{l:[.2,.19,.2],m:[.085,.075,.09],s:[.028,.026,.045],own:[.55,.36,.2]},snow:{l:[.42,.6,.74],own:[.95,.95,.95]},stone:{l:[.22,.26,.3],m:[.09,.11,.14],s:[.03,.04,.06],own:[.5,.45,.4]},frame:{l:[.13,.12,.13],m:[.06,.055,.065],s:[.022,.02,.035],own:[.4,.26,.15]},door:{l:[.2,.17,.17],m:[.09,.075,.08],s:[.03,.026,.04],own:[.62,.36,.18]},ice:{l:[.5,.75,.85],m:[.25,.45,.6],s:[.1,.2,.35],own:[1,.9,.7]},pane:{l:[1,.7,.28],glow:!0}},light:`
      vec3 kitPaint(vec3 P, vec3 Nn, int k, float tone, float r) {
        float x = moonOn(P, Nn);
        // snow is never one white: it is packed here and crusted there, and a stroke of it may be laid darker
        vec3 c = k == 1 ? snowPaint(x, r, 0.7 * auroraOn(P.xz, Nn), 0.15 + 0.6 * texture(tNoise, P.xz / 2.7 + P.y * 0.3).r) * mix(1.0, tone, 0.75) : paint3(PAL_L[k], PAL_M[k], PAL_S[k], x, r) * tone;
        c = lampOn(c, PAL_O[k], P, Nn);
        vec3 lit = PAL_L[k] * tone * (0.82 + 0.18 * sin(uTime * 6.0 + P.x * 7.0 + P.y * 5.0));
        return PAL_G[k] > 0.5 ? lit : c;
      }`}),s={rows:.27,stroke:[.27,1.1],detail:!0};a.quad([-3.2,0,2.6],[6.4,0,0],[0,2.4,0],`log`,{...s,holes:[[.234,.406,.417,.792],[.695,.852,0,.833]]}),a.quad([3.2,0,-2.6],[-6.4,0,0],[0,2.4,0],`log`,{...s,holes:[[.453,.641,.417,.792]]}),a.quad([-3.2,0,-2.6],[0,0,5.2],[0,2.4,0],`log`,s),a.quad([3.2,0,2.6],[0,0,-5.2],[0,2.4,0],`log`,{...s,holes:[[.25,.481,.417,.792]]}),a.quad([3.16,1,1.3],[0,0,-1.2],[0,.9,0],`pane`,{stroke:[.14,.22],density:1.3}),a.box(3.21,1.45,.7,.05,.9,.045,`frame`),a.box(3.21,1.45,.7,.05,.045,1.2,`frame`),a.box(3.21,.97,.7,.12,.07,1.34,`frame`),a.box(3.21,1.93,.7,.1,.07,1.34,`frame`),a.box(3.21,1.45,1.335,.1,.96,.07,`frame`),a.box(3.21,1.45,.065,.1,.96,.07,`frame`),a.box(3.3,2,.7,.2,.09,1.4,`snow`,{stroke:[.1,.3]}),a.tri([-3.2,2.4,-2.6],[-3.2,2.4,2.6],[-3.2,4.1,0],`log`,{stroke:[.24,.8],grain:[0,0,1]}),a.tri([3.2,2.4,2.6],[3.2,2.4,-2.6],[3.2,4.1,0],`log`,{stroke:[.24,.8],grain:[0,0,1]}),tt(a),a.box(-3.65,2.45,0,.9,4.9,1,`stone`,{stroke:[.17,.26]}),a.box(-3.65,4.99,0,1.02,.18,1.12,`snow`,{stroke:[.2,.4]});for(let[e,t,n]of[[-1.7,2.56,1],[.3,-2.56,-1]]){a.quad([e,1,t],[1.1*n,0,0],[0,.9,0],`pane`,{stroke:[.14,.22],density:1.3});let r=e+.55*n,i=t+.05*n;a.box(r,1.45,i,.045,.9,.05,`frame`),a.box(r,1.45,i,1.1,.045,.05,`frame`),a.box(r,.97,i,1.24,.07,.12,`frame`),a.box(r,1.93,i,1.24,.07,.1,`frame`),a.box(e-.035*n,1.45,i,.07,.96,.1,`frame`),a.box(e+1.135*n,1.45,i,.07,.96,.1,`frame`),a.box(r,2,t+.1*n,1.3,.09,.2,`snow`,{stroke:[.1,.3]})}a.box(1.2,1,2.62,.1,2,.14,`frame`),a.box(2.3,1,2.62,.1,2,.14,`frame`),a.box(1.75,2.05,2.62,1.2,.1,.14,`frame`),a.box(2.42,1,3.12,.07,1.96,1,`door`,{grain:`y`,stroke:[.16,.7]}),a.box(1.75,.03,3,1.5,.06,.7,`stone`,{stroke:[.16,.3]}),a.box(-2.6,.45,2.85,1.1,.9,.45,`door`,{stroke:[.13,.16],density:1.4}),a.box(-2.6,.95,2.87,1.2,.14,.55,`snow`,{stroke:[.2,.4]}),a.box(-.3,1.04,-2.68,1.24,.09,.15,`snow`,{stroke:[.1,.3]}),a.box(-1.15,1.04,2.68,1.24,.09,.15,`snow`,{stroke:[.1,.3]}),a.box(3.28,1.04,.7,.15,.09,1.3,`snow`,{stroke:[.1,.3]});let l=a.build(),u=n=>Ye(e,{origin:t,seed:n,order:3,head:I,palettes:{wall:{l:[.8,.46,.2],m:[.42,.2,.11],s:[.13,.062,.065]},floor:{l:[.72,.43,.2],m:[.37,.2,.11],s:[.11,.06,.06]},stone:{l:[.74,.62,.5],m:[.38,.3,.27],s:[.12,.1,.12]},soot:{l:[.2,.1,.07],m:[.08,.045,.04],s:[.03,.02,.03]},wood:{l:[.62,.35,.16],m:[.31,.16,.09],s:[.09,.05,.05]},iron:{l:[.32,.27,.26],m:[.12,.1,.12],s:[.04,.035,.05]},crimson:{l:[.86,.17,.12],m:[.5,.07,.09],s:[.18,.03,.07]},ochre:{l:[.96,.7,.25],m:[.6,.4,.14],s:[.2,.13,.08]},teal:{l:[.2,.56,.55],m:[.1,.3,.34],s:[.04,.11,.16]},blue:{l:[.28,.4,.76],m:[.14,.2,.45],s:[.05,.07,.2]},green:{l:[.32,.6,.3],m:[.14,.32,.17],s:[.05,.12,.09]},cream:{l:[.98,.9,.72],m:[.66,.56,.45],s:[.24,.2,.22]},fur:{l:[.92,.56,.24],m:[.52,.28,.14],s:[.17,.09,.07]},ember:{l:[1,.42,.07],glow:!0},flame:{l:[1,.86,.5],glow:!0},umbra:{l:[.26,.13,.1],m:[.13,.065,.065],s:[.05,.028,.045]},glint:{l:[1,.93,.7],glow:2},frost:{l:[.5,.72,.82],glow:2},moon:{l:[.36,.44,.46],glow:2}},light:`
      uniform vec4 uFire; uniform vec4 uCandle; uniform vec3 uPane;
      // How lit a spot of the room is: by the fire, the candle, and the lantern he brings in.
      float roomLight(vec3 P, vec3 Nn) {
        vec3 to = uFire.xyz - P;
        float d2 = dot(to, to);
        float f = uFire.w * clamp(dot(Nn, to) * inversesqrt(d2 + 1e-4) * 0.75 + 0.38, 0.0, 1.0) / (0.5 + d2 * 0.17);
        to = uCandle.xyz - P; d2 = dot(to, to);
        f += uCandle.w * clamp(dot(Nn, to) * inversesqrt(d2 + 1e-4) * 0.7 + 0.4, 0.0, 1.0) / (0.2 + d2 * 1.2);
        return clamp(0.06 + f + lampAt(P, Nn) * 0.7, 0.0, 1.0);
      }
      vec3 kitPaint(vec3 P, vec3 Nn, int k, float tone, float r) {
        vec3 lit = PAL_L[k] * tone * (PAL_G[k] > 1.5 ? 1.0 : 0.8 + 0.2 * sin(uTime * 9.0 + P.z * 23.0 + P.y * 17.0));
        float x = roomLight(P, Nn);
        vec3 c = paint3(PAL_L[k], PAL_M[k], PAL_S[k], x, r) * tone;
        // the night comes in at the north window, green and cool, where the fire does not reach
        vec3 to = uPane - P;
        float night = clamp(dot(Nn, to) * 0.5 + 0.5, 0.0, 1.0) / (1.0 + dot(to, to) * 0.5);
        c += vec3(0.01, 0.085, 0.07) * night * (1.0 - x) * uGlow.x;
        return PAL_G[k] > 0.5 ? lit : c;
      }`}),d=u(4127),f=u(77),p={rows:.2,stroke:[.2,1.2],detail:!0},m={rows:.27,stroke:[.27,1.1],detail:!0};d.quad([-3,.02,2.4],[6,0,0],[0,0,-4.8],`floor`,p),d.quad([-3,0,-2.4],[6,0,0],[0,2.4,0],`wall`,{...m,holes:[[.35,.55,.417,.792]]}),d.quad([3,0,2.4],[-6,0,0],[0,2.4,0],`wall`,{...m,holes:[[.125,.292,0,.833],[.6,.783,.417,.792]]}),d.quad([-3,0,2.4],[0,0,-4.8],[0,2.4,0],`wall`,m),d.quad([3,0,-2.4],[0,0,4.8],[0,2.4,0],`wall`,{...m,holes:[[.521,.771,.417,.792]]}),d.box(2.96,1.45,.7,.05,.9,.04,`wood`),d.box(2.96,1.45,.7,.05,.04,1.2,`wood`),d.box(2.92,.97,.7,.2,.06,1.36,`wood`,{grain:`z`}),d.box(2.96,1.93,.7,.08,.07,1.32,`wood`),d.box(2.96,1.45,.07,.08,.96,.07,`wood`),d.box(2.96,1.45,1.33,.08,.96,.07,`wood`),d.box(2.91,2.04,.7,.035,.035,1.9,`iron`);for(let e of[-.26,1.3])d.quad([2.94,.86,e],[0,0,.36],[0,1.17,0],`crimson`,{grain:`v`,stroke:[.06,.4]});d.round(2.88,1.07,.38,.022,.14,`cream`,{stroke:[.03,.06]}),d.stroke(W(2.88,1.19,.38),W(-.9,.2,.3).normalize(),W(0,1,0),.045,.09,`flame`,1,.01),d.tri([-3,2.4,2.4],[-3,2.4,-2.4],[-3,3.95,0],`wall`,{stroke:[.24,.8],grain:[0,0,1]}),d.tri([3,2.4,-2.4],[3,2.4,2.4],[3,3.95,0],`wall`,{stroke:[.24,.8],grain:[0,0,1]}),f.quad([3,2.4,2.4],[-6,0,0],[0,1.55,-2.4],`wood`,{...p,tone:.7}),f.quad([-3,2.4,-2.4],[6,0,0],[0,1.55,2.4],`wood`,{...p,tone:.7});let g={stroke:[.15,.22]};d.box(-2.8,.6,-.78,.4,1.2,.34,`stone`,g),d.box(-2.8,.6,.78,.4,1.2,.34,`stone`,g),d.box(-2.8,1.36,0,.4,.32,1.9,`stone`,g),d.box(-2.86,2,0,.28,.96,1.5,`stone`,g),d.box(-2.5,.04,0,1,.08,2,`stone`,{stroke:[.2,.3]}),d.quad([-2.97,.08,.61],[0,0,-1.22],[0,1.12,0],`soot`,{stroke:[.14,.24]});let _=new c().makeRotationX(Math.PI/2);d.round(-2.74,.17,-.05,.065,.62,`soot`,{turn:_,grain:W(0,0,1),stroke:[.06,.2]}),d.round(-2.66,.2,.08,.055,.55,`ember`,{turn:new c().makeRotationX(Math.PI/2).premultiply(new c().makeRotationY(.5)),grain:W(0,0,1),stroke:[.05,.12]}),d.box(-2.7,.1,0,.34,.04,.6,`ember`,{stroke:[.05,.08],density:1.5}),d.box(-2.68,1.55,0,.6,.06,2.06,`wood`,{grain:`z`,stroke:[.1,.5]}),d.round(-2.66,1.67,-.72,.075,.18,`teal`,{stroke:[.05,.1]}),d.round(-2.68,1.65,-.48,.055,.14,`ochre`,{stroke:[.04,.08]}),d.round(-2.66,1.7,.28,.06,.24,`blue`,{stroke:[.04,.1],top:.03}),d.round(-2.66,1.68,.7,.024,.2,`cream`,{stroke:[.03,.08]}),d.stroke(W(-2.66,1.83,.7),W(1,0,0),W(0,1,0),.05,.1,`flame`,1,.01),d.add(new h(.15,9,7),d.place(-2.22,.22,.78,0,[1,.85,1]),`iron`,{smooth:!0,stroke:[.06,.1]}),d.round(-2.22,.37,.78,.05,.04,`iron`,{stroke:[.04,.05]});for(let e=0;e<9;e++){let t=e<4?0:e<7?1:2,n=e<4?e:e<7?e-4:e-7;d.round(-2.72,.09+t*.15,-1.3-n*.17-t*.085,.078,.5,e%3?`wood`:`ochre`,{turn:new c().makeRotationZ(Math.PI/2),grain:W(1,0,0),stroke:[.06,.2],tone:.8+.3*d.rand()})}d.round(-2.955,1.6,-1.35,.15,.03,`iron`,{turn:new c().makeRotationZ(Math.PI/2),stroke:[.05,.1]}),d.round(-2.955,1.42,-1.75,.11,.03,`iron`,{turn:new c().makeRotationZ(Math.PI/2),stroke:[.05,.1]});let b=(e,t,n,r,i,a,o)=>d.quad([e-n/2,i,t+r/2],[n,0,0],[0,0,-r],a,o),S={stroke:[.06,.15]};b(-.95,.1,2.3,1.6,.03,`ochre`,S),b(-.95,.1,2.1,1.4,.036,`teal`,S),b(-.95,.1,1.86,1.16,.042,`crimson`,S),b(-.95,.1,.8,.44,.048,`ochre`,S),b(-.95,.1,.5,.2,.054,`blue`,S),d.add(new h(1,10,7),d.place(-1.55,.16,.42,.5,[.3,.13,.2]),`fur`,{smooth:!0,stroke:[.05,.1],grain:W(1,0,.4)}),d.add(new h(.085,8,6),d.place(-1.33,.17,.57),`fur`,{smooth:!0,stroke:[.04,.06]});for(let e of[-.045,.045])d.add(new re(.03,.06,5),d.place(-1.32,.26,.57+e),`fur`,{stroke:[.02,.04]});d.box(-1.45,.42,-1,.5,.06,.5,`wood`,{grain:`x`}),d.box(-1.2,.83,-1,.06,.82,.5,`wood`,{grain:`y`});for(let[e,t]of[[-.21,-.21],[-.21,.21],[.21,-.21],[.21,.21]])d.box(-1.45+e,.2,-1+t,.05,.4,.05,`wood`,{grain:`y`});d.box(-1.2,1,-1,.1,.5,.54,`crimson`,{stroke:[.07,.16]}),d.box(-1.2,.86,-1,.105,.07,.545,`ochre`,{stroke:[.05,.12]}),d.box(.9,.76,.6,1.3,.06,.8,`wood`,{grain:`x`,stroke:[.1,.5]});for(let[e,t]of[[-.57,-.32],[-.57,.32],[.57,-.32],[.57,.32]])d.box(.9+e,.365,.6+t,.07,.73,.07,`wood`,{grain:`y`});d.round(.6,.89,.5,.024,.2,`cream`,{stroke:[.03,.08]}),d.stroke(W(.6,1.04,.5),W(.6,.3,.7).normalize(),W(0,1,0),.05,.1,`flame`,1,.01),d.round(1.15,.825,.72,.13,.07,`teal`,{top:.15,stroke:[.05,.09]}),d.box(.95,.845,.38,.28,.11,.15,`ochre`,{stroke:[.05,.09],rotY:.4}),d.round(1.32,.84,.42,.045,.1,`crimson`,{stroke:[.03,.06]}),b(.47,.82,.17,.24,.795,`cream`,{stroke:[.04,.08]}),b(.66,.82,.17,.24,.797,`cream`,{stroke:[.04,.08],tone:.9}),d.round(.95,.225,1.38,.17,.45,`wood`,{stroke:[.07,.2]}),d.round(-.05,.225,.95,.17,.45,`wood`,{stroke:[.07,.2]}),d.box(1.95,.26,-1.86,2,.52,1,`wood`,{grain:`x`,stroke:[.1,.5]}),d.box(2.94,.62,-1.86,.08,1.24,1,`wood`,{grain:`z`}),d.box(2.6,.61,-1.86,.5,.15,.76,`cream`,{stroke:[.08,.16]});let C=[`crimson`,`ochre`,`teal`,`cream`,`blue`,`green`,`crimson`,`blue`,`ochre`,`green`,`cream`,`teal`,`ochre`,`crimson`,`blue`];for(let e=0;e<5;e++){for(let t=0;t<3;t++)b(1.09+e*.28,-2.19+t*.333,.28,.333,.535+.002*((e+t)%2),C[e*3+t],{stroke:[.06,.12]});d.quad([.95+e*.28,.2,-1.355],[.28,0,0],[0,.335,0],C[(e*3+7)%15],{stroke:[.06,.12]})}for(let e of[1.25,1.75]){d.box(-1.97,e,-2.28,1.46,.04,.22,`wood`,{grain:`x`});let t=[`crimson`,`blue`,`green`,`ochre`,`cream`,`teal`];for(let n=-2.64,r=0;n<(e>1.5?-1.75:-1.4);r++){let r=.045+.035*d.rand(),i=.2+.09*d.rand();d.box(n+r/2,e+.02+i/2,-2.27,r,i,.16,t[Math.floor(d.rand()*6)],{grain:`y`,stroke:[.04,.12]}),n+=r+.004}}d.round(-1.55,1.87,-2.27,.07,.2,`teal`,{stroke:[.04,.09]}),d.round(-1.37,1.84,-2.27,.055,.14,`ochre`,{stroke:[.04,.08]});for(let[e,t,n]of[[-.3,-2.36,1],[-1.15,2.36,-1]]){d.box(e,1.45,t,.04,.9,.05,`wood`),d.box(e,1.45,t,1.2,.04,.05,`wood`),d.box(e,.97,t+.04*n,1.36,.06,.2,`wood`,{grain:`x`}),d.box(e,1.93,t,1.32,.07,.08,`wood`),d.box(e-.63,1.45,t,.07,.96,.08,`wood`),d.box(e+.63,1.45,t,.07,.96,.08,`wood`),d.box(e,2.04,t+.05*n,1.9,.035,.035,`iron`);for(let r of[-1,1]){let i=Math.min(e+r*.6,e+r*.96),a=n>0?i:i+.36;d.quad([a,.86,t+.06*n],[.36*n,0,0],[0,1.17,0],`crimson`,{grain:`v`,stroke:[.06,.4]})}}for(let e of[-.72,.1])d.round(e,1.07,-2.26,.022,.14,`cream`,{stroke:[.03,.06]}),d.stroke(W(e,1.19,-2.26),W(.3,.2,.9).normalize(),W(0,1,0),.045,.09,`flame`,1,.01);d.box(-2.74,.45,1.75,.5,.9,1.15,`wood`,{grain:`z`,stroke:[.1,.4]}),d.box(-2.86,1.4,1.75,.26,1,1.15,`wood`,{grain:`y`,stroke:[.1,.4],tone:.8});for(let e of[1.18,1.56]){d.box(-2.72,e,1.75,.3,.035,1.12,`wood`,{grain:`z`});for(let t of[1.33,1.61,1.89,2.17])d.round(-2.69,e+.15,t,.115,.025,d.rand()<.3?`teal`:`cream`,{turn:new c().makeRotationZ(Math.PI/2-.2),stroke:[.05,.08]})}d.round(-2.76,2,1.4,.08,.2,`green`,{stroke:[.04,.09]}),d.round(-2.76,1.97,1.72,.065,.14,`crimson`,{stroke:[.04,.08]}),d.round(-2.76,2.02,2.05,.07,.24,`ochre`,{stroke:[.04,.1],top:.035}),d.round(-2.71,2.05,0,.19,.03,`cream`,{turn:new c().makeRotationZ(Math.PI/2),stroke:[.05,.08]}),d.round(-2.715,2.05,0,.215,.022,`wood`,{turn:new c().makeRotationZ(Math.PI/2),stroke:[.03,.08],tone:.7});for(let[e,t]of[[-.95,`green`],[.93,`ochre`],[1.02,`green`]])d.add(new re(.07,.3,6),d.place(-2.5,1.36,e).multiply(new c().makeRotationX(Math.PI)),t,{stroke:[.03,.1],grain:W(0,1,0)});let ee=(e,t,n,r,i,a)=>{d.box(e,t,-2.375,n,r,.03,`wood`,{tone:.75}),d.quad([e-n/2+.04,t-r/2+.04,-2.355],[n-.08,0,0],[0,r-.08,0],i,{stroke:[.04,.08]}),d.quad([e-n/4,t-r/4,-2.35],[n/2,0,0],[0,r/3,0],a,{stroke:[.04,.07]})};ee(1.35,1.72,.5,.4,`blue`,`cream`),ee(1.95,1.8,.34,.44,`ochre`,`crimson`),d.box(2.55,1.86,-2.36,.5,.05,.05,`wood`),d.quad([2.36,1.02,-2.33],[.2,0,0],[0,.84,0],`blue`,{grain:`v`,stroke:[.07,.3]}),d.quad([2.62,1.2,-2.33],[.12,0,0],[0,.66,0],`crimson`,{grain:`v`,stroke:[.05,.25]}),d.box(.62,.24,-1.86,.5,.48,.9,`teal`,{grain:`z`,stroke:[.08,.3]}),d.box(.62,.5,-1.86,.54,.05,.94,`wood`,{grain:`z`}),d.box(.62,.57,-1.8,.4,.1,.5,`ochre`,{stroke:[.06,.14]}),d.box(.62,.65,-1.8,.36,.06,.46,`crimson`,{stroke:[.06,.14]}),b(1.9,-.95,1.5,.62,.03,`blue`,S),b(1.9,-.95,1.3,.42,.036,`cream`,S),b(1.9,-.95,1.1,.24,.042,`blue`,S),d.round(-1.75,.13,-1.55,.2,.26,`ochre`,{top:.24,stroke:[.05,.1],tone:.8});for(let[e,t,n]of[[-.07,.03,`crimson`],[.08,-.04,`cream`],[0,.09,`teal`]])d.add(new h(.085,7,5),d.place(-1.75+e,.3,-1.55+t),n,{smooth:!0,stroke:[.04,.06]});Xe(d,f);let w=d.build();l.group.add(f.build().group);let T=A(F(58),O(e,{head:`uniform vec4 uFire;`,body:`
      void makeDab(inout Dab d) {
        float id = float(gl_InstanceID);
        vec4 r = hash4(id * 5.3 + 1.0);
        float life = fract(r.x + uTime * (0.8 + 0.7 * r.y));
        vec3 P = uFire.xyz + vec3(-0.3 + (r.z - 0.5) * 0.12, -0.42 + life * 0.72, (r.w - 0.5) * 0.66 * (1.0 - life * 0.65));
        P.z += sin(uTime * 6.0 + r.y * 30.0) * 0.05 * life;
        d.pos = P;
        d.dir = vec3(0.0, 1.0, 0.35 * sin(uTime * 5.0 + r.z * 20.0));
        d.size = vec2(0.15, 0.36) * (1.0 - life * 0.72);
        d.c1 = mix(vec3(1.0, 0.82, 0.4), vec3(1.0, 0.3, 0.04), life) * (1.0 - life) * 0.55 * uFire.w;
        if (id > 39.5) {
          // sparks: they go up with the draught, and a few come out into the room
          life = fract(r.x + uTime * (0.22 + 0.2 * r.y));
          d.pos = uFire.xyz + vec3(-0.3 + life * 0.5 * r.z + 0.04 * sin(uTime * 3.0 + r.w * 40.0), -0.3 + life * (0.5 + 0.6 * r.w), (r.w - 0.5) * 0.5 + 0.06 * sin(uTime * 2.3 + r.z * 40.0));
          d.size = vec2(0.02, 0.035);
          d.c1 = vec3(1.0, 0.6, 0.2) * (1.0 - life) * 0.9;
        }
        d.c2 = d.c1 * 1.3;
        d.seed = id;
        d.lift = 0.0;
      }`,uniforms:{uImpasto:{value:.4}},minPx:[3,5],maxPx:[300,600],cells:[0,6],depthWrite:!1}),21);T.material.transparent=!0,T.material.blending=2,T.material.alphaToCoverage=!1;let E=n(-3.65,5.15,0),D=A(F(54),O(e,{head:I,body:`
      void makeDab(inout Dab d) {
        float id = float(gl_InstanceID);
        vec4 r = hash4(id * 3.1 + 9.0);
        float life = fract(r.x + uTime * (0.07 + 0.05 * r.y));
        vec3 P = vec3(${E.x.toFixed(2)}, ${E.y.toFixed(2)}, ${E.z.toFixed(2)});
        P.y += life * (5.0 + 3.0 * r.z);
        P.xz += uWind.xy * life * life * (7.0 + 5.0 * r.w) + vec2(sin(uTime * 0.6 + r.z * 20.0), cos(uTime * 0.5 + r.w * 20.0)) * 0.5 * life;
        d.alive = smoothstep(0.0, 0.12, life) * (1.0 - smoothstep(0.55, 1.0, life));
        d.pos = P;
        d.dir = normalize(vec3(uWind.x * life, 1.0, uWind.y * life));
        d.size = vec2(0.35, 0.7) * (0.6 + 2.6 * life);
        vec3 c = mix(vec3(0.24, 0.3, 0.36), vec3(0.14, 0.2, 0.27), r.y) * (0.7 + 0.5 * woodSunAt(P));
        c = mix(c, nightSky(normalize(P - cameraPosition)), smoothstep(0.3, 1.0, life) * 0.7);
        d.c1 = hazed(c, P);
        d.c2 = d.c1 * 1.2;
        d.seed = id;
        d.lift = 0.0;
      }`,minPx:[3,5],maxPx:[200,400],cells:[0,8]}),6),k=A(F(14),O(e,{head:I,body:`
      void makeDab(inout Dab d) {
        float id = float(gl_InstanceID);
        vec4 r = hash4(id * 7.7 + 4.0);
        vec4 w = uWarm[gl_InstanceID % 3];
        float out_ = sign(w.w);
        if ((cameraPosition.z - w.z) * out_ < 0.5) { d.alive = 0.0; return; } // only from in front of it
        d.pos = w.xyz + vec3((r.x - 0.5) * 0.8, (r.y - 0.5) * 0.7, 0.2 * out_);
        d.dir = normalize(vec3(r.z - 0.5, r.w - 0.5, 0.0) + vec3(0.0, 0.2, 0.0));
        // from far off it is one spark, and is kept bright enough to be found
        float far = clamp(distance(cameraPosition, w.xyz) / 60.0, 0.0, 4.0);
        d.size = vec2(0.5, 1.1) * (0.7 + 1.2 * r.z) * (1.0 + 0.35 * far);
        d.c1 = vec3(1.0, 0.6, 0.22) * 0.07 * (1.0 + 1.2 * far) * abs(w.w) * (0.85 + 0.15 * sin(uTime * 5.0 + r.x * 30.0));
        d.c2 = d.c1 * 1.3;
        d.seed = id;
        d.lift = 0.0;
      }`,uniforms:{uImpasto:{value:.2}},minPx:[5,8],maxPx:[300,600],cells:[0,6],depthWrite:!1}),22);k.material.transparent=!0,k.material.blending=2,k.material.alphaToCoverage=!1;let te=e=>(e.material.transparent=!0,e.material.blending=2,e.material.alphaToCoverage=!1,e),ne=[];for(let e of[[-2.66,1.83,.7],[.6,1.04,.5],[-.72,1.19,-2.26],[.1,1.19,-2.26],[2.88,1.19,.38],[.9,1.985,.6]])for(let t=0;t<3;t++)ne.push(...n(...e).toArray(),a.rand()*1e3);let j=te(A(F(ne.length/4,{aH:[new Float32Array(ne),4]}),O(e,{head:`in vec4 aH;`,body:`
      void makeDab(inout Dab d) {
        vec4 r = hash4(aH.w);
        d.pos = aH.xyz + (r.xyz - 0.5) * 0.05;
        d.dir = normalize(r.yzx - 0.5 + vec3(0.0, 0.3, 0.0));
        d.size = vec2(0.16, 0.26) * (0.7 + 0.8 * r.w);
        d.c1 = vec3(1.0, 0.62, 0.24) * 0.075 * (0.8 + 0.2 * sin(uTime * (5.0 + 6.0 * r.x) + r.y * 40.0));
        d.c2 = d.c1 * 1.3;
        d.seed = aH.w;
        d.lift = 0.0;
      }`,uniforms:{uImpasto:{value:.2}},minPx:[3,5],maxPx:[300,600],cells:[0,6],depthWrite:!1}),22)),M=n(-2.22,.42,.78),ie=te(A(F(9),O(e,{body:`
      void makeDab(inout Dab d) {
        float id = float(gl_InstanceID);
        vec4 r = hash4(id * 4.7 + 6.0);
        float life = fract(r.x + uTime * (0.16 + 0.1 * r.y));
        d.pos = vec3(${M.x.toFixed(3)}, ${M.y.toFixed(3)}, ${M.z.toFixed(3)}) + vec3(0.1 * life * (r.z - 0.3) + 0.03 * sin(uTime * 1.3 + r.w * 20.0), life * 0.7, 0.08 * life * (r.w - 0.5));
        d.dir = vec3(0.3 * sin(uTime + r.z * 9.0), 1.0, 0.0);
        d.size = vec2(0.05, 0.14) * (0.6 + 1.6 * life);
        d.c1 = vec3(0.6, 0.5, 0.42) * 0.09 * sin(life * 3.14159);
        d.c2 = d.c1 * 1.3;
        d.seed = id;
        d.lift = 0.0;
      }`,uniforms:{uImpasto:{value:.2}},minPx:[3,5],maxPx:[200,400],cells:[0,6],depthWrite:!1}),22)),ae=new o;ae.add(l.group,w.group,T,D,k,j,ie);let oe=new y(new v(6.6,3.3,5.6).translate(z.x,z.y+1.65,z.z),new x({side:2}));oe.frustumCulled=!1;let ce=[[0,1.2,-2.5,3.2,1.2,.1],[-3.1,1.2,0,.1,1.2,2.6],[3.1,1.2,0,.1,1.2,2.6],[-.975,1.2,2.5,2.225,1.2,.1],[2.725,1.2,2.5,.475,1.2,.1],[-2.72,.7,0,.3,.7,1],[.9,.4,.6,.62,.4,.38],[1.95,.3,-1.86,1,.3,.5],[-1.4,.4,-1,.28,.4,.28],[-2.74,.8,1.75,.27,.8,.58],[.62,.25,-1.86,.26,.25,.46],[-3.65,1.2,0,.45,1.2,.5],[-2.6,.45,2.85,.55,.45,.25]].map(([e,t,n,r,i,a])=>({x:z.x+e,y:z.y+t,z:z.z+n,hx:r,hy:i,hz:a})),N=e=>Math.abs(e.x-z.x)<3&&Math.abs(e.z-z.z)<2.45;return{group:ae,caster:oe,solid:ce,shell:l.group,counts:{outside:l.count,inside:w.count},inside:N,threshold:e=>N(e)||Math.abs(e.x-z.x-1.75)<.9&&e.z-z.z>=2.45&&e.z-z.z<4.3,update(t){e.uFire.value.w=.92+.1*Math.sin(t*9)+.06*Math.sin(t*23+1)+.05*Math.sin(t*3.7)}}}var G=new URLSearchParams(location.search),rt=G.has(`capture`),it=!0,at=!1,ot=_({...he.block,onSet(){},onTrigger(){},onVisible(e){it=e,at&&dn()}});ot.progress(.03,`Laying the ground`);var st={},ct=performance.now(),lt=e=>{let t=performance.now();st[e]=Math.round(t-ct),ct=t},K=new r({antialias:!1,powerPreference:`high-performance`});K.setPixelRatio(rt?1:Math.min(devicePixelRatio,1.5)),K.setSize(innerWidth,innerHeight),K.autoClear=!1,K.outputColorSpace=_e,document.getElementById(`view`).appendChild(K.domElement);var q=ge();q.tBrush.value=ne(),q.uSunDir.value.copy(ve),q.uHaze.value.setRGB(.035,.12,.17),q.uHazeSun.value.setRGB(.06,.16,.2),q.uHazeGlow.value.setRGB(.03,.045,.05),q.uHazeDensity.value=46e-5,q.uShadeBias.value=4e-4,q.uBounce.value.setRGB(.015,.06,.07),q.uLampCol.value.setRGB(1,.6,.24),q.uGlazeMul.value.setRGB(.3,.38,.62),q.uGlazeAdd.value.setRGB(0,.008,.03),q.uGlow={value:new P(1,0,0)},q.uWarm={value:[new se,new se,new se]},q.uRoom={value:new se(0,0,-1,-1)},G.has(`impasto`)&&(q.uImpasto.value=+G.get(`impasto`));var ut=new S,J=new s(46,innerWidth/innerHeight,.3,16e3),dt=()=>{};function ft(){K.setSize(innerWidth,innerHeight),J.aspect=innerWidth/innerHeight,J.updateProjectionMatrix(),dt()}addEventListener(`resize`,ft),lt(`start`);var pt={CLOAK:[[.2,.42,.6],[.07,.17,.32],[.025,.06,.15],[.16,.3,.5]],HAT:[[.4,.46,.44],[.17,.2,.22],[.06,.075,.1],[.85,.72,.42]],SHIRT:[[.38,.45,.5],[.15,.2,.27],[.055,.08,.13],[.8,.72,.56]],TROUSERS:[[.26,.28,.3],[.12,.13,.17],[.05,.055,.09],[.45,.32,.2]],SKIN:[[.6,.53,.5],[.3,.25,.27],[.12,.1,.14],[.85,.62,.46]],BOOTS:[[.2,.18,.17],[.09,.08,.09],[.04,.035,.05],[.35,.22,.14]],HAIR:[[.18,.15,.14],[.09,.07,.08],[.04,.035,.05],[.3,.2,.13]],EYES:[[.1,.09,.09],[.06,.05,.06],[.03,.03,.04],[.15,.1,.08]]},mt=0,ht=(e,t)=>{mt=Math.max(mt,e),ot.progress(mt,t)},gt=ce(q,e=>ht(.05+.55*e,`Fetching the wanderer`),pt),_t=()=>new Promise(e=>setTimeout(e,0));await De(e=>(ht(.03+.09*e,`Laying the ground`),_t()));var vt=Ae(q);lt(`land`),ht(.12,`Laying the snow`),await _t();var yt=Ne(q),bt=Je(q);vt.shade.add(bt.caster);var xt=nt(q);vt.shade.add(xt.caster),lt(`snow`);var St=Ie(q),Ct=Ve(q),wt=He(q),Tt=Ge(q),Et=We(q),Dt=D(K,q,vt.shade,{sun:ve,size:[4096,3072],box:[740,560],centre:[0,150,0],back:1600,near:700,far:2500});lt(`shade`),ht(.25,`Fetching the wanderer`),await _t(),ut.add(St.group,Ct.group,vt.mesh,yt.group,bt.group,xt.group,wt.mesh,Et.object,Et.glow,Tt),await E.init();var Ot=new E.World({x:0,y:-9.81,z:0});{let e=vt.heightField();Ot.createCollider(E.ColliderDesc.heightfield(e.cells,e.cells,e.heights,{x:2*e.half,y:1,z:2*e.half}));for(let e of bt.colliders)Ot.createCollider(E.ColliderDesc.cylinder(4,e.r).setTranslation(e.x,e.y+4,e.z));for(let e of xt.solid)Ot.createCollider(E.ColliderDesc.cuboid(e.hx,e.hy,e.hz).setTranslation(e.x,e.y,e.z))}lt(`physics`);var kt=await gt,{man:Y}=kt;ut.add(Y.object,kt.cloakMesh,kt.dabs);var X=new T(Y),At=new P(xe.x,H(xe.x,xe.z),xe.z),Z=new j({RAPIER:E,world:Ot,man:Y,animator:X,spawn:At,yaw:Math.PI}),Q=new oe(J);Q.yaw=Math.PI,Q.pitch=-.07,Q.lift=1.5,Q.sink=.7;var jt=new ue(K.domElement,{pads:!rt&&!G.has(`nopad`)});Ot.step(),wt.lay(R,xe.z+16,xe.z+.4);var Mt=fe({input:jt,follow:Q,ratio:e=>{K.setPixelRatio(e),ft()},respawn:()=>{Lt(At.x,At.z,Math.PI),Q.yaw=Math.PI,Q.pivot.set(0,0,0)}});lt(`figure`);var Nt=de(K,q);dt=()=>Nt.resize(),Nt.uniforms.uCanvas.value=G.has(`canvas`)?+G.get(`canvas`):1,Nt.uniforms.uShafts.value=0;function Pt(){let e=(G.get(`quality`)??window.patch?.quality??`high`)===`low`;K.setPixelRatio(rt?1:Math.min(devicePixelRatio,e?1:1.5)),K.setSize(innerWidth,innerHeight),Nt.resize();let t=St.group.getObjectByName(`veil`);t&&(t.visible=!e),Tt.geometry.instanceCount=e?900:2400}Pt(),Mt.reratio(),window.patch?.addEventListener?.(`qualitychange`,Pt);var Ft={x:pe.x,z:pe.y},$=0;function It(e,t,r,i){let a=e*Ft.x+r*Ft.z,o=-e*Ft.z+r*Ft.x,s=n.clamp(.5+.8*N((a-$*4)/40,o/90)+.3*N((a-$*6.5)/11,o/17),0,1),c=.6+3.6*s*s;return i.set(Ft.x*c,.25*Math.sin($*2.3+e)*s,Ft.z*c)}function Lt(e,t,n){let r=H(e,t),i=Z.halfHeight();Z.body.setTranslation({x:e,y:r+Z.t.radius+i+.05,z:t},!0),Ot.propagateModifiedBodyPositionsToColliders(),Z.feet.set(e,r,t),Z.prevFeet.copy(Z.feet),Z.visualY=r,Z.vel.set(0,0,0),Z.speed=0,Z.mode=`move`,Z.grounded=!0,Z.yaw=Z.lastYaw=n,X.lock=null,X.lockOff=null,X.enter(X.locoState({strafe:!1}),.05)}var Rt=[[`upperarm_r`,`lowerarm_r`,new P(-.72,-.52,.42).normalize()],[`lowerarm_r`,`hand_r`,new P(-.42,.16,.86).normalize()]],zt=new P,Bt=new P,Vt=new le,Ht=new le,Ut=new le,Wt=new P,Gt=new P,Kt=new P,qt=new P,Jt=new P,Yt=new P,Xt=new P(0,1,0),Zt=(e,t)=>t.setFromMatrixPosition(Y.bones[e].matrixWorld),Qt=G.has(`hand`)?+G.get(`hand`):0;function $t(){for(let[e,t,n]of Rt){let r=Y.bones[e];zt.setFromMatrixPosition(Y.bones[t].matrixWorld).sub(Bt.setFromMatrixPosition(r.matrixWorld)).normalize(),Bt.copy(n).applyQuaternion(Y.object.quaternion),Vt.setFromUnitVectors(zt,Bt),r.parent.getWorldQuaternion(Ht),r.getWorldQuaternion(Ut),r.quaternion.copy(Ht.invert().multiply(Vt.multiply(Ut))),r.updateMatrixWorld(!0)}let e=Y.bones.hand_r;Gt.copy(Zt(`hand_r`,qt)).sub(Zt(`lowerarm_r`,Jt)).normalize(),Zt(`middle_01_r`,qt).sub(Zt(`hand_r`,Yt)),Zt(`index_01_r`,Jt).sub(Zt(`pinky_01_r`,Yt)),Kt.crossVectors(qt,Jt),Kt.addScaledVector(Gt,-Kt.dot(Gt)).normalize(),Yt.copy(Xt).addScaledVector(Gt,-Xt.dot(Gt)).normalize(),X.rotateWorld(e,Gt,Math.atan2(Gt.dot(qt.crossVectors(Kt,Yt)),Kt.dot(Yt))+Qt);for(let e of X.fingerPoses??[])e.bone.name.endsWith(`_r`)&&e.bone.quaternion.slerpQuaternions(e.flat,e.fist,e.thumb?.75:1);e.updateMatrixWorld(!0),Wt.set(0,0,0);for(let e of[`index_01_r`,`ring_01_r`,`index_02_r`,`ring_02_r`])Wt.add(Zt(e,qt));Wt.multiplyScalar(.25)}var en=new k,tn=0,nn=!1,rn=new P,an=new P,on=new P;addEventListener(`keydown`,e=>{e.code===`KeyV`&&(nn=!nn)});function sn(e){e=Math.min(e,1/20),$+=e;let t=jt.read(e),r=xt.inside(Z.feet);tn+=((nn||xt.threshold(Z.feet)?1:0)-tn)*(1-Math.exp(-6*e));let i=tn*tn*(3-2*tn);xt.update($),Z.update(e,t,Q.yaw),(Z.feet.y<1.5||Math.max(Math.abs(Z.feet.x),Math.abs(Z.feet.z))>482)&&Lt(At.x,At.z,Math.PI);let a=Z.visualRoot(e);Y.object.position.copy(a),Y.object.rotation.set(0,Z.yaw,0),Y.object.updateMatrixWorld(!0);let o=Z.vel.clone().applyAxisAngle(new P(0,1,0),-Z.yaw);X.update(e,{speed:Z.mode===`move`?Z.speed:Math.hypot(o.x,o.z),moveAngle:Z.moveAngle,grounded:Z.grounded}),X.relaxHands(Z.speed),X.uprightTrunk(e,Z.speed,Z.grounded&&Z.mode!==`jump`&&Z.mode!==`air`?1:.3);let s=Z.mode===`move`||Z.mode===`idleExtra`?n.clamp(1-(Z.speed-1.5)/2,0,1):0;X.lookToward(e,J.getWorldDirection(new P),s),X.armClearance(e),Z.mode===`move`&&!Z.strafe?X.leanInto(e,Z.turnRate,Z.speed,Z.accelF):X.leanInto(e,0,0,0);let c=Z.grounded&&Z.mode!==`jump`&&Z.mode!==`air`;if(X.placeFeet(e,(e,t,n)=>Z.ground(e,t,n,1.4),a.y,+!!c),Y.object.updateMatrixWorld(!0),$t(),kt.updateCloak(e,It,H),Et.update(e,Wt,Z.yaw),Mt.bg&&(q.uLamp.value.w=0),Mt.frame(e),r||wt.update(a,Z.yaw,Z.speed,c),Q.update(e,a,t.look,t.zoom,(e,t,n)=>{let r=Z.castRay(e,t,n);r!=null&&e.y+t.y*r-H(e.x+t.x*r,e.z+t.z*r)<.5&&(r=null);let i=bt.block(e,t,n);return i!=null&&(r==null||i<r)?i:r},(e,t)=>H(e,t)+.55),i>.002){let e=Math.cos(Q.pitch),t=Math.sin(Q.pitch);on.set(Math.sin(Q.yaw)*e,-t,Math.cos(Q.yaw)*e),an.set(a.x+Math.sin(Q.yaw)*.08,a.y+1.66,a.z+Math.cos(Q.yaw)*.08),J.getWorldDirection(rn).multiplyScalar(6).add(J.position),J.position.lerp(an,i),J.lookAt(rn.lerp(an.addScaledVector(on,6),i))}Et.object.visible=Et.glow.visible=i<.5&&!Mt.bg,J.fov=46+18*i,J.near=.3-.2*i,J.updateProjectionMatrix(),Y.object.visible=kt.cloakMesh.visible=kt.dabs.visible=i<.5&&!Mt.bg,J.updateMatrixWorld(!0),K.getDrawingBufferSize(en),q.uTime.value=$,q.uPixel.value=2*Math.tan(n.degToRad(J.fov)/2)/en.y,q.uFocus.value.copy(a),q.uGlow.value.x=1+.2*Math.sin($*.11)+.1*Math.sin($*.37+1)+.07*Math.sin($*1.1+2),yt.follow(J.position.x,J.position.z),Dt.update(ut,a),Nt.render(ut,J)}window.lab={THREE:me,player:Z,follow:Q,camera:J,input:jt,animator:X,figure:kt,shared:q,frame:Nt,renderer:K,timings:st,counts:{...yt.counts,...bt.counts,...xt.counts},cabin:xt,heightAt:H,crestX:R,tracks:wt,sky:St,step(e=1/60,t=1){for(let n=0;n<t;n++)sn(e)},setInput(e){jt.override=e},teleport(e,t,n,r){Lt(e,t,Math.atan2(n-e,r-t)),Q.yaw=Z.yaw,Q.pivot.set(0,0,0),sn(1/60)},view(e,t){Q.free=e?{position:new P(...e),target:new P(...t)}:null},wait(e){$+=e},first(e){nn=e},trail(e,t){wt.lay(R,e,t)}},ht(.68,`Mixing paint`);function cn(){let e=K.getContext(),t=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);return e.flush(),new Promise(n=>{let r=()=>{if(e.clientWaitSync(t,0,0)===e.TIMEOUT_EXPIRED)return void setTimeout(r,4);e.deleteSync(t),n()};r()})}rt||(K.debug.checkShaderErrors=!1,await K.compileAsync(ut,J),lt(`shaders`),ht(.86,`Mixing paint`));for(let e=0;e<(rt?1:5)&&(sn(1/60),!rt);e++)await cn(),ht(.88+.025*e,`First strokes`),await _t();lt(`first frame`);var ln=!1,un=0;function dn(){let e=it&&!rt;e!==ln&&(ln=e,un=performance.now(),K.setAnimationLoop(e?()=>{let e=performance.now();Mt.skip(e-un)||(sn((e-un)/1e3),un=e)}:null))}if(!rt){let e=document.getElementById(`hint`);e.textContent=`Click to look · WASD move · Shift sprint · Space jump · V first person`,addEventListener(`keydown`,t=>{t.code===`KeyH`&&e.classList.toggle(`off`)}),setTimeout(()=>e.classList.add(`faded`),9e3)}ft(),at=!0,dn(),document.getElementById(`loading`)?.remove(),(G.has(`clean`)||rt)&&document.getElementById(`hint`)?.remove(),ot.ready(),window.lab.ready=!0,Mt.ready(),window.__block={ready:!0,block:ot,timings:st,set(){}};