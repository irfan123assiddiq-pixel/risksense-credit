// SVG prosedural. Semua koordinat berasal dari geometri lokal, tanpa aset gambar.
function seeded(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Group dots into paths by luminance and radius to keep the DOM small.
function particles() {
  const paths = new Map();
  return {
    dot(x, y, level, white = false) {
      const bucket = Math.max(0, Math.min(5, Math.floor(level)));
      const id = (white ? 6 : 0) + bucket;
      if (!paths.has(id)) paths.set(id, []);
      // Subpixel zero-length strokes can disappear when the SVG scales down.
      paths.get(id).push('M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'h.43');
    },
    render() {
      const widths = [.8, 1.1, 1.27, 1.53, 1.85, 2.2];
      const alpha = [.34, .56, .69, .86, .94, 1];
      return Array.from(paths, ([id, dots]) =>
        `<path d="${dots.join('')}" fill="none" stroke="${id >= 6 ? '#e0faff' : '#26f4ff'}"
          stroke-opacity="${alpha[id%6]}" stroke-linecap="round" stroke-width="${widths[id%6]}"/>`
      ).join('');
    }
  };
}

function creditCard() {
  const rand = seeded(2307), dots = particles(), orbits = particles();
  const n = () => rand() + rand() + rand() - 1.5;
  // Rounded perimeter in card space, projected onto an oblique plane.
  function project(u, v) {
    return [90 + 317*u - 38*v + 9*u*v, 113 - 53*u + 179*v + 9*u*v];
  }
  const rim = [];
  for (let j = 0; j < 4; j++) {
    const x = j === 0 || j === 3 ? .046 : .954;
    const y = j < 2 ? .076 : .924;
    for (let a = 0; a <= 12; a++) {
      const angle = (j - 2 + a / 12) * Math.PI / 2;
      rim.push([x + .046*Math.cos(angle), y + .076*Math.sin(angle)]);
    }
  }
  const mix = (a,b,t) => a + (b-a)*t;
  const point = ([x,y]) => x.toFixed(1) + ' ' + y.toFixed(1);
  const outline = 'M' + rim.map(([u,v]) => point(project(u,v))).join('L') + 'Z';

  let fibers = '';
  for (let j = 0; j < rim.length; j++) {
    const [u0,v0] = rim[j], [u1,v1] = rim[(j+1)%rim.length];
    const len = Math.hypot((u1-u0)*310, (v1-v0)*180);
    for (let i = 0; i < len*3; i++) {
      const t = rand(), u = mix(u0,u1,t), v = mix(v0,v1,t);
      const [x,y] = project(u,v);
      const spread = rand() < .49 ? 2.1 : 9;
      const white = rand() > (u*.83+v*.22);
      dots.dot(x+n()*spread, y+n()*spread, (spread < 3 ? 6 : 4.8)*rand(),white);
    }
    for (let i = 0; i < len/5.7; i++) {
      const t = rand(), u = mix(u0,u1,t), v = mix(v0,v1,t);
      const [x,y] = project(u,v);
      const bend = (v-.5)*160;
      const c1 = [137+(x-134)*.42+n()*16, 186+(y-186)*.08+n()*12];
      const c2 = [x-(x-134)*.07+n()*38, y-bend*.72+n()*36];
      const stroke = rand() > .4 ? 'ice' : 'aqua';
      fibers += `<path d="M134 186 C${point(c1)} ${point(c2)} ${point([x,y])}" stroke="url(#${stroke})"
        stroke-width="${(.22+rand()*.5).toFixed(2)}" opacity="${(.16+rand()*.64).toFixed(2)}"/>`;
      for (let k = 0; k < 6; k++) {
        const w = Math.sqrt(rand()), q = 1-w;
        const xy = [x,y].map((end,d) => [134,186][d]*q**3 + 3*q*q*w*c1[d]+3*q*w*w*c2[d]+w**3*end);
        dots.dot(...xy,rand()*4.8, rand() > v*.75);
      }
    }
  }
  for (let i=0; i<1350; i++) {
    const u = rand(), v = rand();
    const [x,y] = project(u,v);
    const edge = Math.min(u,v,1-u,1-v);
    dots.dot(x,y,rand()*(edge<.13 ? 5 : 2),rand()>u);
  }
  for (const [cx,cy,rx,ry,angle] of [[234,191,216,43,-.02],[234,157,234,77,-.49]]) {
    for (let i=0; i<420; i++) {
      const t = 2*Math.PI*(i+rand()*.5)/420, u = rx*Math.cos(t), v = ry*Math.sin(t);
      const x = cx+u*Math.cos(angle)-v*Math.sin(angle);
      const y = cy+u*Math.sin(angle)+v*Math.cos(angle);
      orbits.dot(x,y,rand()*3.5+1,rand()>.72);
      if (rand()<.28) orbits.dot(x+n()*18,y+n()*18,rand()*4.5);
    }
  }
  return `<svg viewBox="0 0 470 322" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="edge"><stop stop-color="#e1faff"/><stop offset="1" stop-color="#0cebee"/></linearGradient>
      <linearGradient id="ice"><stop stop-color="#9dfdff"/><stop offset="1" stop-color="#cbf5ff" stop-opacity=".32"/></linearGradient>
      <linearGradient id="aqua"><stop stop-color="#25f3f7"/><stop offset="1" stop-color="#04cfd9" stop-opacity=".23"/></linearGradient>
      <radialGradient id="aura"><stop stop-color="#dfffff"/><stop offset=".06" stop-color="#57f6ff" stop-opacity=".98"/>
        <stop offset=".34" stop-color="#00d9f9" stop-opacity=".3"/><stop offset="1" stop-color="#00c9ee" stop-opacity="0"/></radialGradient>
      <filter id="halo" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    ${orbits.render()}
    <path d="${outline}" stroke="url(#edge)" stroke-width="5" filter="url(#halo)" opacity=".24"/>
    <path d="${outline}" stroke="url(#edge)" stroke-opacity=".26" fill="#061018" fill-opacity=".87"/>
    <g fill="none">${fibers}</g>${dots.render()}
    <ellipse cx="134" cy="186" rx="72" ry="47" fill="url(#aura)"/>
    <g transform="matrix(1.05,-.17,-.22,1.04,100,161)" stroke="#e6ffff" stroke-width="2" fill="#92faff" fill-opacity=".42">
      <rect width="42" height="38" rx="4"/><path d="M12 0V38 M27 0V38 M0 12H12 M27 12H42 M0 26H12 M27 26H42 M12 8H27V30H12Z" fill="none"/>
      <path d="M3 4h6m-6 4h6m21-4h9m-9 4h9M3 30h6m-6 4h6m21-4h9m-9 4h9" opacity=".8" stroke-width=".8"/>
    </g>
    <ellipse cx="134" cy="186" rx="31" ry="17" fill="url(#aura)"/>
  </svg>`;
}

function miniWave(index) {
  const dots=particles(), rand=seeded(410+index);
  // Dua aliran bertemu di tengah, dengan debu makin renggang di luar kurva.
  for (let i=0; i<52; i++) {
    const t=i/51, phase=(t-.04)*Math.PI*3;
    const upper=39-23*Math.sin(phase);
    const lower=53+16*Math.sin(phase+.36);
    const mid=index ? 46+13*Math.cos(phase-.66) : 44-10*Math.sin(phase-.2);
    for (let j=0; j<13; j++) {
      const weight=(j-6)/6;
      const y=mid+weight**2*((weight<0 ? upper : lower)-mid);
      const scatter=1.8+Math.abs(weight)*9;
      dots.dot(4+t*199+(rand()-.5)*4,y+(rand()-.5)*scatter,
        rand()*3.5+(Math.abs(weight)<.4 ? 1.9 : .35),rand()<.27);
    }
    for (let j=0; j<3; j++) dots.dot(4+t*199,10+rand()*70,rand()*3.5,rand()<.55);
  }
  return `<svg viewBox="0 0 208 90" preserveAspectRatio="none" aria-hidden="true">${dots.render()}</svg>`;
}
