// The breathing pictures of the pause. Each one says without words when to
// breathe in, rest and breathe out. A picture is a function that draws itself
// once and returns draw({ ph, u, f, t }): phase, progress in it, how far the
// breath is open (0 to 1), and the running time in seconds.
// Colours are written into the picture, so a page's CSP can't take them away.
import "./calm.js";

const TAU = Math.PI * 2, D = { in: 4, hold: 2, out: 6 };        // seconds, a calming 4-2-6
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => .5 - Math.cos(Math.PI * clamp(x)) / 2;
const rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, F = (x) => x.toFixed(2);

const WARM = { halo: "#f3e6c0", d1: "#fbf5e6", d2: "#ece0c5", d3: "#cbbd9d", g1: "#a3b877", g2: "#6f8252", rose: "#e9cfc4", ink: "#2a2114", h3: "#0e0f16" };
const BLUE = { ...WARM, halo: "#80a2ff", d1: "#dfe8ff", d2: "#a9c0ff", d3: "#7f9bf0", g1: "#8fa9e6", g2: "#52689f", ink: "#0e1730" };
const GREEN = { ...WARM, halo: "#b9d49a", d1: "#f1f6e6", d2: "#d3e2bb", d3: "#a9c288", g1: "#9dbd7b", g2: "#64834f" };
// plants and tea keep their natural colours in the dark look as well
const colours = (kind, look) => look !== "dark" ? WARM : ["dandelion", "tea", "grass", "lily"].includes(kind) ? GREEN : BLUE;

const put = (svg, html) => svg.replaceChildren(...new DOMParser().parseFromString(`<!doctype html><body><svg>${html}</svg>`, "text/html").querySelector("svg").childNodes);
const rad = (P, id, stops, extra = "") => `<radialGradient id="${id}" ${extra}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${P[c]}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;
const down = (P, id, c, a = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[c]}" stop-opacity="${a}"/><stop offset="1" stop-color="${P[c]}" stop-opacity="0"/></linearGradient>`;
const glow = (P, id, a = .5) => rad(P, id, [[0, "halo", a], [.45, "halo", a * .32], [1, "halo", 0]]);
const face = (P, id) => rad(P, id, [[0, "d1"], [.7, "d2"], [1, "d3"]], 'cx=".4" cy=".36" r=".7"');
// the wind of the out-breath: rises quickly, dies down slowly
const wind = (ph, u) => ph === "out" ? ease(u / .3) * (1 - ease((u - .45) / .55)) : 0;

const PICTURES = {
  path(s, k, P) {
  const W=290,X=160,all=()=>D.in+D.hold+D.out;
  const y=c=>{const T=all();c=((c%1)+1)%1*T;return c<D.in?142-80*ease(c/D.in):c<D.in+D.hold?62:62+80*ease((c-D.in-D.hold)/D.out)};
  put(s, `<defs>${glow(P,'g'+k,.75)}${face(P,'f'+k)}${down(P,'h'+k,'g1',.2)}<linearGradient id="e${k}"><stop offset="0" stop-color="#000"/><stop offset=".22" stop-color="#fff"/><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="m${k}"><rect width="320" height="190" fill="url(#e${k})"/></mask></defs>
  <g mask="url(#m${k})"><g class="w"><path class="a" fill="url(#h${k})"/><path class="l" fill="none" stroke="${P.d3}" stroke-opacity=".5" stroke-width="1.6"/></g></g><g class="b"><circle r="34" fill="url(#g${k})"/><circle r="8.5" fill="url(#f${k})"/></g>`);
  const w=s.querySelector('.w'),b=s.querySelector('.b');let key='';
  return({ph,u,f})=>{const T=all(),c=(ph==='in'?u*D.in:ph==='hold'?D.in+u*D.hold:D.in+D.hold+u*D.out)/T,kk=D.in+'/'+D.hold+'/'+D.out;
    if(kk!==key){key=kk;let d='';for(let x=-W;x<=2*W;x+=4)d+=(d?'L':'M')+x+' '+F(y(x/W));s.querySelector('.l').setAttribute('d',d);s.querySelector('.a').setAttribute('d',d+`L${2*W} 190L${-W} 190Z`)}
    w.setAttribute('transform',`translate(${F(X-c*W)} 0)`);b.setAttribute('transform',`translate(${X} ${F(y(c)-9)}) scale(${F(.85+.25*f)})`)}},
  moon(s, k, P) {
  const st=[...Array(16)].map((_,i)=>`<circle cx="${F(8+(i+rnd(i*3+1))/16*304)}" cy="${F(8+((i*7)%16+rnd(i*5+2))/16*84)}" r="${F(.6+rnd(i+80)*.7)}" fill="#fff" opacity="${F(.3+rnd(i+9)*.6)}"/>`).join(''),
  h='M0 142C50 120 95 122 140 134S240 150 320 122V190H0Z';
  put(s, `<defs>${glow(P,'g'+k,.55)}${face(P,'f'+k)}${down(P,'h'+k,'g2',.55)}<clipPath id="c${k}"><path d="M0 0H320V122C240 150 185 146 140 134S50 120 0 142Z"/></clipPath></defs><g class="st">${st}</g>
  <g clip-path="url(#c${k})"><g class="b"><circle r="82" fill="url(#g${k})"/><circle r="25" fill="url(#f${k})"/><g fill="${P.d3}" opacity=".45"><ellipse cx="-8" cy="-7" rx="7" ry="5.5"/><ellipse cx="6" cy="-3" rx="5.5" ry="4.5"/><ellipse cx="-5" cy="9" rx="5" ry="3.6"/><ellipse cx="12" cy="8" rx="3" ry="4"/></g></g></g><path d="${h}" fill="url(#h${k})"/><path d="M0 142C50 120 95 122 140 134S240 150 320 122" fill="none" stroke="${P.g1}" stroke-opacity=".35"/>`);
  const b=s.querySelector('.b'),g=b.firstChild,sg=s.querySelector('.st');
  return({f})=>{b.setAttribute('transform',`translate(160 ${F(148-86*f)})`);g.setAttribute('opacity',F(.25+.75*f));sg.setAttribute('opacity',F(.25+.6*f))}},
  dandelion(s, k, P) {
  const N=34,sd=[...Array(N)].map((_,i)=>{const r=i<17?46:i<28?35:22,n=i<17?17:i<28?11:6,j=i<17?i:i<28?i-17:i-28;return{r,a:j/n*360+(i<17?0:i<28?16:30),d:.02+.5*(1-(Math.cos((j/n*360-60)*Math.PI/180)+1)/2)*.9+rnd(i)*.1,x:84+rnd(i+5)*52,y:-20-rnd(i+9)*40,s:rnd(i+3)*90-20}});
  const tuft=[-56,-34,-12,12,34,56].map(a=>{const x=Math.sin(a*Math.PI/180)*9,y=-Math.cos(a*Math.PI/180)*9;return`M0 0L${F(x)} ${F(y)}`}).join('');
  put(s, `<defs>${glow(P,'g'+k,.36)}</defs><path d="M160 84C162 120 154 150 157 190" fill="none" stroke="${P.g2}" stroke-width="2.6"/><circle class="g" cx="160" cy="80" r="74" fill="url(#g${k})"/><g stroke="${P.d1}" fill="none" stroke-width=".9" stroke-linecap="round">${sd.map(()=>`<g><path d="M0 0V-1" stroke-opacity=".6"/><path d="${tuft}"/><circle r="1.4" fill="${P.d3}" stroke="none"/></g>`).join('')}</g><circle cx="160" cy="80" r="5" fill="${P.d3}"/>`);
  const el=[...s.querySelectorAll('g>g')],g=s.querySelector('.g');
  return({ph,u,f,t})=>{g.setAttribute('opacity',F(f));el.forEach((e,i)=>{const o=sd[i];let q=0,gr=1;
    if(ph==='in')gr=ease(clamp(u*1.25-rnd(i+20)*.25));if(ph==='out')q=clamp((u-o.d)/(1-o.d)*1.15);
    const m=q*q*(1.6-.6*q),a=o.a*Math.PI/180,len=o.r*gr,bx=160+Math.sin(a)*4,by=80-Math.cos(a)*4;
    e.setAttribute('transform',`translate(${F(bx+m*o.x+Math.sin(t*1.7+i)*3*q)} ${F(by+m*o.y+Math.sin(t*1.3+i*2)*4*q)}) rotate(${F(o.a+o.s*m+(ph==='hold'?0:0))})`);
    e.setAttribute('opacity',F(clamp(gr*1.4)*(1-ease((q-.45)/.55))));
    const[p,tu,c]=e.children;p.setAttribute('d',`M0 0V${F(-len)}`);tu.setAttribute('transform',`translate(0 ${F(-len)}) scale(${F(.35+.65*gr)})`)})}},
  tea(s, k, P) {
  const cup=globalThis.TGCalm.cup().replace(/<g class="steam"[\s\S]*?<\/g>/,'').replace(/^<svg[^>]*>|<\/svg>$/g,'');
  put(s, `<defs>${glow(P,'g'+k,.3)}</defs><ellipse class="g" cx="160" cy="92" rx="90" ry="70" fill="url(#g${k})"/><g transform="translate(103 76) scale(1.78)">${cup}</g><g class="rp" fill="none" stroke="#e8efcf" stroke-width="1.1"><ellipse cx="160" cy="124"/><ellipse cx="160" cy="124"/></g><g class="v" fill="none" stroke="${P.d1}" stroke-width="4" stroke-linecap="round"><path/><path/><path/></g>`);
  const v=[...s.querySelectorAll('.v path')],rp=[...s.querySelectorAll('.rp ellipse')],g=s.querySelector('.g');
  return({ph,u,f,t})=>{const w=wind(ph,u);g.setAttribute('opacity',F(.3+.7*f));
    v.forEach((p,i)=>{const H=26+62*f-6*Math.abs(i-1);let d='';for(let j=0;j<=16;j++){const z=j/16,x=160+(i-1)*13+Math.sin(z*5.2-t*1.1+i*1.9)*6*z*(1-.4*w)+w*108*z**1.5,y=120-H*z*(1-.35*w)-w*10*z;d+=(j?'L':'M')+F(x)+' '+F(y)}p.setAttribute('d',d);p.setAttribute('opacity',F((.08+.42*f)*(i===1?1:.7)))});
    rp.forEach((e,i)=>{const q=(t*.55+i*.5)%1;e.setAttribute('rx',F(5+21*q));e.setAttribute('ry',F((5+21*q)*.235));e.setAttribute('opacity',F(w*.7*Math.sin(Math.PI*q)))})}},
  grass(s, k, P) {
  const N=64,b=[...Array(N)].map((_,i)=>({x:18+i/(N-1)*284+rnd(i)*6-3,h:(54+rnd(i+7)*52)*(1-.45*Math.abs(i/(N-1)-.5)*2),w:4+rnd(i+3)*3.4,c:i%3})).sort((a,b)=>b.h-a.h);
  const sp=[...Array(7)].map((_,i)=>({x:60+rnd(i+31)*200,y:52+rnd(i+61)*60,p:rnd(i)*6}));
  put(s, `<defs>${glow(P,'g'+k,.5)}${[0,1,2].map(i=>`<linearGradient id="b${i}${k}" gradientUnits="userSpaceOnUse" x1="0" y1="70" x2="0" y2="184"><stop offset="0" stop-color="${i===1?P.d2:P.g1}"/><stop offset=".55" stop-color="${i===2?P.g1:P.g2}"/><stop offset="1" stop-color="${P.g2}" stop-opacity=".05"/></linearGradient>`).join('')}</defs><ellipse class="g" cx="160" cy="112" rx="140" ry="74" fill="url(#g${k})"/>${b.map(o=>`<path fill="url(#b${o.c}${k})"/>`).join('')}<g fill="${P.d1}">${sp.map(()=>'<circle r="1.7"/>').join('')}</g>`);
  const p=[...s.querySelectorAll('path')],g=s.querySelector('.g'),c=[...s.querySelectorAll('circle')];
  return({ph,u,f,t})=>{g.setAttribute('opacity',F(.2+.8*f));p.forEach((e,i)=>{const o=b[i],w=ph==='out'?wind('out',clamp(u*1.18-o.x/320*.18)):0,L=o.h*(.84+.16*f),
    a=w*(1+.13*Math.sin(t*4.2-o.x*.06))+.05*Math.sin(t*.9+o.x*.05)-.07*(ph==='in'?Math.sin(Math.PI*u):0),tx=o.x+Math.sin(a)*L*.95,ty=184-Math.cos(a)*L,mx=o.x+Math.sin(a*.3)*L*.5,my=184-L*.56;
    e.setAttribute('d',`M${F(o.x-o.w/2)} 184Q${F(mx-o.w/2)} ${F(my)} ${F(tx)} ${F(ty)}Q${F(mx+o.w/2)} ${F(my)} ${F(o.x+o.w/2)} 184Z`)});
    c.forEach((e,i)=>{const o=sp[i],w=wind(ph,u);e.setAttribute('cx',F(o.x+Math.sin(t*.5+o.p)*8+w*34));e.setAttribute('cy',F(o.y-22*f+Math.cos(t*.6+o.p)*5));e.setAttribute('opacity',F(f*(.45+.4*Math.sin(t*1.3+o.p))))})}},
  lily(s, k, P) {
  const L=[[-3,.86,62],[3,.86,62],[-2,.95,62],[2,.95,62],[-1,1,64],[1,1,64],[0,1.02,64]],pet=h=>`M0 0C${-h*.33} ${-h*.32} ${-h*.24} ${-h*.76} 0 ${-h}C${h*.24} ${-h*.76} ${h*.33} ${-h*.32} 0 0Z`;
  put(s, `<defs>${glow(P,'g'+k,.6)}<linearGradient id="p${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.d1}"/><stop offset=".55" stop-color="${P.rose}"/><stop offset="1" stop-color="${P.d3}"/></linearGradient></defs>
  <g class="rp" fill="none" stroke="${P.d2}" stroke-width="1.2"><ellipse cx="160" cy="142"/><ellipse cx="160" cy="142"/><ellipse cx="160" cy="142"/></g>
  <circle class="g" cx="160" cy="104" r="92" fill="url(#g${k})"/><ellipse cx="160" cy="146" rx="66" ry="10" fill="${P.g2}"/><ellipse cx="160" cy="144.5" rx="66" ry="9" fill="${P.g1}" opacity=".55"/><g class="fl" transform="translate(160 143)">${L.map(l=>`<path d="${pet(l[2])}" fill="url(#p${k})" stroke="${P.d3}" stroke-width=".7"/>`).join('')}</g>`);
  const p=[...s.querySelectorAll('.fl path')],g=s.querySelector('.g'),rp=[...s.querySelectorAll('.rp ellipse')];
  return({ph,u,f,t})=>{g.setAttribute('opacity',F(.12+.88*f));p.forEach((e,i)=>{const[n,z]=L[i];e.setAttribute('transform',`rotate(${F(n*(5+21*f))}) scale(${F(z*(.78+.2*f)*(1-.2*f*(n===0?.35:0)))} ${F(z*(.92+.12*f))})`)});
    rp.forEach((e,i)=>{const q=ph==='out'?clamp(u*1.5-i*.25):0;e.setAttribute('rx',F(62+92*q));e.setAttribute('ry',F(9+20*q));e.setAttribute('opacity',F(Math.sin(Math.PI*q)*.6))})}},
  feather(s, k, P) {
  const barb=[...Array(9)].map((_,i)=>{const x=-26+i*7;return`M${x} ${F(3-.0045*(x+30)*(x+30)*.6)}l9 -8M${x} ${F(3-.0045*(x+30)*(x+30)*.6)}l10 6`}).join('');
  put(s, `<defs>${glow(P,'g'+k,.42)}<linearGradient id="v${k}"><stop offset="0" stop-color="${P.d3}"/><stop offset=".6" stop-color="${P.d2}"/><stop offset="1" stop-color="${P.d1}"/></linearGradient></defs><ellipse class="sh" cx="160" cy="172" ry="4" fill="${P.h3}"/><g class="b"><circle r="58" fill="url(#g${k})"/><path d="M-34 4C-22 -13 10 -22 48 -12C38 2 6 18 -26 9Z" fill="url(#v${k})"/><path d="${barb}" fill="none" stroke="${P.d3}" stroke-width=".8" stroke-opacity=".7"/><path d="M-54 12C-30 4 10 -8 46 -11.500" fill="none" stroke="${P.ink}" stroke-opacity=".5" stroke-width="1.5" stroke-linecap="round"/><path d="M-54 12L-34 5" fill="none" stroke="${P.d1}" stroke-width="1.8" stroke-linecap="round"/></g>`);
  const b=s.querySelector('.b'),h=s.querySelector('.sh'),g=b.firstChild;
  return({ph,u,f,t})=>{const q=ph==='out'?Math.sin(u*TAU*1.5)*Math.sin(Math.PI*u):0,v=ph==='out'?Math.cos(u*TAU*1.5)*Math.sin(Math.PI*u):0;
    b.setAttribute('transform',`translate(${F(160+q*46+Math.sin(t*.6)*2)} ${F(142-82*f+Math.abs(q)*-7+Math.sin(t*1.1)*1.6*f)}) rotate(${F(v*15-6*f+(ph==='in'?Math.sin(Math.PI*u)*-10:0))})`);
    g.setAttribute('opacity',F(.15+.85*f));h.setAttribute('rx',F(44-22*f));h.setAttribute('opacity',F(.75-.5*f))}},
  light(s, k, P) {
  put(s, `<defs>${glow(P,'g'+k,.42)}${face(P,'f'+k)}</defs><g transform="translate(160 95)"><circle r="75" fill="url(#g${k})"/><circle r="75" fill="url(#g${k})"/><circle r="75" fill="url(#g${k})"/><circle class="d" r="28" fill="url(#f${k})"/></g>`);
  const c=[...s.querySelectorAll('circle')];
  return({f})=>{c.slice(0,3).forEach((v,i)=>{v.setAttribute('transform',`scale(${F(.5+f*(.34+.17*i))})`);v.setAttribute('opacity',F((.3+.7*f)*(1-.24*i)))});c[3].setAttribute('transform',`scale(${F(.84+.2*f)})`)}},
};
// tea first: it is the one shown unless others are chosen
export const KINDS = ["tea", "dandelion", "path", "moon", "grass", "lily", "feather", "light"];
export const pick = (list) => { const l = (Array.isArray(list) ? list : []).filter((k) => KINDS.includes(k)); return l.length ? l[Math.floor(Math.random() * l.length)] : "tea"; };

let uid = 0;
export function picture(kind, look) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 320 190"); svg.setAttribute("aria-hidden", "true");
  return { svg, draw: PICTURES[kind](svg, "tgb" + uid++, colours(kind, look)) };
}

// One clock for everything that breathes. onFrame gets the same object as draw().
// With reduced motion nothing moves; only the phase goes on, for the words.
export function clock(onFrame) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, all = D.in + D.hold + D.out, t0 = performance.now(); let raf = 0;
  const frame = (now) => {
    const t = Math.max(0, now - t0) / 1000, p = t % all, ph = p < D.in ? "in" : p < D.in + D.hold ? "hold" : "out";
    const u = ph === "in" ? p / D.in : ph === "hold" ? (p - D.in) / D.hold : (p - D.in - D.hold) / D.out;
    onFrame({ ...(still ? { ph: "hold", u: .5, f: 1, t: 3 } : { ph, u, f: ph === "in" ? ease(u) : ph === "hold" ? 1 : 1 - ease(u), t }), said: ph, round: Math.floor(t / all) });
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

// The word under the picture: "none", "first" (only the first breath) or
// "always". Its line keeps its height, so nothing moves when the word goes.
function words(el, mode, labels) {
  if (mode === "none") { el.remove(); return () => {}; }
  let last = "", timer = 0;
  return ({ said, round }) => {
    const next = mode === "first" && round > 0 ? "" : labels[said]; if (next === last) return;
    clearTimeout(timer); const show = () => { el.textContent = next; el.style.opacity = next ? 1 : 0; };
    if (last) { el.style.opacity = 0; timer = setTimeout(show, 420); } else show();
    last = next;
  };
}
const wordEl = () => { const el = document.createElement("div"); el.className = "say"; return el; };
export const BREATH_CSS = `.breath{text-align:center}.breath svg{display:block;width:100%;height:100%;overflow:hidden}.breath .say{height:1.6em;line-height:1.6;transition:opacity .42s}`;

// the picture of the pause, with the word below
export function breath(box, { kind = "tea", look, say = "first", labels }) {
  const pic = picture(kind, look), art = document.createElement("div"), w = wordEl();
  art.className = "art"; art.append(pic.svg); box.classList.add("breath"); box.replaceChildren(art, w);
  const speak = words(w, say, labels), stop = clock((o) => { pic.draw(o); speak(o); });
  return { stop };
}

// the clock of the waiting room: a moon with the seconds in it, breathing light
export const MOON_CSS = BREATH_CSS + `.breath .orb{height:var(--size,176px);display:grid;place-items:center}.breath .orb>*{grid-area:1/1;border-radius:50%}
  .breath i{width:var(--size,176px);height:var(--size,176px);background:radial-gradient(circle,rgba(243,230,192,.42),rgba(243,230,192,.13) 46%,transparent 70%)}
  .breath b{position:relative;z-index:1;width:84px;height:84px;background:radial-gradient(circle at 40% 36%,#fbf5e6,#ece0c5 70%,#cbbd9d);display:grid;place-items:center;color:#3a3122;font-size:30px;font-weight:400;font-variant-numeric:tabular-nums}`;
export function moonClock(box, { say = "first", labels }) {
  const orb = document.createElement("div"), disc = document.createElement("b"), w = wordEl(), veils = [0, 1, 2].map(() => document.createElement("i"));
  orb.className = "orb"; orb.append(...veils, disc); box.classList.add("breath"); box.replaceChildren(orb, w);
  const speak = words(w, say, labels), stop = clock((o) => {
    veils.forEach((v, i) => { v.style.transform = `scale(${(.5 + o.f * (.34 + .17 * i)).toFixed(4)})`; v.style.opacity = ((.3 + .7 * o.f) * (1 - .24 * i)).toFixed(3); }); speak(o);
  });
  return { disc, stop };
}
