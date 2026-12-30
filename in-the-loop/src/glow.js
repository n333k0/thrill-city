// The neon ride: the first "In the loop" track (rails of light, hoops you fly through, dark steel ties), redrawn with better light.
// Same curve, camera and colours as the original. What changed is how the surfaces answer the light:
//  1 noise            wear and brushed grain on every piece of steel
//  2 normal maps      the grain catches the light
//  3 roughness maps   polished and dull areas in the same tie
//  4 occlusion        darker where the rail sits on the tie
//  5 soft shadows     rails and hoops fall on the track
//  6 light inside     the rails are glass tubes: white core, colour spreading to the edge
//  7 reflection       each polished tie mirrors the two lines of light above it
//  8 caustics         water light runs over the track in the sea
//  9 rim light        the colour of the sky draws the edges
// 10 fog              soft banks drift round the track, and the far end dissolves into the picture
// 11 bloom            only the light spills
// 12 film curve       ACES, so the brights roll off
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, smooth, surface } from './ride.js';
const V = THREE.Vector3, up = new V(0, 1, 0), PI = Math.PI;
// fx: the light in the rails. rim: the sky on the edges. haze: the fog. sun: the light from above
export const LOOK = [
  { fx: '#ff5c43', rim: '#ff9ad0', haze: '#5b3f8f', sun: '#ffd9f2' },   // over the clouds
  { fx: '#b7ff44', rim: '#6dffbe', haze: '#0f4038', sun: '#dcffe6' },   // neon jungle
  { fx: '#2cf6fd', rim: '#6fd4ff', haze: '#0c3a5a', sun: '#d2f0ff' },   // under the sea
  { fx: '#ffb730', rim: '#ffcf8a', haze: '#3d2710', sun: '#ffe9c8' },   // the eye
];
window.TC_LOOK?.forEach((l, i) => Object.assign(LOOK[i], l));   // look.js: another set of colours for the same ride
const N = LOOK.length;
export const stageOf = (s) => { let v = 0; for (let i = 1; i < N; i++) v += smooth(.23 * i - .022, .23 * i + .055, s); return v; };

const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08;}
float caus(vec2 uv,float t){vec2 p=mod(uv*6.2832,6.2832)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}
`;

// only: stay in one of the worlds of LOOK for the whole ride (worlds then holds just its picture)
export function course(canvas, { reduce, worlds, phone, only = null }) {
  const curve = new THREE.CatmullRomCurve3([[0, 28, 6], [0, 28, -24], [2, 37, -52], [14, 48, -74], [37, 45, -85], [57, 17, -117], [54, 8, -148], [26, 16, -177], [-5, 32, -193], [-22, 31, -218], [-33, 9, -238], [-64, 4, -271], [-74, 23, -295], [-67, 44, -316], [-42, 46, -331], [-26, 21, -361], [-39, 14, -387], [-49, 25, -412], [-31, 34, -438], [11, 23, -456], [44, 9, -480], [53, 18, -506], [40, 39, -524], [11, 41, -554], [-4, 18, -580], [-5, 10, -623], [-5, 8, -678]].map((a) => new V(...a)));
  curve.arcLengthDivisions = 2600; curve.updateArcLengths();
  const n = Math.floor(curve.getLength() / .77), total = n - 84, frames = [];
  for (let j = 0; j <= n; j++) { const t = j / n, fwd = curve.getTangentAt(t), p = curve.getPointAt(t), side = fwd.clone().cross(up).normalize();
    const turn = curve.getTangentAt(clamp(t + .015)).sub(curve.getTangentAt(clamp(t - .015))).dot(side), roll = clamp(turn * 1.12, -.82, .82); side.applyAxisAngle(fwd, roll);
    const top = side.clone().cross(fwd).normalize(), at = (x, y, z = 0) => p.clone().addScaledVector(side, x).addScaledVector(top, y).addScaledVector(fwd, z);
    const arch = (j > 94 && j < 149 || j > 377 && j < 422 || j > 623 && j < 692 || j > total - 76 && j < total - 16) && j % 6 === 0;
    frames.push({ p, side, top, fwd, at, arch, roll }); }
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) { canvas.dataset.mode = 'none'; return (t) => { const f = frames[Math.floor(clamp(t) * (total - 1))]; return [f.roll, f.fwd.x, f.fwd.y]; }; }   // no WebGL: the pictures still travel
  const R = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: false }); R.setClearColor(0, 0); R.toneMapping = THREE.NoToneMapping; R.autoClear = false;
  R.shadowMap.enabled = !phone; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const half = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'), TYPE = half ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 1, .14, 175);
  scene.add(new THREE.HemisphereLight(0xffe1ff, 0x1a0f22, .9));
  const sun = new THREE.DirectionalLight(0xffefff, 2.7); scene.add(sun, sun.target);
  if (!phone) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .025; sun.shadow.radius = 5; }
  const U = { uT: { value: 0 }, uFx: { value: new THREE.Color() }, uRim: { value: new THREE.Color() }, uHaze: { value: new THREE.Color() }, uSea: { value: 0 } };

  // each world lights the steel with its own picture
  const pm = new THREE.PMREMGenerator(R), env = []; let shown = -1;
  worlds.forEach((img, i) => { const make = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.drawImage(img, 0, 60, 1024, 340); const g = x.createLinearGradient(0, 380, 0, 512); g.addColorStop(0, 'transparent'); g.addColorStop(.4, '#07060d'); x.fillStyle = g; x.fillRect(0, 380, 1024, 132); x.drawImage(img, 0, 0, img.naturalWidth, 4, 0, 0, 1024, 62);
    const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; env[i] = pm.fromEquirectangular(t).texture; t.dispose(); shown = -1; }; img.complete && img.naturalWidth ? make() : img.addEventListener('load', make, { once: true }); });

  // ---------- the steel ----------
  const S = surface(phone ? 256 : 512), rep = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };
  // kind: 'tie' mirrors the rails, 'rail' is lit by the tube it holds, 'post' melts away towards the ground
  const steel = (o, kind = '') => { const m = new THREE.MeshStandardMaterial(o); m.defines = { ...(m.defines || {}), ['K_' + (kind || 'plain').toUpperCase()]: 1 }; m.customProgramCacheKey = () => 'glow-' + kind;
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vW,vLo,vVl,vUpN;varying float vDown;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        mat4 wM=modelMatrix;
        #ifdef USE_INSTANCING
          wM=modelMatrix*instanceMatrix;
        #endif
        vW=(wM*vec4(transformed,1.)).xyz;vLo=position;vVl=transpose(mat3(wM))*(cameraPosition-vW);vUpN=normalize(mat3(wM)*objectNormal);vDown=(.5-position.y)*length(wM[1].xyz);`);
      s.fragmentShader = 'uniform float uT,uSea;uniform vec3 uFx,uRim,uHaze;varying vec3 vW,vLo,vVl,vUpN;varying float vDown;\n' + NOISE + s.fragmentShader
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          float wear=fbm(vW*vec3(1.7,2.3,1.7));roughnessFactor=clamp(roughnessFactor*(.55+wear*1.05),.07,1.);diffuseColor.rgb*=.72+wear*.56;`)
        .replace('#include <opaque_fragment>', `
          vec3 vd=normalize(vViewPosition);float ndv=clamp(dot(normal,vd),0.,1.);float dist=length(vViewPosition);
          #ifdef K_TIE
            float ax=abs(vLo.x),under=exp(-pow((ax-1.14)/.17,2.));outgoingLight*=mix(1.,.3,under)*(.55+.45*smoothstep(-.07,.05,vLo.y));   // occlusion under the rail
            vec3 nl=normalize(vec3((fbm(vLo*vec3(7.,3.,34.)+floor(vW.z))-.5)*.16,1.,(vn(vW*9.)-.5)*.05));vec3 r=reflect(-normalize(vVl),nl);
            float face=smoothstep(.5,.95,vUpN.y),gloss=.045+roughnessFactor*.2,sp=0.;                                                    // the two lines of light, mirrored
            for(int i=0;i<2;i++){vec2 l=vec2(i==0?-1.14:1.14,.21)-vLo.xy;float k=max(dot(l,r.xy)/max(dot(r.xy,r.xy),1e-4),0.);float d=length(r.xy*k-l);sp+=exp(-d*d/(gloss*gloss))*(.05/gloss);
              float g=length(l);outgoingLight+=uFx*diffuseColor.rgb*.5/(.05+g*g*3.);}
            float fr=.1+.9*pow(1.-clamp(normalize(vVl).y,0.,1.),4.);outgoingLight+=mix(uFx,vec3(1.),.18)*sp*fr*1.5*face*(1.-under*.6);
          #endif
          #ifdef K_RAIL
            outgoingLight+=uFx*(.035+.3*pow(clamp(vUpN.y*.5+.5,0.,1.),7.))*(.5+wear);
          #endif
          outgoingLight+=uRim*pow(1.-ndv,3.5)*.42;
          if(uSea>.01)outgoingLight+=vec3(.34,.92,1.)*caus(vW.xz*.16+vW.y*.05,uT*.55)*uSea*.75*smoothstep(-.2,.8,vUpN.y);
          #include <opaque_fragment>`)
        .replace('#include <fog_fragment>', `
          gl_FragColor.rgb=mix(gl_FragColor.rgb,uHaze*.55,1.-exp(-pow(dist*.0105,2.)));
          float keep=1.-smoothstep(82.,156.,dist);
          #ifdef K_POST
            keep*=1.-smoothstep(5.,30.,vDown);
          #endif
          gl_FragColor=vec4(gl_FragColor.rgb*keep,keep);`); };
    return m; };
  const tieMat = steel({ color: 0x584a66, metalness: .82, roughness: .5, roughnessMap: rep(S.rough, 1.6, .2), normalMap: rep(S.normal, 1.6, .2), normalScale: new THREE.Vector2(.3, .3), envMapIntensity: 1.25 }, 'tie');
  const railMat = steel({ color: 0x4a3c57, metalness: .72, roughness: .42, roughnessMap: rep(S.rough, n / 4, 1), normalMap: rep(S.normal, n / 4, 1), normalScale: new THREE.Vector2(.22, .22), envMapIntensity: 1.3 }, 'rail');
  const black = steel({ color: 0x241e31, metalness: .7, roughness: .5, roughnessMap: rep(S.rough, 3, 3), normalMap: rep(S.normal, 3, 3), normalScale: new THREE.Vector2(.4, .4), envMapIntensity: 1.1 });
  const post = steel({ color: 0x2b2438, metalness: .6, roughness: .55, roughnessMap: rep(S.rough, 2, 8), envMapIntensity: 1 }, 'post');
  const silver = steel({ color: 0xcfc4d8, metalness: 1, roughness: .26, envMapIntensity: 1.5 });
  // ---------- the light: a glass tube with the lamp inside ----------
  const glass = (ring) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: `varying vec3 vN,vP;varying float vA,vD;void main(){mat4 im=modelMatrix;
      #ifdef USE_INSTANCING
        im=modelMatrix*instanceMatrix;
      #endif
      vec4 w=im*vec4(position,1.);vN=normalize(mat3(im)*normal);vP=cameraPosition-w.xyz;vA=uv.x;vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform vec3 uFx,uRim;uniform float uT;varying vec3 vN,vP;varying float vA,vD;void main(){float d=clamp(dot(normalize(vN),normalize(vP)),0.,1.);
      float core=smoothstep(${ring ? '.7,1.' : '.62,.97'},d),body=.55+.45*d;float run=${ring ? 'pow(.5+.5*sin(vA*12.566-uT*2.2),6.)' : `smoothstep(.86,1.,fract(vA*${(n / 46).toFixed(1)}-uT*.55))`};
      vec3 deep=uFx*uFx*1.1,c=mix(deep,uFx*1.9,body);c=mix(c,${ring ? 'vec3(1.1)+uFx*1.5,core*.6' : 'vec3(2.3)+uFx,core*.86'});c*=1.+run*${ring ? '.45' : '.8'};c+=uRim*pow(1.-d,4.)*.5;
      float keep=1.-smoothstep(92.,160.,vD);gl_FragColor=vec4(c*keep,keep);}` });
  const lamp = glass(false), hoopLamp = glass(true);

  const tubes = [], cast = !phone, Q = phone ? 8 : 14;
  const tube = (pts, r, mat, rad, sh = cast) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length - 1, r, rad, false), o = new THREE.Mesh(g, mat); o.castShadow = sh; o.receiveShadow = cast; o.frustumCulled = false; scene.add(o); tubes.push([g, rad * 6]); };
  for (const d of [-1, 1]) { tube(frames.map((f) => f.at(d * 1.14, -.045)), .118, railMat, Q); tube(frames.map((f) => f.at(d * 1.14, .08)), .07, lamp, Q - 2, false); tube(frames.map((f) => f.at(d * .85, -.055)), .02, silver, 5); }
  tube(frames.map((f) => f.at(0, -.56)), .2, black, Q);
  const X = new V(), tmp = new THREE.Object3D(), basis = (f) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.side, f.top, f.fwd.clone().negate()));
  const set = (geom, mat, build, sh = cast) => { const L = []; frames.forEach((f, j) => build(f, j, (pos, quat, a = 1, b = 1, c = 1) => L.push([pos, quat, a, b, c]))); const o = new THREE.InstancedMesh(geom, mat, L.length);
    L.forEach(([p, q, a, b, c], i) => { tmp.position.copy(p); tmp.quaternion.copy(q); tmp.scale.set(a, b, c); tmp.updateMatrix(); o.setMatrixAt(i, tmp.matrix); }); o.frustumCulled = false; o.castShadow = sh; o.receiveShadow = cast; scene.add(o); return o; };
  const between = (a, b) => [a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(up, X.copy(b).sub(a).normalize()), a.distanceTo(b)];
  set(new RoundedBoxGeometry(2.53, .14, .24, phone ? 1 : 2, .028), tieMat, (f, j, put) => put(f.at(0, -.14), basis(f)));
  if (!phone) set(new THREE.CylinderGeometry(.032, .036, .03, 6), silver, (f, j, put) => { for (const d of [-1, 1]) put(f.at(d * .94, -.06), basis(f)); }, false);   // the bolt that holds each tie
  set(new THREE.CylinderGeometry(.032, .045, 1, 6), black, (f, j, put) => { if (j % 2) return; for (const d of [-1, 1]) { const [p, q, l] = between(f.at(d * .1, -.5), f.at(d * 1.06, -.18)); put(p, q, 1, l, 1); } });
  set(new RoundedBoxGeometry(.36, .34, .3, 1, .04), black, (f, j, put) => { if (j % 2 === 0) put(f.at(0, -.42), basis(f)); });
  set(new THREE.CylinderGeometry(.13, .2, 1, phone ? 8 : 14), post, (f, j, put) => { if (j % 12) return; const l = f.p.y + 30; put(f.at(0, -.6).addScaledVector(up, -l / 2), new THREE.Quaternion(), 1, l, 1); });
  // the hoops: a dark ring, the lamp inside it, and the clamps that hold it
  const seg = phone ? 72 : 128, hoops = (r, s, mat, rad, sh) => set(new THREE.TorusGeometry(r, s, rad, seg), mat, (f, j, put) => { if (f.arch) put(f.at(0, 1.17), basis(f)); }, sh);
  hoops(4.93, .14, black, phone ? 8 : 12, cast); hoops(4.735, .058, hoopLamp, phone ? 6 : 10, false);
  set(new RoundedBoxGeometry(.44, .13, .36, 1, .03), black, (f, j, put) => { if (!f.arch) return; for (let k = 0; k < 18; k++) { const a = (k + .5) / 18 * PI * 2; put(f.at(Math.cos(a) * 4.93, 1.17 + Math.sin(a) * 4.93), basis(f).multiply(new THREE.Quaternion().setFromAxisAngle(new V(0, 0, 1), a))); } }, false);

  // ---------- air: dust in the light, and fog banks that drift ----------
  let seed = 43; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, flat = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  const dust = []; frames.forEach((f) => { for (let k = 0; k < (phone ? 3 : 7); k++) dust.push(...f.at((rnd() > .5 ? 1 : -1) * (2 + rnd() * 27), rnd() * 28 - 10).toArray()); });
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dust, 3)); const uPx = { value: 1 };
  const motes = new THREE.Points(dg, new THREE.ShaderMaterial({ ...flat, uniforms: { ...U, uPx }, vertexShader: 'uniform float uPx,uT;varying float vF;void main(){vec3 p=position;p+=vec3(sin(uT*.4+p.z),cos(uT*.3+p.x),0.)*.25;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;gl_PointSize=clamp(uPx*.2/max(d,.1),1.2,26.);vF=smoothstep(1.5,5.,d)*(1.-smoothstep(60.,150.,d))*(.55+.45*sin(uT*1.7+position.x*9.));gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 uFx;varying float vF;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*5.)*(1.-smoothstep(.8,1.,r));gl_FragColor=vec4(mix(vec3(1.),uFx,.35)*a*vF*.9,0.);}' })); motes.frustumCulled = false; scene.add(motes);
  const banks = []; frames.forEach((f, j) => { if (j % (phone ? 16 : 9) || j < 20) return; const p = f.at((rnd() > .5 ? 1 : -1) * (6 + rnd() * 13), -9 + rnd() * 9); banks.push(p.x, p.y, p.z, 15 + rnd() * 15); });
  const bg = new THREE.InstancedBufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); bg.setIndex([0, 1, 2, 0, 2, 3]); bg.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(banks), 4)); bg.instanceCount = banks.length / 4;
  const mist = new THREE.Mesh(bg, new THREE.ShaderMaterial({ ...flat, uniforms: U, vertexShader: 'attribute vec4 aB;varying vec2 vQ;varying vec3 vS;varying float vF;void main(){vec4 m=viewMatrix*vec4(aB.xyz,1.);float d=-m.z;m.xy+=position.xy*vec2(aB.w,aB.w*.46);vQ=position.xy;vS=aB.xyz;vF=smoothstep(9.,30.,d)*(1.-smoothstep(80.,150.,d));gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform vec3 uHaze,uRim,uFx;uniform float uT;varying vec2 vQ;varying vec3 vS;varying float vF;\n' + NOISE + 'void main(){float r=1.-smoothstep(.1,1.,length(vQ));if(r*vF<.004)discard;float f=fbm(vec3(vQ*vec2(2.6,1.5)+vS.xz,uT*.09+vS.y));float a=r*vF*smoothstep(.3,.8,f)*.36;vec3 c=mix(uHaze*1.1,uRim*.62,smoothstep(-.4,.9,vQ.y+f-.4));gl_FragColor=vec4(c*a,a*.72);}' })); mist.frustumCulled = false; mist.renderOrder = 2; scene.add(mist);

  // ---------- the lens: bloom from the bright parts only, then the film curve ----------
  const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null), flatCam = new THREE.Camera(), qs = new THREE.Scene(); quad.frustumCulled = false; qs.add(quad);
  const pass = (fs, uniforms, o = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + fs, depthTest: false, depthWrite: false, blending: THREE.NoBlending, ...o });
  const run = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(qs, flatCam); };
  const T = (k) => ({ [k]: { value: null } });
  const mBright = pass('uniform sampler2D a;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 c=min(texture2D(a,v+o*px).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(.85,1.7,l);}gl_FragColor=vec4(s*.25,1.);}', { ...T('a'), px: { value: new THREE.Vector2() } });
  const mDown = pass('uniform sampler2D a;uniform vec2 px;void main(){vec3 s=texture2D(a,v).rgb*.25;s+=(texture2D(a,v+px*vec2(1.5,1.5)).rgb+texture2D(a,v+px*vec2(-1.5,1.5)).rgb+texture2D(a,v+px*vec2(1.5,-1.5)).rgb+texture2D(a,v-px*1.5).rgb)*.1875;gl_FragColor=vec4(s,1.);}', { ...T('a'), px: { value: new THREE.Vector2() } });
  const mUp = pass('uniform sampler2D a,b;uniform vec2 px;uniform float k;void main(){vec3 s=texture2D(a,v).rgb*.25;s+=(texture2D(a,v+vec2(px.x,0.)).rgb+texture2D(a,v-vec2(px.x,0.)).rgb+texture2D(a,v+vec2(0.,px.y)).rgb+texture2D(a,v-vec2(0.,px.y)).rgb)*.125;s+=(texture2D(a,v+px).rgb+texture2D(a,v-px).rgb+texture2D(a,v+vec2(px.x,-px.y)).rgb+texture2D(a,v+vec2(-px.x,px.y)).rgb)*.0625;gl_FragColor=vec4(texture2D(b,v).rgb+s*k,1.);}', { ...T('a'), ...T('b'), px: { value: new THREE.Vector2() }, k: { value: .9 } });
  const mOut = pass(`uniform sampler2D a,b;uniform float ex;vec3 aces(vec3 x){x*=ex;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
    void main(){vec4 s=texture2D(a,v);vec3 g=texture2D(b,v).rgb*.2;vec3 c=s.a>.001?s.rgb/max(s.a,.02):s.rgb;vec3 on=enc(aces(c+g)),off=enc(aces(g));vec3 o=on*s.a+off*(1.-s.a);float l=max(off.r,max(off.g,off.b));gl_FragColor=vec4(o,clamp(s.a+(1.-s.a)*l*.55,0.,1.));}`, { ...T('a'), ...T('b'), ex: { value: 1.05 } });
  let hdr = null, chain = [], ups = [], w = 0, h = 0, ratio = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75), slow = 0;
  const target = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(a)), Math.max(2, Math.round(b)), { type: TYPE, depthBuffer: false, ...o });
  const size = () => { const W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H || (W === w && H === h)) return; w = W; h = H; cam.aspect = w / h; R.setPixelRatio(ratio); R.setSize(w, h, false);
    [hdr, ...chain, ...ups].forEach((t) => t && t.dispose()); const a = w * ratio, b = h * ratio; hdr = target(a, b, { samples: phone ? 2 : 4, depthBuffer: true }); chain = []; ups = [];
    for (let i = 1; i <= (phone ? 5 : 6); i++) { chain.push(target(a / 2 ** i, b / 2 ** i)); ups.push(target(a / 2 ** i, b / 2 ** i)); } uPx.value = b / (2 * Math.tan(34 * PI / 180)); };
  const A = new THREE.Color(), B = new THREE.Color(), tone = (k, v) => { const i = Math.min(N - 1, Math.floor(v)); return A.set(LOOK[i][k]).lerp(B.set(LOOK[Math.min(N - 1, i + 1)][k]), v - i); };
  const lerp = (a, b, k) => a.clone().lerp(b, k); let clock = performance.now();
  return function draw(t, pointer, speed) {
    size(); const now = performance.now(), dt = Math.min(.1, (now - clock) / 1000); clock = now;
    if (dt > .034 && !reduce) { if (++slow > 40 && ratio > .85) { ratio = Math.max(.85, ratio - .25); slow = 0; w = 0; size(); } } else slow = Math.max(0, slow - 1);   // a slow machine gets fewer pixels, never fewer frames
    U.uT.value = reduce ? 1.2 : U.uT.value + dt + Math.min(.05, speed * 2);
    const k = clamp(t) * (total - 1) + 1, b = Math.floor(k), a = k - b, f = frames[b], s = frames[b + 1], top = lerp(f.top, s.top, a).normalize(), fwd = lerp(f.fwd, s.fwd, a).normalize(), side = lerp(f.side, s.side, a), base = lerp(f.p, s.p, a);
    const eye = base.clone().addScaledVector(top, 1.46), look = curve.getPointAt((k + 7) / n).addScaledVector(top, 1.23);
    cam.up.copy(up).lerp(top, reduce ? .05 : .88).normalize(); if (!reduce) look.addScaledVector(side, pointer.x * .47).addScaledVector(top, -pointer.y * .27);
    cam.position.copy(eye); cam.lookAt(look); cam.fov = (w < h ? 78 : 67) + clamp(speed * 32) * 5; cam.updateProjectionMatrix();
    const v = only ?? stageOf(t), near = only == null ? Math.round(v) : 0; if (near !== shown && env[near]) { scene.environment = env[near]; shown = near; } scene.environmentIntensity = 1 - .5 * Math.sin(PI * (v % 1));
    U.uFx.value.copy(tone('fx', v)); U.uRim.value.copy(tone('rim', v)); U.uHaze.value.copy(tone('haze', v)); sun.color.copy(tone('sun', v)); U.uSea.value = clamp(1 - Math.abs(v - 2) * 1.6);
    sun.target.position.copy(base).addScaledVector(fwd, 9); sun.position.copy(sun.target.position).add(X.set(-13, 26, 9));
    for (const [g, d] of tubes) g.setDrawRange(Math.max(0, b - 10) * d, Math.min(n - Math.max(0, b - 10), 212) * d);
    R.setRenderTarget(hdr); R.clear(); R.render(scene, cam);
    let src = hdr.texture, W = hdr.width, H = hdr.height; chain.forEach((c, i) => { const m = i ? mDown : mBright; m.uniforms.a.value = src; m.uniforms.px.value.set(1 / W, 1 / H); run(m, c); src = c.texture; W = c.width; H = c.height; });
    let prev = chain.at(-1); for (let i = chain.length - 2; i >= 0; i--) { mUp.uniforms.a.value = prev.texture; mUp.uniforms.b.value = chain[i].texture; mUp.uniforms.px.value.set(1 / prev.width, 1 / prev.height); run(mUp, ups[i]); prev = ups[i]; }
    mOut.uniforms.a.value = hdr.texture; mOut.uniforms.b.value = prev.texture; run(mOut, null);
    return [f.roll, fwd.x, fwd.y];
  };
}
