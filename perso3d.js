// Corps en 3D, piloté par les mêmes positions que le dessin actuel (MOUV)
import * as T from './vendor/three.js';
const V = (x, y, z) => new T.Vector3(x, y, z), X = V(1, 0, 0);
const dec = (s, C) => new C(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer);
const ZN = ['ep', 'bi', 'tr', 'do', 'ah', 'ab', 'cu', 'is', 'fe', 'mo'];
const L = Math.PI / 180, mixe = (a, b, t) => a + (b - a) * t;

// Réglages par exercice. main : sol, elast, barre, tete, long ; bras : écart du coude ; larg : écart des mains ; vue : angle de caméra
const REG = {
  squatdev: { main: 'pousse', larg: .21, coude: .10, vue: 38 }, developpe: { main: 'pousse', larg: .21, coude: .10, vue: 38 },
  curl: { main: 'curl', larg: .21, vue: 38 }, fentecurl: { main: 'curl', larg: .21, vue: 40 }, rowing: { main: 'tire', larg: .2, vue: 40 },
  pompe: { main: 'sol', larg: .2, coude: .05, vue: 32 }, pompes: { main: 'sol', larg: .22, coude: .08, vue: 32 }, pique: { main: 'sol', larg: .22, coude: .1, vue: 30 },
  gainage: { main: 'avant', larg: .19, vue: 30 }, gainage1: { main: 'avant', larg: .19, vue: 30 }, matine: { main: 'pend', larg: .19, vue: 38 }, crunch: { main: 'tete', vue: 30, couche: 1, pieds: 1 }, inverse: { main: 'long', larg: .27, vue: 28, couche: 1 }, jambes: { main: 'long', larg: .27, vue: 28, couche: 1 },
  jack: { main: 'jack', vue: 68 }, etcuisse: { main: 'talon', vue: 8 }, etjambe: { main: 'pend', larg: .13, vue: 35 }, etventre: { main: 'sol', larg: .2, coude: .05, vue: 32, tapis: 1 }, etdos: { main: 'loin', larg: .17, vue: 30, tapis: 1 },
  presse: { main: 'bord', larg: .30, vue: 35, fixe: 1 }, legcurl: { main: 'tire', larg: .17, vue: 32, fixe: 1 }, tirage: { main: 'haut', larg: .36, coude: .14, vue: 40 }, rame: { main: 'tire', larg: .07, vue: 35, fixe: 1 },
  poitrine: { main: 'pousse', larg: .24, coude: .14, vue: 40 }, epaulem: { main: 'pousse', larg: .27, coude: .12, vue: 40 }, curlp: { main: 'curl', larg: .19, vue: 40 }, tricepsp: { main: 'bas', larg: .13, vue: 40 }, molletm: { main: 'epaules', larg: .22, vue: 40 },
  pont1: { main: 'long', larg: .27, vue: 28, couche: 1, pieds: 2 }, deadbug: { main: 'leve', larg: .19, vue: 28, couche: 1 }, superman: { main: 'devant', larg: .2, vue: 28 }, matin: { main: 'nuque', vue: 38 }, mollet1: { main: 'long', larg: .24, vue: 45 },
  mollet: { main: 'long', larg: .24, vue: 45 }, squat: { main: 'long', larg: .16, vue: 38 }, fente: { main: 'long', larg: .24, vue: 40 }, pont: { main: 'long', larg: .27, vue: 28, couche: 1, pieds: 1 }
};

// Le personnage : creePerso(corps) rend peint (mouvement animé) et photo (petite image immobile, cadrée au plus près)
export function creePerso(D) {
  const pos = Float32Array.from(dec(D.p, Int16Array), (v) => v / 18000), idx = dec(D.i, Uint16Array), zo = dec(D.z, Uint8Array), n = D.n;
  const os = D.os.map(([nom, par, x, y, z]) => ({ nom, par, h: V(x, y, z), p: V(), R: new T.Quaternion() })), O = Object.fromEntries(os.map((o) => [o.nom, o]));
  const g = new T.BufferGeometry(), aM = new T.BufferAttribute(new Float32Array(n), 1);
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(idx, 1));
  g.setAttribute('skinIndex', new T.BufferAttribute(dec(D.wi, Uint8Array), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(dec(D.w, Uint8Array), 4, true)); g.setAttribute('aM', aM);
  g.computeVertexNormals();
  let s = 0; for (const [k, c] of D.g) { g.addGroup(s, c, k); s += c; }
  const bones = os.map((o) => { const b = new T.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; });
  const sk = new T.Skeleton(bones, os.map((o) => new T.Matrix4().makeTranslation(-o.h.x, -o.h.y, -o.h.z)));
  const coul = { muscle: { value: new T.Color('#f07068') }, fort: { value: 1 } };
  const mat = (color, rough, bloc, extra = {}, rel = 0) => {
    const m = new T.MeshStandardMaterial({ color, roughness: rough, ...extra });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uMus: coul.muscle, uF: coul.fort, uRel: { value: rel } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aM;varying float vM;varying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vR=position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uMus;uniform float uF;varying float vM;varying vec3 vR;
// relief du torse : pecs, tablettes, obliques. 0 au creux, 1 sur le muscle
uniform float uRel;
float creux(float d,float l){return 1.-smoothstep(0.,l,abs(d));}
float relief(vec3 r){float ax=abs(r.x),y=r.y;if(r.z<.01||y<.88||y>1.40)return 1.;
  float lat=.072+.012*smoothstep(1.02,1.16,y)-.030*smoothstep(1.0,.90,y);
  float dedans=1.-smoothstep(lat-.012,lat+.004,ax),haut=smoothstep(.90,.97,y)*(1.-smoothstep(1.195,1.225,y)),g=0.;
  g=max(g,creux(ax,.017)*smoothstep(.92,.98,y)*(1.-smoothstep(1.18,1.32,y)));
  float a=ax*ax*1.6;for(int i=0;i<4;i++){float l=i==0?1.032:i==1?1.086:i==2?1.140:1.196;g=max(g,creux(y-l+a*(i==3?-2.:1.),.0165)*dedans*(i==0?.7:1.));}
  g=max(g,creux(ax-lat,.022)*haut*.85);
  float pec=1.236+.9*pow(max(ax-.04,0.),1.5);g=max(g,creux(y-pec,.024)*(1.-smoothstep(.10,.15,ax))*smoothstep(.0,.03,ax)*.6);
  float v=.905+(ax-.05)*1.05;g=max(g,creux(y-v,.02)*smoothstep(.045,.07,ax)*(1.-smoothstep(.11,.14,ax))*.55);
  return 1.-g;}
float hs(vec3 p){return fract(sin(dot(floor(p),vec3(12.98,78.23,37.72)))*43758.5);}
float br(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 r=vR;float ax=abs(r.x);\n${bloc}\nfloat rel=mix(1.,relief(r),uRel);float mm=smoothstep(.35,.6,vM)*uF;diffuseColor.rgb=mix(diffuseColor.rgb,uMus,mm*.86);diffuseColor.rgb*=mix(vec3(.55,.48,.46),vec3(1.),smoothstep(0.,1.,rel));`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(uRel>0.){float hh=smoothstep(0.,1.,relief(vR))*.0040*uRel*clamp(1.6-fwidth(vR.y)/.0035,0.,1.);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gr=sign(de)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(de)*normal-gr);}`);
    };
    m.customProgramCacheKey = () => bloc; return m;
  };
  const peau = mat('#8a6350', .62, `float t=br(r*38.)*.5+br(r*90.)*.5;diffuseColor.rgb*=.95+.1*t;
    float lev=smoothstep(.026,.018,length(vec2(ax*.75,(r.y-1.5525)*2.1)))*step(.12,r.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.13,.11),lev*.55);
    float so=smoothstep(.0055,.003,abs(r.y-(1.6450-4.5*pow(ax-.036,2.)*4.)))*smoothstep(.012,.018,ax)*(1.-smoothstep(.046,.054,ax))*step(.09,r.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.018,.014),so*.85);`, {}, 1);
  const oeil = mat('#a39c95', .25, `float d=length(vec2(ax-.0294,r.y-1.6215));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.015,.01),smoothstep(.0072,.0060,d));`);
  const haut = mat('#e6ddd2', .92, `float y0=r.z>0.?1.335:1.392;float no=.088*sqrt(clamp((r.y-y0)/.085,0.,1.));float em=.140-.030*smoothstep(1.33,1.39,r.y)+.05*smoothstep(1.27,1.13,r.y);
    if(r.y>y0&&ax<no)discard;if(r.y>1.20&&ax>em)discard;if(r.y<.95)discard;
    float ou=min(r.y>y0-.008?abs(ax-no):1.,r.y>1.2?abs(ax-em):1.);if(r.y<y0&&ax<.02)ou=min(ou,y0-r.y);diffuseColor.rgb*=mix(.84,1.,smoothstep(.006,.008,ou));`, { side: T.DoubleSide }, .45);
  const short_ = mat('#5b534c', .9, `float bas=.60;if(r.y>1.015||r.y<bas)discard;diffuseColor.rgb*=mix(.72,1.,step(r.y,.985))*mix(.8,1.,step(bas+.018,r.y));float cote=smoothstep(.012,.008,abs(r.z+.005))*step(.13,ax);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.50,.45),cote*.0);`, { side: T.DoubleSide });
  const chev = mat('#2c1f19', .95, `float z_=r.z;float bord=mix(1.565,1.612,smoothstep(.0,.03,z_));bord=mix(bord,1.692,smoothstep(.060,.088,z_));bord+=.006*smoothstep(.02,.0,ax)*step(.09,z_);
    if(r.y<bord+.004*br(r*300.))discard;if(length(vec2(r.y-1.604,z_-.038))<.032&&ax>.06)discard;diffuseColor.rgb*=.65+.7*br(r*260.);`, { side: T.DoubleSide });
  const chau = mat('#f1ece5', .7, `diffuseColor.rgb*=mix(.62,1.,smoothstep(.016,.019,r.y));diffuseColor.rgb*=mix(1.,.8,smoothstep(.075,.08,r.y));float lac=step(.5,fract(r.z*55.))*smoothstep(.03,.045,r.y)*step(.05,r.z)*step(r.z,.13);diffuseColor.rgb*=1.-.13*lac*step(abs(ax-.2),.028);`);
  const corps = new T.SkinnedMesh(g, [peau, oeil, haut, short_, chev, chau]); corps.bind(sk, new T.Matrix4()); corps.frustumCulled = false; corps.castShadow = corps.receiveShadow = true;
  const gh = new T.BufferGeometry(); for (const k in g.attributes) gh.setAttribute(k, g.attributes[k]); gh.setIndex(g.index); g.groups.filter((x) => x.materialIndex >= 2 && x.materialIndex <= 4).forEach((x) => gh.addGroup(x.start, x.count, x.materialIndex)); g.groups = g.groups.filter((x) => x.materialIndex < 2 || x.materialIndex > 4);
  const habits = new T.SkinnedMesh(gh, corps.material); habits.bind(sk, new T.Matrix4()); habits.frustumCulled = false; habits.receiveShadow = true;
  const sc = new T.Scene(); sc.add(corps, habits); bones.forEach((b) => sc.add(b));
  const cle = new T.DirectionalLight('#fff0e0', 2.7); cle.position.set(-2.2, 3.6, 2.0); cle.castShadow = true; cle.shadow.mapSize.set(2048, 2048); cle.shadow.radius = 5; cle.shadow.bias = -.0006; cle.shadow.normalBias = .035;
  Object.assign(cle.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: .5, far: 8 }); sc.add(cle, cle.target);
  const liseré = new T.DirectionalLight('#ffe2c8', 1.1); liseré.position.set(2.5, 2.2, -2.2); sc.add(liseré, new T.HemisphereLight('#cfd6e2', '#5a4334', 1.15));
  const sol = new T.Mesh(new T.PlaneGeometry(8, 8), new T.ShadowMaterial({ opacity: .55 })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; sc.add(sol);
  const tapis = new T.Mesh(new T.BoxGeometry(.66, .012, 2.05), new T.MeshStandardMaterial({ color: '#332e2a', roughness: .95 })); tapis.position.y = -.0065; tapis.receiveShadow = true; sc.add(tapis);
  const mEl = new T.MeshStandardMaterial({ color: '#8fa3b8', roughness: .6 }), el = [0, 1, 2].map(() => { const m = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 12), mEl); m.castShadow = true; sc.add(m); return m; });
  // machines : pièces placées d'après le corps
  const mM = { b: new T.MeshStandardMaterial({ color: '#77706a', roughness: .45, metalness: .35 }), c: new T.MeshStandardMaterial({ color: '#5f7389', roughness: .8 }), k: new T.MeshStandardMaterial({ color: '#8fa3b8', roughness: .5 }), n: new T.MeshStandardMaterial({ color: '#35302c', roughness: .6 }), v: new T.MeshStandardMaterial({ color: '#3a3531', roughness: 1 }) };
  const gB = new T.BoxGeometry(1, 1, 1), gC = new T.CylinderGeometry(1, 1, 1, 16), piB = [], piC = []; let iB = 0, iC = 0;
  const prend = (l, i, geo) => { if (!l[i]) { l[i] = new T.Mesh(geo, mM.b); l[i].castShadow = l[i].receiveShadow = true; sc.add(l[i]); } l[i].visible = true; return l[i]; };
  const bo_ = (m, p, t, a = 0) => { const o = prend(piB, iB++, gB); o.material = mM[m]; o.position.copy(p); o.scale.set(...t); o.rotation.set(a, 0, 0); }, ba_ = (m, a, b, r) => { const o = prend(piC, iC++, gC), d = b.clone().sub(a); o.material = mM[m]; o.position.copy(a).addScaledVector(d, .5); o.scale.set(r, d.length(), r); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  const poids = (z, x = 0, h = 1.7) => { for (const c of [-1, 1]) ba_('b', V(x + c * .16, 0, z), V(x + c * .16, h, z), .018); ba_('b', V(x - .16, h, z), V(x + .16, h, z), .018); for (let i = 0; i < 7; i++) bo_('n', V(x, .1 + i * .062, z), [.27, .054, .11]); bo_('v', V(x, .02, z), [.42, .04, .3]); };
  function machine3(id) {
    piB.forEach((m) => m.visible = false); piC.forEach((m) => m.visible = false); iB = iC = 0;
    const b = O.pelvis.p, prise = (s) => O['middle_01' + s].p.clone().lerp(O['middle_02' + s].p, .5), G = prise('_l'), D = prise('_r'), M = G.clone().lerp(D, .5), P_ = (x, y, z) => V(x, y, z), pied = O.foot_r.p.clone().lerp(O.foot_l.p, .5), bz = b.z, dehors = (p, e) => p.clone().setX(p.x + Math.sign(p.x) * e);
    const siege = (dos) => { const h = b.y - .165; bo_('c', P_(0, h, bz + .10), [.36, .07, .42]); ba_('b', P_(0, 0, bz + .06), P_(0, h - .03, bz + .06), .03); bo_('v', P_(0, .02, bz + .06), [.5, .04, .62]); if (dos) { bo_('c', P_(0, b.y + .33, bz - .20), [.32, .62, .07], -.03); ba_('b', P_(0, 0, bz - .27), P_(0, b.y + .75, bz - .27), .028); } };
    ({
      poitrine: () => { siege(1); const h = b.y + 1.0, zc = bz - .27; ba_('b', P_(-.42, h, zc), P_(.42, h, zc), .024); for (const p of [G, D]) { const x = Math.sign(p.x) * .42; ba_('b', P_(x, h, zc), P_(x, p.y, p.z), .02); ba_('k', P_(x, p.y, p.z), P_(p.x - Math.sign(p.x) * .06, p.y, p.z), .016); } ba_('b', P_(0, b.y + .7, zc), P_(0, h, zc), .028); poids(bz - .55, 0, 1.45); },
      epaulem: () => { siege(1); const zc = bz - .27, h = b.y + .55; ba_('b', P_(-.46, h, zc), P_(.46, h, zc), .024); for (const p of [G, D]) { const x = Math.sign(p.x) * .46; ba_('b', P_(x, h, zc), P_(x, p.y, p.z), .02); ba_('k', P_(x, p.y, p.z), P_(p.x - Math.sign(p.x) * .06, p.y, p.z), .016); } poids(bz - .55, 0, 1.45); },
      tirage: () => { siege(0); const h = 1.98, z = M.z; const zc = bz + .72; ba_('b', P_(0, 0, zc), P_(0, h, zc), .03); ba_('b', P_(0, h, zc), P_(0, h, bz + .1), .026); ba_('k', P_(0, h, bz + .16), P_(0, M.y, z), .005); ba_('k', P_(-.52, M.y - .03, z), P_(-.3, M.y, z), .014); ba_('k', P_(-.3, M.y, z), P_(.3, M.y, z), .014); ba_('k', P_(.3, M.y, z), P_(.52, M.y - .03, z), .014); ba_('c', P_(-.24, b.y + .13, bz + .36), P_(.24, b.y + .13, bz + .36), .055); ba_('b', P_(0, b.y + .13, bz + .36), P_(0, b.y + .13, zc), .02); poids(zc + .1, 0, 1.98); },
      rame: () => { const h = b.y - .165; bo_('c', P_(0, h, bz - .02), [.36, .07, .46]); ba_('b', P_(0, 0, bz), P_(0, h - .03, bz), .03); bo_('v', P_(0, .05, bz + .45), [.09, .07, 1.45]); bo_('v', P_(0, .02, bz - .1), [.5, .04, .1]); const z = pied.z + .10; for (const c of [-1, 1]) bo_('n', P_(c * .14, pied.y + .06, z + .06), [.17, .34, .03], -.18); const zc = bz + 1.16; ba_('k', M, P_(0, .62, zc), .005); ba_('k', V(-.10, M.y, M.z), V(.10, M.y, M.z), .013); poids(zc + .1, 0, 1.35); },
      presse: () => { const a = -.62, d = V(0, Math.cos(a), Math.sin(a)), n = V(0, -Math.sin(a), Math.cos(a)); const c = O.spine_01.p.clone().addScaledVector(d, .17).addScaledVector(n, -.17); c.x = 0; bo_('c', c, [.40, .78, .08], a); bo_('c', P_(0, b.y - .165, bz + .06), [.40, .08, .34], -.12); bo_('v', P_(0, .03, bz + .45), [.44, .06, 1.9]); ba_('b', P_(0, .05, bz), P_(0, b.y - .2, bz), .035); ba_('b', P_(0, .05, c.z - .12), P_(0, c.y - .06, c.z - .02), .03); const zp = O.ball_r.p.z + .05, yp = pied.y + .09; bo_('n', P_(0, yp, Math.max(zp, pied.z + .055)), [.56, .5, .04], 0); const zc = bz + 1.35; ba_('b', P_(0, yp, zp), P_(0, yp, zc), .022); ba_('k', dehors(G, -.0).setY(G.y - .05), dehors(G, 0).setY(G.y + .06), .014); ba_('k', D.clone().setY(D.y - .05), D.clone().setY(D.y + .06), .014); poids(zc + .08, 0, 1.5); },
      legcurl: () => { const h = b.y - .165; bo_('c', P_(0, h, bz + .22), [.42, .07, 1.0]); for (const z of [bz - .15, bz + .6]) { ba_('b', P_(0, 0, z), P_(0, h - .03, z), .03); bo_('v', P_(0, .02, z), [.5, .04, .08]); } const K = O.calf_r.p, F = pied, dir_ = F.clone().sub(P_(0, K.y, K.z)).normalize(), nn = V(0, -dir_.z, dir_.y), c = P_(0, F.y, F.z).addScaledVector(dir_, -.03).addScaledVector(V(0, dir_.z, -dir_.y), -.085); ba_('c', P_(-.24, c.y, c.z), P_(.24, c.y, c.z), .05); ba_('b', P_(-.28, h, K.z), P_(-.28, c.y, c.z), .018); ba_('b', P_(-.28, c.y, c.z), P_(-.2, c.y, c.z), .014); ba_('b', P_(-.28, h, K.z), P_(0, h - .03, K.z), .018); for (const p of [G, D]) ba_('k', P_(p.x, p.y, p.z - .06), P_(p.x, p.y, p.z + .06), .014); ba_('b', P_(-.17, G.y, G.z), P_(.17, G.y, G.z), .014); },
      curlp: () => { const zc = O.foot_r.p.z + .85; ba_('k', P_(-.26, M.y, M.z), P_(.26, M.y, M.z), .014); ba_('k', M, P_(0, .12, zc - .1), .005); poids(zc, 0, 1.95); },
      tricepsp: () => { const zc = O.foot_r.p.z + .62; ba_('k', P_(-.24, M.y, M.z), P_(.24, M.y, M.z), .014); ba_('k', M, P_(0, 1.98, zc - .22), .005); ba_('b', P_(0, 1.98, zc), P_(0, 1.98, zc - .24), .022); poids(zc, 0, 1.98); },
      molletm: () => { const zc = O.foot_r.p.z - .42, y = O.upperarm_r.p.y + .10; for (const c of [-1, 1]) { bo_('c', P_(c * .165, y, O.upperarm_r.p.z + .0), [.11, .07, .26]); ba_('b', P_(c * .165, y + .05, zc), P_(c * .165, y + .05, O.upperarm_r.p.z + .12), .018); ba_('k', P_(c * .165, y + .05, O.upperarm_r.p.z + .12), c > 0 ? G : D, .014); } ba_('b', P_(-.17, y + .05, zc), P_(.17, y + .05, zc), .02); poids(zc - .04, 0, 1.75); }, 
      etcuisse: () => bo_('v', P_(.2, .95, O.hand_l.p.z + .05), [.9, 1.9, .05])
    }[id] || (() => {}))();
  }
  // sac à dos : porté (1), posé sur le bassin au pont, ou tenu à la main (3)
  const sac = new T.Group(), bret = new T.Group(); sc.add(sac, bret); {
    const doux = (w, h, d, e = .38) => { const g_ = new T.SphereGeometry(1, 40, 28), a = g_.attributes.position; for (let i = 0; i < a.count; i++) { const c = [a.getX(i), a.getY(i), a.getZ(i)].map((v) => Math.sign(v) * Math.abs(v) ** e); a.setXYZ(i, c[0] * w / 2, c[1] * h / 2, c[2] * d / 2); } g_.computeVertexNormals(); return g_; };
    const t1 = new T.MeshStandardMaterial({ color: '#6d8197', roughness: .9 }), t2 = new T.MeshStandardMaterial({ color: '#566a80', roughness: .9 }), t3 = new T.MeshStandardMaterial({ color: '#39444f', roughness: .9 });
    const met = (g_, m, x, y, z, G_ = sac) => { const o = new T.Mesh(g_, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G_.add(o); return o; };
    met(doux(.30, .43, .17), t1, 0, 0, 0); met(doux(.23, .19, .08), t2, 0, -.085, -.085); met(doux(.305, .012, .175, .5), t3, 0, .10, 0); met(doux(.17, .010, .012, .6), t3, 0, -.012, -.122); met(new T.TorusGeometry(.03, .007, 8, 20, Math.PI), t3, 0, .208, .03);
    for (const c of [-1, 1]) { const cu = new T.CatmullRomCurve3([[.085, 1.36, -.155], [.098, 1.432, -.075], [.103, 1.437, .0], [.108, 1.385, .088], [.115, 1.29, .128], [.140, 1.19, .105], [.165, 1.13, .02], [.135, 1.08, -.11]].map((v) => V(v[0] * c, v[1], v[2]))), n_ = 60, w_ = .019, e_ = .006, P0 = [], ix = []; for (let i = 0; i <= n_; i++) { const q_ = cu.getPoint(i / n_), tg = cu.getTangent(i / n_), ou = V(q_.x * .35, 0, q_.z + .02); if (i / n_ < .45) ou.y = .16; ou.addScaledVector(tg, -ou.dot(tg)).normalize(); const la = V().crossVectors(tg, ou); for (const [a, b] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) P0.push(...q_.clone().addScaledVector(la, a * w_).addScaledVector(ou, b * e_ + .004).toArray()); if (i) for (let k = 0; k < 4; k++) { const a = (i - 1) * 4 + k, b = (i - 1) * 4 + (k + 1) % 4; ix.push(a, b, a + 4, b, b + 4, a + 4); } } const g_ = new T.BufferGeometry(); g_.setAttribute('position', new T.Float32BufferAttribute(P0, 3)); g_.setIndex(ix); g_.computeVertexNormals(); const m_ = t2.clone(); m_.side = T.DoubleSide; met(g_, m_, 0, 0, 0, bret); }
  }
  function sac3(m, id) {
    sac.visible = !!m; bret.visible = m === 1 && !/^pont/.test(id); if (!m) return; const s3 = O.spine_03;
    if (m === 3) { const g_ = O.middle_01_r.p.clone().lerp(O.middle_01_l.p, .5); sac.quaternion.identity(); sac.position.copy(g_).add(V(0, -.24, -.03)); return; }
    if (/^pont/.test(id)) { sac.quaternion.copy(O.pelvis.R).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI)); sac.position.copy(V(0, .05, .195).applyQuaternion(O.pelvis.R)).add(O.pelvis.p); return; }
    sac.quaternion.copy(s3.R); sac.position.copy(V(0, 1.235, -.205).sub(s3.h).applyQuaternion(s3.R)).add(s3.p); bret.quaternion.copy(s3.R); bret.position.copy(s3.p).sub(s3.h.clone().applyQuaternion(s3.R));
  }
  const cam = new T.PerspectiveCamera(24, 1, .1, 30);

  // repères au repos
  const dir = (a, b) => O[b].h.clone().sub(O[a].h).normalize(), base = (d, h) => { const z = d.clone().normalize(), x = h.clone().addScaledVector(z, -h.dot(z)).normalize(); return new T.Matrix4().makeBasis(x, V().crossVectors(z, x), z); };
  const vise = (B0, d, h) => new T.Quaternion().setFromRotationMatrix(base(d, h).multiply(B0.clone().transpose()));
  const R0 = {}; for (const s of ['_l', '_r']) {
    R0['cu' + s] = base(dir('thigh' + s, 'calf' + s), X); R0['mo' + s] = base(dir('calf' + s, 'foot' + s), X);
    const b = dir('upperarm' + s, 'lowerarm' + s), a = dir('lowerarm' + s, 'hand' + s), h = V().crossVectors(b, a).normalize(); R0['br' + s] = base(b, h); R0['av' + s] = base(a, h);
    const f = dir('hand' + s, 'middle_01' + s), k = O['index_01' + s].h.clone().sub(O['pinky_01' + s].h), pa = V().crossVectors(f, k).normalize(); if (s === '_r') pa.negate(); R0['pa' + s] = pa; R0['ma' + s] = base(f, pa); R0['f' + s] = f;
  }
  const lon = (a, b) => O[a].h.distanceTo(O[b].h), LC = lon('thigh_l', 'calf_l'), LM = lon('calf_l', 'foot_l'), LB = lon('upperarm_l', 'lowerarm_l'), LA = lon('lowerarm_l', 'hand_l');
  const E = (LC + LM) / 124, rx = (a) => new T.Quaternion().setFromAxisAngle(X, a), slp = (a, b, t) => a.clone().slerp(b, t);
  const fk = (o) => { const p = os[o.par]; o.p.copy(o.h).sub(p.h).applyQuaternion(p.R).add(p.p); };
  const ik = (S, W, l1, l2, pole) => { const d = W.clone().sub(S); let D_ = d.length(); const m = (l1 + l2) * .999; if (D_ > m) { d.multiplyScalar(m / D_); D_ = m; } const u = d.clone().normalize(), x = (l1 * l1 - l2 * l2 + D_ * D_) / (2 * D_), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), v = pole.clone().sub(S); v.addScaledVector(u, -v.dot(u)).normalize(); return [S.clone().addScaledVector(u, x).addScaledVector(v, h), S.clone().add(d)]; };
  const pt = [...Array(n).keys()].filter((i) => { const k = i % 7 === 0; return k; }), tmp = V(), tm = new T.Matrix4(), wi = g.attributes.skinIndex, ww = g.attributes.skinWeight;
  const mats = os.map(() => new T.Matrix4());
  const calc = () => os.forEach((o, i) => { mats[i].compose(o.p, o.R, V(1, 1, 1)); bones[i].matrixWorld.copy(mats[i]); });
  const plusBas = (jambes) => { calc(); const mm = mats.map((m, i) => m.clone().multiply(sk.boneInverses[i])); let y = 9; for (const i of pt) { const b = wi.getX(i), nm = os[b].nom; if (/hand|arm|thumb|index|middle|ring|pinky/.test(nm) || (jambes && /foot|ball|calf|thigh/.test(nm))) continue; let yy = 0; for (let k = 0; k < 4; k++) { const w = ww.getComponent(i, k); if (w) yy += w * tmp.fromBufferAttribute(g.attributes.position, i).applyMatrix4(mm[wi.getComponent(i, k)]).y; } if (yy < y) y = yy; } return y; };
  let cId = ''; const genou = {};
  function pose(A, B, q, id, port = 0) {
    let r = REG[id] || { main: 'long', larg: .22, vue: 35 }; const dx_ = (a, b) => { const t = Math.min(1, Math.max(0, (q - a) / (b - a))); return t * t * (3 - 2 * t); }, qj = id === 'squatdev' ? dx_(0, .68) : q, qb = id === 'squatdev' ? dx_(.42, 1) : q, P = A.map((v, i) => v + (B[i] - v) * (i < 18 ? qj : qb)), J = []; for (let i = 0; i < 22; i += 2) J.push(V(0, (266 - P[i + 1]) * E + .072, (P[i] - 195) * E));
    const [H, S, Ba, K1, F1, T1, K2, F2, T2, C, M] = J, _z = r.main === 'avant' && [H, S, Ba, K1, K2].forEach((p) => { p.y = F1.y + (p.y - F1.y) * .45; }), ang = (a, b) => { const d = b.clone().sub(a); return Math.atan2(d.z, d.y); };
    const tr = ang(Ba, S), te = ang(S, H) - 6 * L, cuisse = Math.PI - ang(Ba, K1);
    // le pied d'appui ne glisse pas : c'est le corps qui recule
    const fe = id === 'fente' || id === 'fentecurl'; if (fe || id === 'matin' || id === 'matine') { const g_ = F1.z - (A[6] - 195) * E; J.forEach((p) => { p.z -= g_; }); if (fe) { const u = .07 * Math.sin(Math.PI * q); F2.y += u; T2.y += u; K2.y += u * .6; } }
    // leg curl : les cuisses restent à plat sur le banc, seuls les tibias montent
    if (id === 'legcurl') { const f = .06 + 1.95 * q, y = Ba.y - .02; for (const [K, F, To] of [[K1, F1, T1], [K2, F2, T2]]) { K.set(0, y, Ba.z - LC); F.set(0, y + Math.sin(f) * LM, K.z - Math.cos(f) * LM); To.set(0, F.y - Math.cos(f) * .1, F.z - Math.sin(f) * .1); } }
    if (port === 1 && /^(matin|mollet1?)$/.test(id)) r = { ...r, main: 'bretelles' };
    // bassin et colonne
    let b0 = tr, b3 = tr; if (r.couche) { const a0 = -Math.PI / 2; if (id === 'crunch') { b0 = a0 + (tr - a0) * .04; b3 = a0 + (tr - a0) * 1.55 + .06; } else if (id === 'pont' || id === 'pont1') { b0 = tr; b3 = a0 + (tr - a0) * .55; } else { b0 = tr + (id === 'inverse' ? .25 * q : 0); b3 = a0; } }
    if (id === 'jack') { b0 = b3 = 0; } if (id === 'etventre') { b0 = tr + .75; b3 = tr - .45; } if (id === 'etdos') { b0 = 1.30; b3 = 1.85; } if (id === 'etjambe') { b0 = tr - .25; b3 = tr + .35; }
    if (id === 'squatdev' || id === 'squat') { const pl = Math.min(1, Math.max(0, tr / .55)); b0 = tr + .06 * pl; b3 = tr - .14 * pl; }
    O.Root.p.set(0, 0, 0); O.pelvis.p.copy(O.pelvis.h); O.pelvis.R.copy(rx(b0)); O.Root.R.copy(O.pelvis.R);
    ['spine_01', 'spine_02', 'spine_03'].forEach((k, i) => { fk(O[k]); O[k].R.copy(rx(mixe(b0, b3, [.3, .65, 1][i]))); });
    fk(O.neck_01); const tt = id === 'jack' ? 0 : id === 'etdos' ? 1.75 : id === 'crunch' ? b3 + .35 * q + .18 : te; O.neck_01.R.copy(rx(mixe(b3, tt, .5))); fk(O.head); O.head.R.copy(rx(tt));
    // jambes
    const pose1 = (s, K, F, To) => {
      const c = O['thigh' + s], m = O['calf' + s], p = O['foot' + s], b = O['ball' + s], cot = s === '_l' ? 1 : -1; fk(c);
      const ouv = id.startsWith('squat') ? .10 + .16 * q0 : r.couche ? .02 : .07, dc = K.clone().sub(Ba).normalize(); dc.x = cot * ouv; if (id === 'jack') { dc.set(cot * (.05 + .36 * q), -1, .06); } const dm = F.clone().sub(K).normalize(); dm.x = cot * (id.startsWith('squat') ? .09 - .10 * q0 : .03); if (id === 'jack') dm.set(cot * (.05 + .34 * q), -1, -.10);
      // un genou ne plie que dans un sens : sinon la jambe est tendue vers la cheville
      { const an = (d) => Math.atan2(-d.z, -d.y); let fl = an(dm) - an(dc); while (fl > Math.PI) fl -= 2 * Math.PI; while (fl < -Math.PI) fl += 2 * Math.PI; genou[s] = fl;
        if (fl < .10 && id !== 'jack') { const l = dc.clone().multiplyScalar(LC).addScaledVector(dm, LM), t = an(l), xx = dc.x, xm = dm.x; dc.set(xx, -Math.cos(t - .05), -Math.sin(t - .05)); dm.set(xm, -Math.cos(t + .05), -Math.sin(t + .05)); } }
      c.R.copy(vise(R0['cu' + s], dc, X)); fk(m); m.R.copy(vise(R0['mo' + s], dm, X)); fk(p);
      const pf = To.clone().sub(F); let a = Math.atan2(-pf.y, pf.z); const orte = id !== 'superman' && To.y < .11 && F.y > .073 && a > .0; if (!id.startsWith('mollet') && To.y < .11 && F.y < .09 && Math.abs(a) < .3) a = 0; const arr = fe && s === '_l'; if (arr) a = 1.1 * q;
      // pied en l'air : la cheville garde un angle humain par rapport au tibia
      if (!arr && F.y > .12 && !r.fixe && !(r.pieds === 1) && !(r.pieds === 2 && s === '_r')) { const th = Math.atan2(-dm.z, -dm.y); let re = a - th; while (re > Math.PI) re -= 2 * Math.PI; while (re < -Math.PI) re += 2 * Math.PI; a = th + (r.couche ? .3 : Math.min(.7, Math.max(-.25, re))); }
      const tou = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), cot * (r.couche ? .05 : .06)); p.R.copy(rx(a)).multiply(tou); fk(b); b.R.copy(arr ? rx(.12 * q).multiply(tou) : orte ? rx(Math.max(a - 1.0, 0)).multiply(tou) : p.R);
    };
    const q0 = Math.min(1, Math.max(0, (cuisse) / 1.2)); pose1('_r', K1, F1, T1); pose1('_l', K2, F2, T2);
    for (const o of os) if (/clav|arm|hand|(index|middle|ring|pinky|thumb)/.test(o.nom)) { fk(o); o.R.copy(O.spine_03.R); }
    // appui : le point le plus bas touche le sol, le pied ou le bassin ne glisse pas
    const cal_ = V(0, r.fixe ? Ba.y - O.pelvis.p.y : -plusBas(r.pieds), 0), app = F1.y > F2.y + .1 ? [F2, 'foot_l'] : [F1, 'foot_r']; cal_.z = r.couche || r.fixe || /^et(ventre|dos)/.test(id) ? Ba.z - O.pelvis.p.z : app[0].z - O[app[1]].p.z; if (id === 'jack') cal_.y += .075 * Math.sin(Math.PI * q);
    for (const o of os) if (!/clav|arm|hand|(index|middle|ring|pinky|thumb)/.test(o.nom)) o.p.add(cal_);
    if (r.pieds) for (const [s, F] of r.pieds === 2 ? [['_r', F1]] : [['_r', F1], ['_l', F2]]) { const c = O['thigh' + s], m = O['calf' + s], p = O['foot' + s], b = O['ball' + s], x = c.p.x * 1.15; const [k, f] = ik(c.p, V(x, .072 + .012, F.z), LC, LM, V(x * 1.3, 2, F.z)); c.R.copy(vise(R0['cu' + s], k.clone().sub(c.p), X)); m.p.copy(k); m.R.copy(vise(R0['mo' + s], f.clone().sub(k), X)); p.p.copy(f); p.R.identity(); fk(b); b.R.identity(); }
    // pieds plantés : ils ne glissent pas, les genoux suivent la pointe des pieds
    const st = { squatdev: [.20, .30], squat: [.20, .30], matin: [.13, .12], matine: [.13, .12], rowing: [.13, .12], curl: [.12, .12], developpe: [.13, .14], etjambe: [.11, .08], curlp: [.12, .12], tricepsp: [.12, .12] }[id];
    if (st) {
      const h = O.thigh_l.p, ay = O.foot_l.h.y, dx = st[0] - h.x, dz = F1.z - h.z, mx = Math.sqrt(Math.max(.01, ((LC + LM) * .992) ** 2 - dx * dx - dz * dz)) + ay, ba = Math.min(0, mx - h.y); for (const o of os) o.p.y += ba;
      for (const s of ['_l', '_r']) { const cot = s === '_l' ? 1 : -1, c = O['thigh' + s], m = O['calf' + s], p = O['foot' + s], b = O['ball' + s], v = V(cot * Math.sin(st[1]), 0, Math.cos(st[1])), [k, f] = ik(c.p, V(cot * st[0], ay, F1.z), LC, LM, c.p.clone().lerp(V(cot * st[0], ay, F1.z), .5).addScaledVector(v, 2)), ax = V().crossVectors(V(0, 1, 0), v); c.R.copy(vise(R0['cu' + s], k.clone().sub(c.p), ax)); m.p.copy(k); m.R.copy(vise(R0['mo' + s], f.clone().sub(k), ax)); p.p.copy(f); p.R.setFromAxisAngle(V(0, 1, 0), cot * st[1] - cot * .03); fk(b); b.R.copy(p.R); }
    }
    // bras
    for (const s of ['_l', '_r']) {
      const lg = LB + LA, cot = s === '_l' ? 1 : -1, cl = O['clavicle' + s], b = O['upperarm' + s], a = O['lowerarm' + s], m = O['hand' + s]; fk(cl);
      const haus = id === 'jack' ? .35 * q : r.main === 'haut' ? .28 * (1 - q) : r.main === 'pousse' ? Math.min(1, Math.max(0, (M.y - S.y) / .5)) * .34 : 0; cl.R.copy(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), cot * haus)).premultiply(O.spine_03.R); fk(b);
      const ech = (LB + LA) / 87 / E, rel = (p) => p.clone().sub(S).multiplyScalar(ech).add(b.p).setX(b.p.x); let W = rel(M), po = rel(C); const lx = cot * (r.larg ?? .22); W.x = lx; po.x = b.p.x + cot * (r.coude || .03) * 4;
      if (r.main === 'sol') { W.set(lx, .06, M.z - .13); if (id === 'pique') { W.z = .405; po.set(cot * .5, b.p.y + .05, b.p.z - .35); } } if (r.main === 'avant') { W.set(lx, .055, b.p.z + LA - .03); po.set(cot * .22, -1, b.p.z - .1); }
      
      if (id === 'jack') { const an = mixe(1.30, -1.25, q); W.set(b.p.x + cot * Math.cos(an) * lg * .97, b.p.y - Math.sin(an) * lg * .97, b.p.z + .06); po = b.p.clone().add(V(cot * .3, 0, -.5)); }
      if (id === 'etcuisse') { if (s === '_r') { W.copy(V(0, .02, .06).applyQuaternion(O.foot_r.R)).add(O.foot_r.p); W.x -= .02; po = b.p.clone().add(V(cot * .5, -.2, -.6)); } else { W.set(b.p.x + .04, b.p.y - .04, b.p.z + lg * .88); po = b.p.clone().add(V(.3, -.6, .2)); } }
      if (r.main === 'loin') { W.set(lx, .05, b.p.z + lg * (.88 + .06 * q)); po.set(cot * .5, .25, b.p.z + .2); }
      if (r.main === 'pend') { W.set(lx, Math.max(.09, b.p.y - lg * .97), b.p.z + .02); po = b.p.clone().add(V(cot * .3, -.2, -.3)); }
      if (r.main === 'bord') { W.set(lx, O.pelvis.p.y - .04, O.pelvis.p.z + .10); po = b.p.clone().add(V(cot * .4, -.2, -.4)); }
      if (r.main === 'haut') { W.set(lx, mixe(b.p.y + lg * .90, b.p.y + .02, q), b.p.z + mixe(.12, .20, q)); po = b.p.clone().add(V(cot * .7, -.8, -.05)); }
      if (r.main === 'epaules') { W.set(cot * .22, b.p.y + .03, b.p.z + .19); po = b.p.clone().add(V(cot * .4, -.8, .1)); }
      if (id === 'legcurl') { W.set(lx, O.pelvis.p.y - .30, b.p.z + .22); po = b.p.clone().add(V(cot * .5, -.1, 0)); }
      if (r.main === 'bretelles') { const u = O.spine_03, w0 = (v) => v.sub(u.h).applyQuaternion(u.R).add(u.p); W = w0(V(cot * .135, 1.235, .165)); po = w0(V(cot * .42, .9, -.05)); }
      if (r.main === 'nuque') { W.copy(V(cot * .12, .02, -.03).applyQuaternion(O.spine_03.R)).add(O.neck_01.p); po = V(cot * .7, -.2, .15).applyQuaternion(O.spine_03.R).add(O.spine_03.p); }
      if (r.main === 'tete') { W.copy(V(cot * .075, .035, -.115).applyQuaternion(O.head.R)).add(O.head.p); po = V(cot * .62, .35, .12).applyQuaternion(O.spine_03.R).add(O.spine_03.p); }
      if (r.main === 'long' && r.couche) { W.set(lx, .05, b.p.z + (LB + LA) * .985); po.set(cot * .5, .1, b.p.z + .25); }
      if (r.main === 'pousse' && id !== 'poitrine') { // coude sous la main, avant-bras vertical, la barre monte tout droit
        const h = id === 'epaulem' ? q : qb, t = id === 'epaulem' ? 0 : tr; W.set(cot * mixe(.255, .225, h), b.p.y + mixe(.05, lg * .975, h), b.p.z + mixe(.155 + .05 * t, .03, h)); po = V(cot * (.33 + .1 * h), b.p.y - .5 + .55 * h, b.p.z + .16); }
      if (r.main === 'curl') { W.x = cot * (b.p.x * cot + .02); po = V(cot * (b.p.x * cot + .03), b.p.y - .5, b.p.z - .16); }
      if (id === 'poitrine') { W.set(cot * .25, b.p.y - .10 + .05 * q, b.p.z + mixe(.17, lg * .95, q)); po = V(cot * .75, b.p.y - .35, b.p.z - .1); }
      let [e, w] = ik(b.p, W, LB, LA, po); const ub = e.clone().sub(b.p), ua = w.clone().sub(e); let h = V().crossVectors(ub, ua); if (h.length() < .004) h.copy(X).multiplyScalar(-1); h.normalize();
      if (r.main === 'long' && !r.couche) h.set(-1, 0, cot * -.2);
      b.R.copy(vise(R0['br' + s], ub, h)); a.p.copy(e); a.R.copy(vise(R0['av' + s], ua, h)); m.p.copy(w);
      const av = ua.clone().normalize(), flex = V().crossVectors(h, av).normalize(); let f = av, pa = V(-cot, 0, 0), poing = .2;
      if (r.main === 'pousse') { f = av.clone(); pa = V(0, 0, 1); poing = 1.62; } if (r.main === 'curl') { pa = flex; poing = 1.62; } if (r.main === 'tire') poing = 1.62;
      if (r.main === 'haut' || r.main === 'epaules') { f = V(0, 1, .15); pa = V(0, 0, 1); poing = 1.62; } if (r.main === 'bas') { pa = flex.clone().negate(); poing = 1.62; } if (r.main === 'bretelles') { f = V(-cot * .55, .75, .1).applyQuaternion(O.spine_03.R); pa = V(-cot * .25, 0, -1).applyQuaternion(O.spine_03.R); poing = 1.62; } if (r.main === 'bord') poing = 1.5; if (id === 'poitrine') { f = V(0, 1, .5); pa = V(0, -.3, 1); }
      if (r.main === 'loin') { f = V(0, 0, 1); pa = V(0, -1, 0); poing = .06; } if (r.main === 'pend') { pa = V(0, 0, -1); poing = id === 'matine' ? 1.62 : .2; } if (id === 'jack') { pa = V(-cot * (1 - q), 0, .15 + q); poing = .15; } if (id === 'etcuisse') { if (s === '_l') { f = V(0, 1, .1); pa = V(0, 0, 1); poing = .05; } else { f = V(.5, -.3, -.8).applyQuaternion(O.foot_r.R); pa = V(0, 0, 0).copy(O.foot_r.p).sub(w).add(V(.2, 0, 0)); poing = .9; } }
      if (r.main === 'sol') { f = V(-cot * .15, 0, 1); pa = V(0, -1, 0); poing = .05; } if (r.main === 'avant') { f = V(-cot * .1, 0, 1); pa = V(0, -1, 0); poing = .12; } if (r.main === 'tete') { f = V(-cot * .8, .35, -.1).applyQuaternion(O.head.R); pa = V(-cot * .3, 0, 1).applyQuaternion(O.head.R); poing = .3; } if (r.main === 'long' && r.couche) { pa = V(0, -1, 0); poing = .1; }
      m.R.copy(vise(R0['ma' + s], f, pa));
      // la moitié de la rotation du poignet passe par l'avant-bras
      const re = a.R.clone().invert().multiply(m.R), ax = dir('lowerarm' + s, 'hand' + s), pr = V(re.x, re.y, re.z).dot(ax); let tw = 2 * Math.atan2(pr, re.w); if (tw > Math.PI) tw -= 2 * Math.PI; if (tw < -Math.PI) tw += 2 * Math.PI; a.R.multiply(new T.Quaternion().setFromAxisAngle(ax, tw * .5));
      const axe = V().crossVectors(R0['f' + s], R0['pa' + s]).normalize();
      for (const d of ['index', 'middle', 'ring', 'pinky']) for (let i = 1; i < 4; i++) { const o = O[`${d}_0${i}${s}`]; fk(o); o.R.copy(m.R).multiply(new T.Quaternion().setFromAxisAngle(axe, poing > 1 ? [0, 1.25, 2.85, 3.9][i] : poing * i * [0, 1, .92, .8][i])); }
      const f0 = R0['f' + s], p0 = R0['pa' + s], k0 = O['index_01' + s].h.clone().sub(O['pinky_01' + s].h).normalize(), noms = ['thumb_01', 'thumb_02', 'thumb_03'], cible = [[.8, .62, .1], [.35, .62, -.7], [-.05, .15, -1]];
      noms.forEach((nm, i) => { const o = O[nm + s]; fk(o); o.R.copy(m.R); if (poing > 1) { const d0 = i < 2 ? dir(nm + s, noms[i + 1] + s) : dir('thumb_02' + s, 'thumb_03' + s), c = V(0, 0, 0).addScaledVector(f0, cible[i][0]).addScaledVector(p0, cible[i][1]).addScaledVector(k0, cible[i][2]).normalize(); o.R.multiply(new T.Quaternion().setFromUnitVectors(d0, c)); } });
    }
    calc(); sk.update(); return r;
  }
  const muscles = (z) => { const u = z.map((k) => ZN.indexOf(k)).filter((i) => i >= 0), a = aM.array; for (let i = 0; i < n; i++) { let m = 0; for (const k of u) m = Math.max(m, zo[i * 10 + k]); a[i] = m / 255; } aM.needsUpdate = true; };
  const tube = (m, a, b, r) => { const d = b.clone().sub(a); m.visible = true; m.position.copy(a).addScaledVector(d, .5); m.scale.set(r, d.length(), r); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
  let rd = null, nuT = true; const cadre = {}, place = new Map();
  // cadrage : boîte commune aux deux positions, pour que l'image ne bouge pas
  function boite(A, B, id, port) { const cl_ = id + port; if (cadre[cl_]) return cadre[cl_]; const b = new T.Box3(); for (const q of [0, .5, 1]) { pose(A, B, q, id, port); for (const o of os) b.expandByPoint(o.p); if (port === 1 && !/^pont/.test(id)) b.expandByPoint(V(0, 1.3, -.30).sub(O.spine_03.h).applyQuaternion(O.spine_03.R).add(O.spine_03.p)); b.expandByPoint(V(0, .15, 0).applyQuaternion(O.head.R).add(O.head.p)); } b.min.y = 0; const rr = REG[id]; if (rr && (rr.couche || rr.tapis || (/sol|avant|devant/.test(rr.main)))) { b.expandByPoint(V(.33, 0, b.min.z)); b.expandByPoint(V(-.33, 0, b.min.z)); } b.expandByVector(V(.03, 0, .09)); b.max.y += .03; const mz = { presse: [0, 1.5, 1.6], legcurl: [0, 0, 0], tirage: [0, 1, 2], rame: [0, 1.4, 1.35], poitrine: [-.65, .2, 1.5], epaulem: [-.65, .2, 1.5], curlp: [0, .95, 1.98], tricepsp: [0, .75, 2], molletm: [-.6, 0, 1.8], etcuisse: [0, 0, 1.9] }[id]; if (mz) { const p0 = /curlp|tricepsp|molletm/.test(id) ? O.foot_r.p.z : O.pelvis.p.z; if (mz[0] < 0) b.min.z = Math.min(b.min.z, p0 + mz[0]); if (mz[1]) b.max.z = Math.max(b.max.z, p0 + mz[1]); b.max.y = Math.max(b.max.y, mz[2] + .02); } return cadre[cl_] = b; }
  function peint(cv, { A, B, q, id, zones, elast, sac: port = 0, vue, marge = 1.04, zoom, tapisOn = true, tour = 0, haut: hv = 9, bas = false, coin = null, haut0 = 0, miroir = false }) {
    if (rd && rd.getContext().isContextLost()) { try { rd.dispose(); } catch {} rd = null; cle.shadow.map = null; } // iPhone : l'image 3D peut être vidée quand l'app passe derrière
    if (!rd) { rd = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFShadowMap; rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.12; }
    const w = cv.width, h = cv.height; rd.setSize(w, h, false);
    const bo = boite(A, B, id, port), r = pose(A, B, q, id, port), k = id + zones; if (cId !== k) { muscles(zones); cId = k; }
    const a = ((vue ?? r.vue) + tour) * L, c = bo.getCenter(V()), e = hv * L, dv = V(-Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
    cam.aspect = w / h; cam.position.copy(c).addScaledVector(dv, 5); cam.lookAt(c); cam.updateMatrixWorld(); let mx = [9, 9, -9, -9];
    const iv = cam.matrixWorld.clone().invert(), tf = Math.tan(cam.fov * L / 2); for (let i = 0; i < 8; i++) { const p = V(i & 1 ? bo.max.x : bo.min.x, i & 2 ? bo.max.y : bo.min.y, i & 4 ? bo.max.z : bo.min.z).applyMatrix4(iv); mx = [Math.min(mx[0], p.x), Math.min(mx[1], p.y), Math.max(mx[2], p.x), Math.max(mx[3], p.y)]; }
    const la = (mx[2] - mx[0]) / 2 / cam.aspect, ha = (mx[3] - mx[1]) / 2; let dist = Math.max(ha, la) / tf * marge + .25; const cen = c.clone().add(V((mx[0] + mx[2]) / 2, (mx[1] + mx[3]) / 2, 0).applyQuaternion(cam.quaternion));
    if (bas) {
      // posé en bas de l'image. Avec un coin occupé en haut à droite, il passe dessous ou à côté, là où il est le plus grand
      const cl_ = [id, port, w, h, coin, haut0, miroir, tour].join(); let f_ = place.get(cl_);
      if (!f_) {
        const hx = V(1, 0, 0).applyQuaternion(cam.quaternion), hy = V(0, 1, 0).applyQuaternion(cam.quaternion), p = V();
        const cale = (xl, xr, yt) => { const ce = cen.clone(); let d = dist; for (let k = 0; k < 6; k++) {
          cam.position.copy(ce).addScaledVector(dv, d); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); let a0 = 9, b0 = 9, a1 = -9, b1 = -9;
          for (let i = 0; i < 8; i++) { p.set(i & 1 ? bo.max.x : bo.min.x, i & 2 ? bo.max.y : bo.min.y, i & 4 ? bo.max.z : bo.min.z).project(cam); a0 = Math.min(a0, p.x); a1 = Math.max(a1, p.x); b0 = Math.min(b0, p.y); b1 = Math.max(b1, p.y); }
          ce.addScaledVector(hx, ((a0 + a1) / 2 - (xr + xl) / 2) * d * tf * cam.aspect).addScaledVector(hy, (b0 + .95) * d * tf); d *= Math.max((a1 - a0) / (xr - xl), (b1 - b0) / (yt + .95)); }
          return { ce, d }; };
        const ht = .97 - 2 * haut0; f_ = cale(-.97, .97, coin ? 1 - 2 * coin[1] : ht); if (coin) { const l_ = 1 - 2 * coin[0], g_ = miroir ? cale(-l_, .97, ht) : cale(-.97, l_, ht); if (g_.d < f_.d) f_ = g_; } place.set(cl_, f_);
      }
      cen.copy(f_.ce); dist = f_.d;
    }
    cam.position.copy(cen).addScaledVector(dv, dist); if (zoom) { const c2 = O[zoom[0]].p; cam.position.copy(c2).addScaledVector(dv, zoom[1]); } cam.updateProjectionMatrix();
    cle.position.set(c.x - 2.2, 3.6, c.z + 1.6); cle.target.position.copy(c); tapis.visible = tapisOn && (r.couche || r.tapis || /sol|avant|devant/.test(r.main)); tapis.position.z = c.z; tapis.scale.z = Math.max(.6, (bo.max.z - bo.min.z + .12) / 2.05);
    machine3(id); sac3(port, id); el.forEach((m) => m.visible = false); if (elast) { ['_l', '_r'].forEach((s, i) => { const p = O['ball' + (id === 'fentecurl' ? '_r' : s)].p.clone(); p.y = .004; p.z -= .05; const m = O['middle_01' + s].p.clone().lerp(O['hand' + s].p, .1); tube(el[i], p, m, .0075); }); const p = O.ball_l.p.clone(), q_ = O.ball_r.p.clone(); p.y = q_.y = .004; p.z -= .05; q_.z -= .05; tube(el[2], p, q_, .0075); if (id === 'fentecurl') el[2].visible = false; }
    haut.visible = !nuT; rd.render(sc, cam); const x = cv.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(rd.domElement, 0, 0, w, h);
  }
  // Dessin en grand, puis recadré sur ce qui est visible
  const t1_ = document.createElement('canvas'), t2_ = document.createElement('canvas');
  function photo(cv, o) {
    const G = Math.min(1100, Math.max(420, Math.round(Math.max(cv.width, cv.height) * 1.5))); t1_.width = G; t1_.height = Math.round(G * .92); peint(t1_, o);
    const p = 4, w = Math.ceil(t1_.width / p), h = Math.ceil(t1_.height / p), x = t2_.getContext('2d', { willReadFrequently: true }); t2_.width = w; t2_.height = h; x.drawImage(t1_, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 24) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
    if (x1 < 0) return false;
    const l = (x1 - x0 + 1) * p, t = (y1 - y0 + 1) * p, e = Math.min(cv.width / l, cv.height / t), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, cv.width, cv.height); c.drawImage(t1_, x0 * p, y0 * p, l, t, (cv.width - l * e) / 2, cv.height - t * e, l * e, t * e); return true;
  }
  return { peint, photo, pose, os, genou, torse: (nu) => { nuT = nu; } };
}
