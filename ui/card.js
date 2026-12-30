// Unit ruang kartu. Rotasi dasar hanya diterapkan pada geometri kartu,
// sedangkan orbit memiliki bidang dan kedalaman sendiri.
const CARD_WIDTH = 366;
const CARD_HEIGHT = CARD_WIDTH / 1.59;
const MAX_DOTS = 3000;
const FLOATS = 9; // xyz, rgba, diameter (0 untuk garis), fase
const TAU = Math.PI * 2;

function cardGeometry() {
  const random = seeded(2307);
  const noise = () => random() + random() + random() - 1.5;
  const vertices = [];
  const w = CARD_WIDTH / 2, h = CARD_HEIGHT / 2;
  const radius = 21, chip = [-128, -24, 2], source = [-106, -5, 3];
  const cyan = [.06, .86, .94], white = [.84, .965, 1];
  const horizontal = 2*(w-radius), vertical = 2*(h-radius), arc = Math.PI*radius/2;
  const length = 2*(horizontal + vertical) + arc*4;

  // Sampel menurut panjang busur, termasuk keempat sudut membulat.
  function perimeter(t) {
    let distance = t*length;
    for (let side=0; side<4; side++) {
      const span = side%2 ? vertical : horizontal;
      const angle = side*Math.PI/2;
      const x = (side<2 ? 1 : -1)*(w-radius);
      const y = (side===0 || side===3 ? -1 : 1)*(h-radius);
      if (distance <= span) {
        return [x+(distance-span)*Math.cos(angle)+radius*Math.sin(angle),
                y+(distance-span)*Math.sin(angle)-radius*Math.cos(angle), 0];
      }
      distance -= span;
      if (distance<=arc || side===3) {
        const a = angle - Math.PI/2 + distance/radius;
        return [x+radius*Math.cos(a), y+radius*Math.sin(a), 0];
      }
      distance -= arc;
    }
  }
  function put(point, color, alpha, size=0, phase=0) {
    vertices.push(...point, ...color, alpha, size, phase);
  }
  function segment(a,b,color,alpha) {
    put(a,color,alpha);
    put(b,color,alpha);
  }
  function border(cx,cy,width,height,alpha) {
    const corners = [[cx,cy,3],[cx+width,cy,3],[cx+width,cy+height,3],[cx,cy+height,3]];
    corners.forEach((p,i) => segment(p,corners[(i+1)%4],white,alpha));
  }

  // Kontak dan jalur chip mengikuti orientasi bidang kartu.
  const [cx,cy] = chip;
  border(cx-24,cy-23,48,46,.95);
  border(cx-23,cy-22,46,44,.54);
  border(cx-8,cy-15,16,30,.85);
  for (const side of [-1,1]) {
    const x = cx+side*9;
    segment([x,cy-22,3],[x,cy+22,3],white,.96);
    for (let j=-20;j<=20;j+=2) {
      segment([x,cy+j,3],[cx+side*23,cy+j,3],white,Math.abs(j)===8 ? 1 : .33);
    }
  }
  for (let j=-22; j<=22; j++) segment([cx-22,cy+j,2],[cx+22,cy+j,2],cyan,.14);
  for (let j=-21; j<=21; j+=3) segment([cx+j,cy-22,2],[cx+j,cy+22,2],white,.15);
  for (let j=0;j<144;j++) {
    const a=perimeter(j/144), b=perimeter((j+1)/144);
    const light=a[0]+a[1]*.72<0 ? white : cyan;
    segment(a,b,light,.46);
    segment([a[0],a[1],-3],[b[0],b[1],-3],light,.19);
    // Rapatan tipis di tepi mengikuti bidang kartu, termasuk ketika diputar.
    for (let k=1; k<=4; k++) {
      const inset=p=>[p[0]*(1-k/w),p[1]*(1-k/h),0];
      segment(inset(a),inset(b),light,.12/k);
    }
  }
  const base = vertices.length/FLOATS;

  // Kurva kubik menyebar dari chip. Setiap titik diproyeksikan di GPU.
  const strands = 138, steps = 20;
  const samples = [];
  for (let i=0;i<strands;i++) {
    const edge = perimeter((i*.61803399 + random()*.014)%1);
    const [x,y] = edge;
    // Sentuhan pertama menyebar dari chip, lalu melengkung ke arah tepi.
    const a = [source[0]+(x-source[0])*.32+noise()*24,source[1]+y*.05+noise()*16,5+random()*12];
    const b = [x-(x-source[0])*.16+noise()*43,y*.34+noise()*48,noise()*18];
    const color = random() < .45-y*.002 ? white : cyan;
    const strength = .075+random()**2*.35;
    let prev = source;
    for (let j=1;j<=steps;j++) {
      const t=j/steps, s=1-t;
      const p=edge.map((end,k)=>s*s*s*source[k]+3*s*s*t*a[k]+3*s*t*t*b[k]+t*t*t*end);
      const alpha=strength*(1-.51*t);
      segment(prev,p,color,alpha);
      if (j>3) samples.push(p);
      prev=p;
    }
  }
  const orbitStart=vertices.length/FLOATS;

  // Titik-titik orbit dihubungkan dalam garis putus yang halus.
  function orbit(i,angle) {
    const u=Math.cos(angle), v=Math.sin(angle);
    const tilt = i ? -.49 : -.02;
    const x=(i ? 235 : 216)*u, y=(i ? 80 : 43)*v;
    return [x*Math.cos(tilt)-y*Math.sin(tilt)+9, x*Math.sin(tilt)+y*Math.cos(tilt)+(i ? -26 : 11), 154*v];
  }
  for (let i=0;i<2;i++) {
    for (let n=0;n<400;n++) {
      const a=orbit(i,TAU*n/400), b=orbit(i,TAU*(n+.68)/400);
      const visible=Math.abs(a[0])>150 || Math.abs(a[1])>97;
      segment(a,b,n%4===1 ? white : cyan,visible ? 1 : .045);
    }
  }
  const dotsStart=vertices.length/FLOATS;
  put(source,cyan,.37,157);
  put(source,cyan,.68,55);
  put(source,white,1,14);
  put(chip,cyan,.11,101);
  put([-w+16,-h+12,0],cyan,.21,95);
  put([w-85,h-7,0],cyan,.26,135);

  // Setiap awalan buffer tetap memuat siluet, serat, dan debu di sekitar orbit.
  for (let i=6;i<MAX_DOTS;i++) {
    const kind=i%12;
    let p, color, size=1.14+random()**2*1.84, alpha=.65+random()*.35;
    if (kind<7) {
      p=perimeter((i*.61803398875)%1);
      const spread=kind<4 ? 3.2 : 18;
      size*=1.14;
      p[0]+=noise()*spread;
      p[1]+=noise()*spread;
      p[2]+=noise()*5;
      if (kind>=4) {
        p[0]*=.94;
        p[1]*=.92;
        alpha*=.86;
      }
    } else if (kind<10) {
      p=samples[Math.floor(random()*samples.length)];
      size*=.8;
      alpha*=.75;
    } else if (kind===10) {
      p=[(random()-.5)*CARD_WIDTH,(random()-.5)*CARD_HEIGHT,noise()*17];
      if (Math.abs(p[0])<w*.82 && Math.abs(p[1])<h*.78) alpha*=.42;
    } else {
      p=orbit(i%24>12 ? 1 : 0,TAU*random());
      const spread=random()**2*35;
      p[0]+=noise()*spread;
      p[1]+=noise()*spread;
      p[2]+=noise()*spread;
      size*=1.08;
    }
    color=random() > (.46 + p[0]/285 + p[1]/285) ? white : cyan;
    // Nilai fase negatif menandai titik yang sudah berada di ruang orbit.
    put(p,color,alpha,size,(kind===11 ? -1 : 1)*(.1+random()*TAU));
  }
  return {buffer:new Float32Array(vertices),base,steps,strands,orbitStart,dotsStart};
}


// Satu buffer tetap. Shader mengubah pose, warna dan sebaran tanpa mengirim
// posisi tiap titik dari JavaScript pada setiap frame.
const cardVertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec4 color;
layout(location=2) in vec2 particle;
uniform vec3 scale;
uniform vec2 rotation;
uniform vec4 motion; // fase melayang, sebaran, kelas, gerak otomatis
uniform ivec2 orbitRange;
out vec4 tint;
out float diameter;

void main() {
  vec3 p = position;
  float phase = particle.y;
  bool orbit = phase < 0. || (gl_VertexID >= orbitRange.x && gl_VertexID < orbitRange.y);
  if (!orbit) {
    vec3 x = vec3(.877, -.15, .456);
    vec3 y = vec3(-.156, .796, .585);
    p = mat3(x, y, cross(x,y))*p;
  } else {
    p.y += motion.w * 3. * sin(motion.x + p.x*.008);
  }
  if (phase != 0.) {
    vec3 direction = vec3(cos(phase),sin(phase),cos(phase*13.));
    p += direction * (21.+13.*sin(phase*25.)) * motion.y;
  }
  vec2 c = cos(rotation), s = sin(rotation);
  p.xz = mat2(c.x,-s.x,s.x,c.x)*p.xz;
  p.yz = mat2(c.y,s.y,-s.y,c.y)*p.yz;
  float perspective = 4200./(4200.-p.z);
  vec2 projected = p.xy*perspective + vec2(-6., 19.+3.*motion.w*sin(motion.x));
  gl_Position = vec4(projected*scale.xy, 0., 1.);
  diameter = particle.x*scale.z*perspective;
  if (phase != 0.) diameter = max(diameter,1.05);
  gl_PointSize = diameter+1.4;
  vec3 coral = mix(vec3(1.,.35,.29),vec3(1.,.96,.93),color.r);
  tint = vec4(mix(color.rgb,coral,motion.z), color.a);
}`;

const cardFragment = `#version 300 es
precision mediump float;
in vec4 tint;
in float diameter;
out vec4 pixel;
void main() {
  float alpha = tint.a;
  if (diameter > 0.) {
    float r = length(2.*gl_PointCoord-1.);
    if (diameter > 6.) {
      float glow = max(0.,1.-r);
      alpha *= glow*glow*glow;
    } else {
      float d = .5*(r*(diameter+1.4)-diameter);
      alpha *= 1.-smoothstep(-.55,.84,d);
    }
  }
  pixel = vec4(tint.rgb*alpha,alpha);
}`;

function cardRenderer(gl) {
  const program = gl.createProgram();
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  function release() {
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER,null);
    gl.useProgram(null);
    gl.deleteVertexArray(vao);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  }
  function attach(type,source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, cardVertex);
  attach(gl.FRAGMENT_SHADER, cardFragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    release();
    return null;
  }
  gl.useProgram(program);
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  const {buffer:vertices,base,steps,strands,orbitStart,dotsStart} = cardGeometry();
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  function attribute(id,size,offset) {
    gl.enableVertexAttribArray(id);
    gl.vertexAttribPointer(id,size,gl.FLOAT,false,FLOATS*4,offset*4);
  }
  attribute(0,3,0);
  attribute(1,4,3);
  attribute(2,2,7);
  const uniform = name => gl.getUniformLocation(program,name);
  const scale = uniform('scale'), rotation = uniform('rotation'), motion = uniform('motion');
  gl.uniform2i(uniform('orbitRange'), orbitStart, dotsStart);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE);
  if (gl.getError()!==gl.NO_ERROR) {
    release();
    return null;
  }
  return {
    release,
    resize(width,height) {
      gl.viewport(0,0,width,height);
      const unit = Math.min(width/470,height/322);
      gl.uniform3f(scale,2*unit/width,-2*unit/height,unit);
    },
    draw(yaw,pitch,time,spread,label,auto,dots,detail) {
      gl.uniform2f(rotation,yaw,pitch);
      gl.uniform4f(motion,time,spread,label,auto);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.LINES,0,base+Math.round(strands*detail)*steps*2);
      gl.drawArrays(gl.LINES,orbitStart,dotsStart-orbitStart);
      gl.drawArrays(gl.POINTS,dotsStart,dots);
    }
  };
}

// Semua masukan kartu bersifat lokal. Tidak ada event komponen ke Streamlit.
function interactiveCard(figure, initialLabel) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:true,depth:false,stencil:false});
  if (!gl) return null;
  const renderer = cardRenderer(gl);
  if (!renderer) return null;

  canvas.tabIndex = 0;
  canvas.setAttribute('role','group');
  canvas.setAttribute('aria-label','Kartu partikel 3D. Geser atau gunakan tombol panah untuk memutar. Tekan Home atau Escape untuk kembali.');
  canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowUp ArrowDown Home Escape');
  canvas.title = 'Geser atau gunakan tombol panah. Home untuk posisi awal.';
  const controller = new AbortController();
  const listen = (target,type,fn) => target.addEventListener(type,fn,{signal:controller.signal});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 767.98px)');
  const rad = Math.PI/180;
  const clamp = (x,limit) => Math.min(limit,Math.max(-limit,x));
  const pitchLimit = 30*rad;
  let yaw=0, pitch=0, hover=false, drag=null, spring=null;
  let label=initialLabel, tint=label, from=label, transition=1, time=0;
  let shown=false, inView=false, disposed=false, raf=0, last=0, nextIdle=0;
  let quality=0, count, detail, width=0, height=0;
  let sampleStart=0, intervals=0, cooldown=0;

  function resize() {
    if (!width || !height || disposed) return;
    const small = phone.matches;
    const ratio = Math.min(devicePixelRatio,small ? 1 : 1.5) * (.85**quality);
    const w = Math.max(1,Math.round(width*ratio)), h = Math.max(1,Math.round(height*ratio));
    count = Math.round((small ? 500 : 1500)*(.75**quality));
    detail = (small ? .55 : 1)*(.75**quality);
    if (canvas.width!==w) canvas.width=w;
    if (canvas.height!==h) canvas.height=h;
    renderer.resize(w,h);
    requestFrame();
  }
  function adapt(now,active) {
    // Sampel harus berturut-turut selama interaksi, tanpa jeda idle.
    if (!active) { sampleStart=0; return; }
    if (!sampleStart) { sampleStart=now; intervals=0; return; }
    const elapsed = now-sampleStart;
    intervals++;
    if (elapsed<2000) return;
    const average = elapsed/intervals;
    sampleStart=now;
    intervals=0;
    if (average>22 && quality<3) {
      quality++;
      cooldown=now+8000;
      resize();
    } else if (average<18 && quality>0 && now>=cooldown) {
      quality--;
      cooldown=now+8000;
      resize();
    }
  }
  function visible() {
    return shown && inView && !document.hidden && !disposed && width>0 && height>0;
  }
  function requestFrame() {
    if (!raf && visible()) raf=requestAnimationFrame(renderCard);
  }
  function renderCard(now) {
    raf=0;
    if (!visible()) return;
    const auto = !reduced.matches;
    const active = !!(drag || spring || transition<1);
    if (auto && !active && now<nextIdle) {
      requestFrame();
      return;
    }
    const dt = last ? Math.min(50,Math.max(0,now-last)) : 0;
    last=now;
    nextIdle=active ? 0 : Math.max(now,nextIdle+1000/24);
    if (auto) time+=dt*.00125;
    if (spring) {
      // Solusi pegas redaman kritis, berakhir tepat di pose acuan.
      const t = spring.elapsed+=dt/660;
      const decay = t>=1 ? 0 : (1+10*t)*Math.exp(-10*t);
      yaw=spring.yaw*decay;
      pitch=spring.pitch*decay;
      if (t>=1) spring=null;
    }
    transition=Math.min(1,transition+dt/550);
    const spread=transition<1 ? Math.sin(transition*Math.PI) : 0;
    tint=from+(label-from)*transition;
    adapt(now,active && auto);
    renderer.draw(yaw,pitch,time,spread,tint,Number(auto),count,detail);
    if (auto) requestFrame();
  }
  function invalidate() {
    nextIdle=0;
    requestFrame();
  }
  function releasePointer() {
    if (!drag) return;
    const id=drag.id;
    drag=null;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    canvas.removeAttribute('data-drag');
  }
  function rest(immediate=false) {
    releasePointer();
    hover=false;
    if (immediate || reduced.matches || !(yaw || pitch)) {
      spring=null;
      yaw=pitch=0;
    } else {
      spring={yaw,pitch,elapsed:0};
    }
    invalidate();
  }
  function visibility() {
    if (visible()) {
      invalidate();
    } else {
      cancelAnimationFrame(raf);
      raf=last=sampleStart=0;
      transition=1;
      tint=label;
      rest(true);
    }
  }
  listen(canvas,'pointerdown',e=>{
    if (drag || !e.isPrimary || e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    canvas.dataset.drag='';
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
    spring=null;
    hover=false;
    invalidate();
  });
  listen(canvas,'pointermove',e=>{
    if (drag) {
      if (e.pointerId!==drag.id) return;
      yaw=drag.yaw+(e.clientX-drag.x)*.009;
      pitch=clamp(drag.pitch+(e.clientY-drag.y)*.008,pitchLimit);
    } else {
      if (reduced.matches || e.pointerType==='touch' || e.buttons) return;
      const bounds=canvas.getBoundingClientRect();
      yaw=clamp((e.clientX-bounds.left)/bounds.width*2-1,1)*6*rad;
      pitch=clamp((e.clientY-bounds.top)/bounds.height*2-1,1)*6*rad;
      hover=true;
      spring=null;
    }
    invalidate();
  });
  const end = e=>{ if (drag?.id===e.pointerId) rest(); };
  listen(canvas,'pointerup',end);
  listen(canvas,'pointercancel',end);
  listen(canvas,'lostpointercapture',end);
  listen(canvas,'pointerleave',()=>{if (hover) rest()});
  listen(canvas,'keydown',e=>{
    if (e.key==='Home' || e.key==='Escape') {
      rest(true);
    } else if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) {
      releasePointer();
      spring=null;
      hover=false;
      yaw+=((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*12*rad;
      pitch=clamp(pitch+((e.key==='ArrowDown')-(e.key==='ArrowUp'))*8*rad,pitchLimit);
      invalidate();
    } else return;
    e.preventDefault();
  });
  listen(canvas,'blur',()=>rest());
  listen(document,'visibilitychange',visibility);
  listen(reduced,'change',()=>{
    transition=1;
    time=last=0;
    rest(true);
  });
  listen(phone,'change',()=>{quality=0;resize()});
  listen(window,'resize',resize);
  const sizeObserver = new ResizeObserver(([entry])=>{
    width=entry.contentRect.width;
    height=entry.contentRect.height;
    resize();
  });
  const viewObserver = new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting && entry.intersectionRatio>0;
    visibility();
  });
  function dispose() {
    if (disposed) return;
    disposed=true;
    controller.abort();
    sizeObserver.disconnect();
    viewObserver.disconnect();
    cancelAnimationFrame(raf);
    releasePointer();
    renderer.release();
    canvas.remove();
  }
  listen(canvas,'webglcontextlost',dispose);
  figure.append(canvas);
  sizeObserver.observe(figure);
  viewObserver.observe(canvas);
  return {
    dispose,
    update(nextLabel,changed,show) {
      if (disposed) return;
      if (changed || label!==nextLabel) {
        from=tint;
        label=nextLabel;
        transition=reduced.matches || !show ? 1 : 0;
      }
      shown=show;
      visibility();
    }
  };
}

// Streamlit dapat memanggil cleanup sebelum memakai kembali elemen yang
// sama. Beri render berikutnya kesempatan mempertahankan konteks WebGL.
function mountCard(figure,label,revision,shown) {
  if (!figure.card) {
    figure.card={instance:interactiveCard(figure,label),revision};
  }
  const state=figure.card;
  clearTimeout(state.cleanup);
  state.instance?.update(label,state.revision!==revision,shown);
  state.revision=revision;
  const token=state.token=Symbol();
  return ()=>{
    if (token!==state.token) return;
    state.cleanup=setTimeout(()=>{
      state.instance?.dispose();
      delete figure.card;
    },0);
  };
}
