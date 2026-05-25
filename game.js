// ============================================================
//  BIRTHDAY EXPERIENCE — game.js
//  Inspirado en Journey, Gris, Sky: Children of the Light
// ============================================================
'use strict';

// ── Polyfill roundRect ───────────────────────────────────────
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x,y,w,h,r){
    r = Math.min(r, w/2, h/2);
    this.beginPath();
    this.moveTo(x+r, y);
    this.lineTo(x+w-r, y); this.arcTo(x+w,y,   x+w,y+r,   r);
    this.lineTo(x+w,   y+h-r); this.arcTo(x+w,y+h, x+w-r,y+h, r);
    this.lineTo(x+r,   y+h); this.arcTo(x,  y+h, x,  y+h-r, r);
    this.lineTo(x,     y+r); this.arcTo(x,  y,   x+r,y,     r);
    this.closePath();
  };
}

// ── Utilidades ───────────────────────────────────────────────
const lerp  = (a,b,t) => a+(b-a)*t;
const rand  = (mn,mx) => Math.random()*(mx-mn)+mn;
const rInt  = (mn,mx) => Math.floor(rand(mn,mx+1));
const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));

// ── Detección táctil ─────────────────────────────────────────
const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)
               || window.matchMedia('(pointer:coarse)').matches;
if (isMobile) {
  document.getElementById('touchControls').classList.add('show');
  document.getElementById('touchJump').classList.add('show');
}

// ============================================================
//  INTRO — ESTRELLAS
// ============================================================
(function(){
  const cv=document.getElementById('starsCanvas'), cx=cv.getContext('2d');
  let S=[],W,H;
  function resize(){
    W=cv.width=innerWidth; H=cv.height=innerHeight; S=[];
    for(let i=0;i<300;i++) S.push({
      x:rand(0,W), y:rand(0,H*.78), r:rand(.3,1.9),
      a:rand(.3,1), ts:rand(.004,.022), to:rand(0,Math.PI*2),
      c:['#fff','#cce8ff','#ffd6b0','#e8d0ff','#b0ffe8'][rInt(0,4)]
    });
  }
  addEventListener('resize',resize); resize();
  let t=0;
  (function draw(){
    cx.clearRect(0,0,W,H); t+=.016;
    S.forEach(s=>{
      const a=s.a*(.55+.45*Math.sin(t*s.ts*60+s.to));
      cx.beginPath(); cx.arc(s.x,s.y,s.r,0,Math.PI*2);
      cx.fillStyle=s.c; cx.globalAlpha=a; cx.fill();
      if(s.r>1.2){
        const g=cx.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r*5);
        g.addColorStop(0,s.c); g.addColorStop(1,'transparent');
        cx.beginPath(); cx.arc(s.x,s.y,s.r*5,0,Math.PI*2);
        cx.fillStyle=g; cx.globalAlpha=a*.28; cx.fill();
      }
      cx.globalAlpha=1;
    });
    requestAnimationFrame(draw);
  })();
})();

// ============================================================
//  INTRO — LLUVIA (mejorada: ángulo, variación, splash)
// ============================================================
(function(){
  const cv=document.getElementById('rainCanvas'), cx=cv.getContext('2d');
  let D=[],W,H;
  function resize(){
    W=cv.width=innerWidth; H=cv.height=innerHeight; D=[];
    for(let i=0;i<160;i++) D.push({
      x:rand(0,W), y:rand(-H,H),
      len:rand(14,38), sp:rand(5,11),
      a:rand(.06,.2), w:rand(.4,1.1),
      wind:rand(.08,.18)  // ángulo de viento
    });
  }
  addEventListener('resize',resize); resize();
  (function draw(){
    cx.clearRect(0,0,W,H);
    D.forEach(d=>{
      cx.beginPath(); cx.moveTo(d.x,d.y);
      cx.lineTo(d.x - d.len*d.wind*2, d.y+d.len);
      cx.strokeStyle=`rgba(175,210,255,${d.a})`;
      cx.lineWidth=d.w; cx.stroke();
      d.y+=d.sp; d.x-=d.sp*d.wind;
      if(d.y>H+d.len){d.y=-d.len; d.x=rand(0,W+50);}
      if(d.x<-20){d.x=W+rand(0,50);}
    });
    requestAnimationFrame(draw);
  })();
})();

// ============================================================
//  INTRO — PARTÍCULAS
// ============================================================
(function(){
  const cv=document.getElementById('particlesCanvas'), cx=cv.getContext('2d');
  let P=[],W,H;
  function resize(){
    W=cv.width=innerWidth; H=cv.height=innerHeight; P=[];
    for(let i=0;i<65;i++) P.push({
      x:rand(0,W),y:rand(0,H),vx:rand(-.14,.14),vy:rand(-.28,-.04),
      r:rand(1,3.2),a:rand(.2,.7),
      c:['rgba(255,218,175,','rgba(175,218,255,','rgba(218,175,255,'][rInt(0,2)]
    });
  }
  addEventListener('resize',resize); resize();
  (function draw(){
    cx.clearRect(0,0,W,H);
    P.forEach(p=>{
      p.x+=p.vx; p.y+=p.vy;
      if(p.y<-10){p.y=H+10;p.x=rand(0,W);}
      if(p.x<-10)p.x=W+10; if(p.x>W+10)p.x=-10;
      const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3);
      g.addColorStop(0,p.c+p.a+')'); g.addColorStop(1,p.c+'0)');
      cx.beginPath(); cx.arc(p.x,p.y,p.r*3,0,Math.PI*2); cx.fillStyle=g; cx.fill();
    });
    requestAnimationFrame(draw);
  })();
})();

// ============================================================
//  COMETA SPRITE — Enhanced Comet Animation (24 frames, 8×3)
//  Spritesheet: comet_sheet.png.png — 1376×768px
//  frameW=172, frameH=256, cols=8, rows=3
// ============================================================
const _cometSheet = (function(){
  const img = new Image();
  img.src = 'comet_sheet.png.png';
  return img;
})();
const COMET_FW = 172, COMET_FH = 256, COMET_COLS = 8;
// Cada cometa tiene su propio estado de animación para no interferir entre sí
const _introCometState  = { timer: 0 };
const _mysticCometState = { timer: 0 };
const _finalCometState  = { timer: 0 };
let _introCometActive = true; // bandera para detener el cometa de la intro

function drawCometSprite(ctx, x, y, angle, scale, alpha, state){
  if(!_cometSheet.complete || !_cometSheet.naturalWidth) return;
  state.timer += 0.35;
  const frame = Math.floor(state.timer) % 24;
  const col = frame % COMET_COLS;
  const row = Math.floor(frame / COMET_COLS);
  const dw = COMET_FW * scale, dh = COMET_FH * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    _cometSheet,
    col * COMET_FW, row * COMET_FH, COMET_FW, COMET_FH,
    -dw * 0.75, -dh * 0.5, dw, dh
  );
  ctx.restore();
}

// ============================================================
//  INTRO — COMETA ESTILO "KIMI NO NA WA"
// ============================================================
(function(){
  const intro = document.getElementById('intro');

  // Canvas dedicado para el cometa (encima de todo en la intro)
  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;';
  intro.appendChild(cv);
  const cx = cv.getContext('2d');
  let W, H;
  function resize(){ W = cv.width = innerWidth; H = cv.height = innerHeight; }
  addEventListener('resize', resize); resize();

  // Estado del cometa
  const comet = {
    active: false,
    p: 0,          // progreso 0→1
    dur: 0,
    sx: 0, sy: 0,  // inicio
    ex: 0, ey: 0,  // fin
    // control points para curva
    cx1: 0, cy1: 0,
    cx2: 0, cy2: 0,
    nextLaunch: -1
  };

  // Punto en curva bezier cúbica
  function bezier(t, p0, p1, p2, p3){
    const u=1-t;
    return u*u*u*p0 + 3*u*u*t*p1 + 3*u*t*t*p2 + t*t*t*p3;
  }

  function launchComet(delay){
    setTimeout(()=>{
      // El cometa entra desde arriba-izquierda y cae en arco
      comet.sx = rand(-W*0.1, W*0.3);
      comet.sy = rand(-H*0.05, H*0.15);
      comet.ex = rand(W*0.3, W*0.7);
      comet.ey = rand(H*0.4, H*0.7);
      // Puntos de control para la curva (arco hacia abajo como en la referencia)
      comet.cx1 = comet.sx + (comet.ex-comet.sx)*0.3 + rand(-50,50);
      comet.cy1 = comet.sy + rand(50, 120);
      comet.cx2 = comet.sx + (comet.ex-comet.sx)*0.7 + rand(-50,50);
      comet.cy2 = comet.ey - rand(80, 160);
      comet.dur  = rand(3500, 5500);
      comet.p    = 0;
      comet.active = true;
      comet.t0   = performance.now();
    }, delay);
  }

  // Trail — historial de posiciones para dibujar las colas
  const trail = [];
  const TRAIL_LEN = 280; // trail más largo = colas más largas

  let animT = 0;
  (function draw(now){
    if(!_introCometActive){ cx.clearRect(0,0,W,H); return; }
    cx.clearRect(0, 0, W, H);
    animT += 0.016;

    if(comet.active){
      const elapsed = now - comet.t0;
      comet.p = Math.min(elapsed / comet.dur, 1);
      // Ease in-out
      const e = comet.p < 0.5
        ? 2*comet.p*comet.p
        : -1+(4-2*comet.p)*comet.p;

      const x = bezier(e, comet.sx, comet.cx1, comet.cx2, comet.ex);
      const y = bezier(e, comet.sy, comet.cy1, comet.cy2, comet.ey);

      trail.push({x, y, p: comet.p});
      if(trail.length > TRAIL_LEN) trail.shift();

      if(comet.p >= 1){
        comet.active = false;
        trail.length = 0;
        launchComet(rand(8000, 18000));
      }
    }

    if(trail.length < 3) { requestAnimationFrame(draw); return; }

    // ── Dibujar cometa con sprite ──
    if(trail.length > 10){
      const head = trail[trail.length-1];
      const prev = trail[trail.length-5] || trail[0];
      const angle = Math.atan2(head.y - prev.y, head.x - prev.x);
      drawCometSprite(cx, head.x, head.y, angle, 0.45, 0.92, _introCometState);
    }

    requestAnimationFrame(draw);
  })(performance.now());

  // Lanzar el primer cometa
  launchComet(3000);
  launchComet(14000); // segundo cometa más tarde
})();

// ============================================================
//  INTRO — TEXTO Y CÁMARA
// ============================================================
setTimeout(()=>document.getElementById('line1').classList.add('visible'),1600);
setTimeout(()=>document.getElementById('line2').classList.add('visible'),4000);
setTimeout(()=>document.getElementById('introTitle').classList.add('visible'),6800);
setTimeout(()=>document.getElementById('enterBtn').classList.add('visible'),9200);

(function(){
  const el=document.getElementById('intro'); let t=0;
  (function breathe(){
    t+=.0025;
    el.style.transform=`translate(${Math.sin(t)*5}px,${Math.cos(t*.65)*3.5}px) scale(1.014)`;
    requestAnimationFrame(breathe);
  })();
})();

// ============================================================
//  CONTROLES TÁCTILES — Joystick analógico + botón salto
// ============================================================
let touchLeft=false, touchRight=false, touchJump=false;
// Valor analógico del joystick (-1 a 1) para velocidad proporcional
let joystickX = 0;

(function setupJoystick(){
  const base  = document.getElementById('joystickBase');
  const knob  = document.getElementById('joystickKnob');
  const jumpBtn = document.getElementById('touchJump');
  if(!base || !knob) return;

  const RADIUS = 32; // máximo desplazamiento del knob en px
  let activeTouchId = null;
  let baseRect = null;

  function getBaseCenter(){
    baseRect = base.getBoundingClientRect();
    return { x: baseRect.left + baseRect.width/2, y: baseRect.top + baseRect.height/2 };
  }

  function updateKnob(cx, cy, tx, ty){
    let dx = tx - cx, dy = ty - cy;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if(dist > RADIUS){ dx = dx/dist*RADIUS; dy = dy/dist*RADIUS; }
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    // Zona muerta pequeña (10% del radio)
    const deadzone = RADIUS * 0.10;
    joystickX = Math.abs(dx) > deadzone ? dx / RADIUS : 0;
    touchLeft  = joystickX < -0.15;
    touchRight = joystickX >  0.15;
  }

  function resetKnob(){
    knob.style.transform = 'translate(-50%, -50%)';
    joystickX = 0; touchLeft = false; touchRight = false;
    activeTouchId = null;
  }

  base.addEventListener('touchstart', e=>{
    e.preventDefault();
    if(activeTouchId !== null) return;
    const t = e.changedTouches[0];
    activeTouchId = t.identifier;
    const c = getBaseCenter();
    updateKnob(c.x, c.y, t.clientX, t.clientY);
  }, {passive:false});

  base.addEventListener('touchmove', e=>{
    e.preventDefault();
    for(const t of e.changedTouches){
      if(t.identifier === activeTouchId){
        const c = getBaseCenter();
        updateKnob(c.x, c.y, t.clientX, t.clientY);
      }
    }
  }, {passive:false});

  base.addEventListener('touchend',   e=>{ for(const t of e.changedTouches) if(t.identifier===activeTouchId) resetKnob(); }, {passive:false});
  base.addEventListener('touchcancel',e=>{ for(const t of e.changedTouches) if(t.identifier===activeTouchId) resetKnob(); }, {passive:false});

  // Botón de salto
  if(jumpBtn){
    jumpBtn.addEventListener('touchstart', e=>{ e.preventDefault(); touchJump=true;  jumpBtn.classList.add('pressed');    }, {passive:false});
    jumpBtn.addEventListener('touchend',   e=>{ e.preventDefault(); touchJump=false; jumpBtn.classList.remove('pressed'); }, {passive:false});
    jumpBtn.addEventListener('touchcancel',e=>{ e.preventDefault(); touchJump=false; jumpBtn.classList.remove('pressed'); }, {passive:false});
  }
})();

// ============================================================
//  BOTÓN ENTRAR
// ============================================================
document.getElementById('enterBtn').addEventListener('click',function(){
  const overlay=document.getElementById('transitionOverlay');
  overlay.classList.add('fade-in');
  setTimeout(()=>{
    document.getElementById('intro').style.display='none';
    document.getElementById('gameWorld').classList.add('visible');
    initGameWorld();
  },1700);
  setTimeout(()=>overlay.classList.remove('fade-in'),3000);
  setTimeout(()=>{
    const h=document.getElementById('controlsHint');
    h.style.opacity='1';
    setTimeout(()=>h.style.opacity='0',5500);
  },3600);
});

// ============================================================
//  MUNDO INTERACTIVO
//  SISTEMA DE COORDENADAS:
//  - player.x, player.y  → posición ABSOLUTA en pantalla (píxeles)
//  - cam.x               → desplazamiento horizontal del mundo
//  - Los objetos del mundo tienen coordenadas absolutas en el
//    espacio del mundo; se dibujan como (obj.wx - cam.x, obj.wy)
// ============================================================
function initGameWorld(){
  const skyCv=document.getElementById('skyCanvas');
  const gmCv =document.getElementById('gameCanvas');
  const skyCx=skyCv.getContext('2d');
  const gmCx =gmCv.getContext('2d');
  let W=innerWidth, H=innerHeight;

  function resize(){
    W=skyCv.width=gmCv.width=innerWidth;
    H=skyCv.height=gmCv.height=innerHeight;
    // Reposicionar jugador al suelo si la ventana cambia
    player.y = groundY() - PH;
  }
  addEventListener('resize',resize);
  skyCv.width=gmCv.width=W; skyCv.height=gmCv.height=H;

  const WORLD_W = 5200;
  const PW = 22, PH = 38;          // tamaño lógico del jugador
  const GROUND_FRAC = 0.73;        // fracción de pantalla donde está el suelo
  const groundY = () => H * GROUND_FRAC;

  // ── Cámara ──────────────────────────────────────────────
  const cam = { x:0, tx:0 };

  // ── Jugador — coordenadas ABSOLUTAS en pantalla ──────────
  const player = {
    x: 380,
    y: 0,
    vx:0, vy:0,
    w:PW, h:PH,
    onGround:false,
    facing:1,
    frame:0, ft:0,
    state:'idle',
    gp:0,
    coyoteTime:0,      // frames desde que dejó el suelo (para salto coyote)
    jumpBuffer:0,      // frames de buffer de salto anticipado
    landTimer:0,       // timer de animación de aterrizaje
    walkDust:0,        // timer para polvo al caminar
    prevOnGround:false
  };
  player.y = groundY() - PH;

  // ── Sacudida de cámara ───────────────────────────────────
  const camShake = { x:0, y:0, intensity:0, decay:0.85 };
  function triggerShake(intensity){ camShake.intensity = Math.max(camShake.intensity, intensity); }
  function updateShake(){
    if(camShake.intensity < 0.1){ camShake.x=0; camShake.y=0; camShake.intensity=0; return; }
    camShake.x = (Math.random()-0.5)*camShake.intensity*2;
    camShake.y = (Math.random()-0.5)*camShake.intensity*2;
    camShake.intensity *= camShake.decay;
  }

  // ── Input ────────────────────────────────────────────────
  const keys={};
  addEventListener('keydown',e=>{
    keys[e.code]=true;
    // Jump buffer: registrar intención de salto
    if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW') player.jumpBuffer=10;
  });
  addEventListener('keyup',e=>keys[e.code]=false);

  // ── Estrellas del mundo ──────────────────────────────────
  const wStars=[];
  for(let i=0;i<380;i++) wStars.push({
    wx:rand(0,WORLD_W), y:rand(0,H*.62),
    r:rand(.35,2.3), a:rand(.35,1),
    tw:rand(.003,.02), ph:rand(0,Math.PI*2),
    c:['#fff','#cce8ff','#ffd6b0','#e8d0ff','#b0ffe8'][rInt(0,4)],
    re:Math.random()<.07
  });

  // ── Auroras ──────────────────────────────────────────────
  const auroras=[
    {xf:.18,wf:.55,col:'rgba(70,195,155,',ph:0,  sp:.0035},
    {xf:.48,wf:.62,col:'rgba(50,130,255,',ph:2.1,sp:.0028},
    {xf:.08,wf:.42,col:'rgba(155,70,255,',ph:4.3,sp:.0045}
  ];

  // ── Lluvia ───────────────────────────────────────────────
  const rain=[];
  for(let i=0;i<200;i++) rain.push({
    wx:rand(0,WORLD_W), y:rand(0,H),
    len:rand(9,22), sp:rand(3,7), a:rand(.05,.17), w:rand(.4,1)
  });

  // ── Plataformas (coordenadas del mundo) ──────────────────
  // py = posición Y absoluta en pantalla
  // Para plataformas flotantes: py = groundY() + offset (offset negativo = arriba)
  const platforms=[
    {wx:0,    wy:0,    ww:WORLD_W, wh:22, isGround:true},
    {wx:280,  wy:-115, ww:155, wh:14},
    {wx:560,  wy:-195, ww:125, wh:14},
    {wx:850,  wy:-135, ww:175, wh:14},
    {wx:1150, wy:-75,  ww:145, wh:14},
    {wx:1420, wy:-175, ww:165, wh:14},
    {wx:1720, wy:-95,  ww:195, wh:14},
    {wx:2020, wy:-215, ww:135, wh:14},
    {wx:2300, wy:-155, ww:155, wh:14},
    {wx:2600, wy:-85,  ww:185, wh:14},
    {wx:2880, wy:-195, ww:145, wh:14},
    {wx:3160, wy:-125, ww:165, wh:14},
    {wx:3440, wy:-175, ww:125, wh:14},
    {wx:3720, wy:-95,  ww:205, wh:14},
    {wx:4000, wy:-215, ww:155, wh:14},
    {wx:4280, wy:-145, ww:185, wh:14},
    {wx:4560, wy:-100, ww:200, wh:14},
    {wx:2150, wy:-275, ww:310, wh:18, isObs:true}
  ];

  // Función para obtener Y en pantalla de una plataforma
  function platScreenY(p){ return p.isGround ? groundY() : groundY()+p.wy; }

  // ── Interactables (coordenadas del mundo) ────────────────
  // wx = posición X en el mundo, wy = offset Y desde groundY()
  const items=[
    {wx:430, wy:-155,t:'star',  msg:'Cada estrella tiene un nombre.\nEsta lleva el tuyo.',                      sub:'✦ recuerdo ✦',     f:false,s:false},
    {wx:710, wy:-235,t:'const', msg:'Dibujé esta constelación pensando en ti.\nSiete puntos. Siete razones.',   sub:'✦ constelación ✦', f:false,s:false},
    {wx:1000,wy:-175,t:'candle',msg:'Esta vela lleva encendida\ndesde que te conocí.',                          sub:'✦ luz ✦',          f:false,s:false},
    {wx:1300,wy:-115,t:'mem',   msg:'Recuerdo el día que todo cambió.\nFue un día como hoy.',                   sub:'✦ memoria ✦',      f:false,s:false},
    {wx:1580,wy:-215,t:'star',  msg:'El universo tardó millones de años\nen preparar este momento.',            sub:'✦ cosmos ✦',       f:false,s:false},
    {wx:1880,wy:-135,t:'light', msg:'Hay personas que iluminan sin darse cuenta.\nTú eres una de ellas.',       sub:'✦ luz ✦',          f:false,s:false},
    {wx:2200,wy:-195,t:'candle',msg:'Feliz cumpleaños.\nEstoy feliz de que existas.',                           sub:'✦ celebración ✦',  f:false,s:false},
    {wx:2460,wy:-315,t:'star',  msg:'Desde aquí arriba el mundo se ve pequeño.\nPero tú lo haces enorme.',     sub:'✦ observatorio ✦', f:false,s:false},
    {wx:2760,wy:-125,t:'mem',   msg:'Cada año que pasa\nes un año más de ti en el mundo.\nQué regalo.',         sub:'✦ tiempo ✦',       f:false,s:false},
    {wx:3040,wy:-165,t:'const', msg:'Esta noche el cielo\nescribió tu nombre entre las estrellas.',             sub:'✦ cielo ✦',        f:false,s:false},
    {wx:3320,wy:-215,t:'light', msg:'No necesitas hacer nada especial\npara ser especial.\nYa lo eres.',        sub:'✦ verdad ✦',       f:false,s:false},
    {wx:3600,wy:-135,t:'candle',msg:'Que este año traiga todo lo que mereces.\nY mereces mucho.',               sub:'✦ deseo ✦',        f:false,s:false},
    {wx:3880,wy:-255,t:'star',  msg:'Mira hacia arriba.\n¿Ves esa estrella brillante?\nEsa es tuya.',           sub:'✦ regalo ✦',       f:false,s:false},
    {wx:4160,wy:-185,t:'mem',   msg:'El mejor regalo que pudo darme el universo\nfue conocerte.',               sub:'✦ gratitud ✦',     f:false,s:false},
    {wx:4440,wy:-140,t:'light', msg:'Has llegado lejos.\nY aún te queda mucho camino hermoso por delante.',     sub:'✦ camino ✦',       f:false,s:false},
    {wx:160, wy:-45, t:'sstar', msg:'✦ Secreto encontrado ✦\nHay magia escondida\nen los lugares que menos esperas.',sub:'✦ secreto ✦',f:false,s:true},
    {wx:1080,wy:-295,t:'slight',msg:'✦ Luz oculta ✦\nAlgunas cosas hermosas\nexisten solo para quien las busca.',   sub:'✦ secreto ✦',f:false,s:true},
    {wx:2750,wy:-45, t:'sstar', msg:'✦ Estrella escondida ✦\nEsta estrella solo brilla\npara ojos curiosos.',        sub:'✦ secreto ✦',f:false,s:true},
    {wx:4780,wy:-195,t:'slight',msg:'✦ El último secreto ✦\nLlegaste hasta aquí.\nEso dice mucho de ti.',            sub:'✦ secreto ✦',f:false,s:true}
  ];
  let secretsFound=0;

  // ── Árboles ──────────────────────────────────────────────
  const trees=[];
  for(let i=0;i<90;i++) trees.push({
    wx:rand(0,WORLD_W), layer:rInt(0,2),
    h:rand(85,230), w:rand(32,72),
    a:[.22,.42,.68][rInt(0,2)]
  });
  trees.sort((a,b)=>a.layer-b.layer);

  // ── Luciérnagas ──────────────────────────────────────────
  const flies=[];
  for(let i=0;i<45;i++) flies.push({
    wx:rand(0,WORLD_W), y:rand(H*.3,H*.82),
    vx:rand(-.28,.28), vy:rand(-.18,.18),
    r:rand(1.4,2.8), a:rand(.3,.8), ph:rand(0,Math.PI*2),
    c:['rgba(255,238,140,','rgba(140,255,195,','rgba(195,175,255,'][rInt(0,2)]
  });

  // ── Pétalos ──────────────────────────────────────────────
  const petals=[];
  for(let i=0;i<28;i++) petals.push({
    wx:rand(0,WORLD_W), y:rand(0,H),
    vx:rand(-.38,.38), vy:rand(-.12,.04),
    rot:rand(0,Math.PI*2), rs:rand(-.018,.018),
    sz:rand(3,7), a:rand(.28,.58),
    c:['rgba(255,195,215,','rgba(255,228,195,','rgba(195,215,255,'][rInt(0,2)]
  });

  // ── Partículas de explosión ──────────────────────────────
  // Coordenadas de pantalla (ya convertidas al disparar)
  const bursts=[];
  function spawnBurst(sx,sy,n,secret){
    for(let i=0;i<n;i++){
      const ang=rand(0,Math.PI*2), sp=rand(.5,secret?4.5:2.8);
      bursts.push({x:sx,y:sy,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-rand(.5,2.2),
        r:rand(1.5,4.2),life:1,
        c:secret?['rgba(255,218,90,','rgba(255,175,70,'][rInt(0,1)]
               :['rgba(175,215,255,','rgba(215,175,255,','rgba(255,215,175,'][rInt(0,2)]});
    }
  }

  // ── Polvo de salto (coordenadas de pantalla) ─────────────
  const dust=[];
  function spawnDust(sx,sy){
    for(let i=0;i<8;i++) dust.push({x:sx,y:sy,vx:rand(-1.5,1.5),vy:rand(-1,-.2),r:rand(2,5),life:1});
  }

  // ── Anillo de salto (onda expansiva) ─────────────────────
  const jumpRings=[];
  function spawnJumpRing(sx,sy){
    jumpRings.push({x:sx, y:sy, r:0, life:1});
  }

  // ── Mensajes ─────────────────────────────────────────────
  let msgTimer=null;
  function showMsg(text,sub,secret){
    const box=document.getElementById('messageBox');
    document.getElementById('messageText').innerHTML=text.replace(/\n/g,'<br>');
    document.getElementById('messageSub').textContent=sub||'';
    box.classList.add('show');
    if(msgTimer)clearTimeout(msgTimer);
    msgTimer=setTimeout(()=>box.classList.remove('show'),5500);
    if(secret){
      secretsFound++;
      document.getElementById('secretsFound').textContent=secretsFound;
      document.getElementById('secretsCounter').classList.add('show');
      const notif=document.getElementById('secretNotif');
      document.getElementById('secretText').textContent=`✦ Secreto ${secretsFound} / 4 descubierto ✦`;
      notif.classList.add('show');
      setTimeout(()=>notif.classList.remove('show'),3200);
      // Notificar narrativa — mensaje especial en el cielo
      if(typeof onSecretFound === 'function') onSecretFound(secretsFound);
      if(secretsFound===4 && !endingTriggered){
        endingTriggered = true;
        // Mensaje final antes de los regalos
        if(typeof queueSkyMessage === 'function'){
          queueSkyMessage('Si alguna vez dudas de lo que eres para este universo… recuerda esto.');
        }
        setTimeout(()=>{
          gameRunning = false;
          triggerGiftSelection(()=>{ setTimeout(()=>triggerEnding(), 800); });
        },4000);
      }
    }
  }

  // ── Interacciones ────────────────────────────────────────
  let lastInt=0;
  function checkInteract(){
    const now=Date.now(); if(now-lastInt<600)return;
    // Centro del jugador en pantalla
    const pcx=player.x+PW/2-cam.x, pcy=player.y+PH/2;
    items.forEach(o=>{
      if(o.f)return;
      // Posición del objeto en pantalla
      const ox=o.wx-cam.x, oy=groundY()+o.wy;
      if(Math.hypot(pcx-ox,pcy-oy)<65){
        o.f=true; lastInt=now;
        showMsg(o.msg,o.sub,o.s);
        spawnBurst(ox,oy,o.s?32:16,o.s);
        // Notificar al sistema narrativo
        if(typeof onItemInteract === 'function') onItemInteract(o.t);
      }
    });
  }

  // ── Física del jugador (mejorada) ───────────────────────
  function updatePlayer(){
    const SPD=3.8, GRV=0.58, JUMP=-15;
    const mL=keys['ArrowLeft']||keys['KeyA']||touchLeft;
    const mR=keys['ArrowRight']||keys['KeyD']||touchRight;
    const jmpKey=(keys['Space']||keys['ArrowUp']||keys['KeyW']||touchJump);

    // Movimiento horizontal — joystick analógico da velocidad proporcional
    let targetVx = 0;
    if(Math.abs(joystickX) > 0.15){
      targetVx = joystickX * SPD; // proporcional al desplazamiento del joystick
    } else if(mL){ targetVx = -SPD; }
    else if(mR)  { targetVx =  SPD; }

    player.vx = lerp(player.vx, targetVx, (mL||mR||Math.abs(joystickX)>0.15) ? 0.22 : 0.14);
    if(Math.abs(player.vx)<0.05) player.vx=0;
    if(targetVx < 0) player.facing=-1;
    if(targetVx > 0) player.facing=1;

    // Coyote time
    player.prevOnGround = player.onGround;
    if(player.onGround) player.coyoteTime=8;
    else if(player.coyoteTime>0) player.coyoteTime--;

    // Jump buffer
    if(jmpKey) player.jumpBuffer=10;
    else if(player.jumpBuffer>0) player.jumpBuffer--;

    // Salto con coyote time + buffer
    if(player.jumpBuffer>0 && player.coyoteTime>0){
      player.vy=JUMP; player.onGround=false;
      player.coyoteTime=0; player.jumpBuffer=0;
      spawnDust(player.x+PW/2-cam.x, player.y+PH);
      spawnJumpRing(player.x+PW/2-cam.x, player.y+PH);
      triggerShake(1.5);
    }

    // Gravedad variable (salto más suave si se suelta la tecla)
    if(player.vy<0 && !jmpKey) player.vy+=0.6; // caída rápida si suelta
    player.vy = Math.min(player.vy + GRV, 18);  // terminal velocity

    player.x+=player.vx;
    player.y+=player.vy;
    player.x=clamp(player.x,0,WORLD_W-PW);

    // Colisión con plataformas
    player.onGround=false;
    platforms.forEach(p=>{
      const psy=platScreenY(p);
      if(player.x+PW > p.wx &&
         player.x    < p.wx+p.ww &&
         player.y+PH > psy &&
         player.y+PH < psy+p.wh+Math.abs(player.vy)+2 &&
         player.vy>=0){
        player.y=psy-PH;
        player.vy=0;
        player.onGround=true;
      }
    });

    // Límite inferior
    const gy=groundY();
    if(player.y+PH>gy){player.y=gy-PH;player.vy=0;player.onGround=true;}

    // Aterrizaje — sacudida y polvo
    if(player.onGround && !player.prevOnGround){
      const landSpeed=Math.abs(player.vy+GRV);
      if(landSpeed>5){
        triggerShake(landSpeed*0.4);
        for(let i=0;i<12;i++) spawnDust(player.x+PW/2-cam.x+rand(-8,8), player.y+PH);
      }
      player.landTimer=8;
    }
    if(player.landTimer>0) player.landTimer--;

    // Polvo al caminar
    if(player.onGround && Math.abs(player.vx)>1.5){
      player.walkDust++;
      if(player.walkDust>12){
        player.walkDust=0;
        spawnDust(player.x+PW/2-cam.x, player.y+PH);
      }
    } else player.walkDust=0;

    // Estado de animación
    player.state=!player.onGround?'jump':Math.abs(player.vx)>.3?'walk':'idle';
    if(player.state==='walk'){
      player.ft++;
      if(player.ft>5){player.ft=0;player.frame=(player.frame+1)%8;}
    } else {player.frame=0;player.ft=0;}
    player.gp+=.04;

    // Cámara con suavidad mejorada + look-ahead
    const lookAhead = player.vx * 18;
    cam.tx=clamp(player.x-W/2+PW/2+lookAhead, 0, WORLD_W-W);
    cam.x=lerp(cam.x,cam.tx,.055);

    // Trigger selección de regalos al llegar al final del mapa
    if(player.x > WORLD_W - 200 && !endingTriggered){
      endingTriggered = true;
      // Mensajes finales en el cielo antes de los regalos
      if(typeof queueSkyMessage === 'function'){
        queueSkyMessage('No sé cuántas estrellas existen, pero ninguna compite contigo.');
        setTimeout(()=>queueSkyMessage('Y si el universo se apaga algún día… yo igual te volvería a encontrar en la oscuridad.'), 4000);
      }
      setTimeout(()=>{
        gameRunning = false;
        triggerGiftSelection(()=>{
          gameRunning = true;
          setTimeout(()=>triggerEnding(), 800);
        });
      }, 1500);
    }

    updateShake();
    checkInteract();
  }

  let endingTriggered = false;

  // ── CIELO REDISEÑADO — vivo, emocional, con alma ─────────
  // Elementos: gradiente profundo, nebulosas, luna surrealista,
  // auroras tipo seda, constelaciones vivas, estrellas especiales,
  // nubes atmosféricas, polvo estelar, estrellas fugaces
  const moon = {
    x: 0.78,   // fracción de W
    y: 0.18,   // fracción de H
    r: 0,      // se calcula en drawSky
    phase: 0,
    crackPts: [
      {a:0.3,  len:0.35, branches:2},
      {a:1.1,  len:0.28, branches:1},
      {a:2.4,  len:0.42, branches:3},
      {a:3.8,  len:0.22, branches:1},
      {a:5.0,  len:0.31, branches:2}
    ]
  };

  // Constelaciones — grupos de estrellas conectadas
  const constellations = [
    { pts:[{x:0.08,y:0.12},{x:0.12,y:0.08},{x:0.16,y:0.14},{x:0.13,y:0.19},{x:0.09,y:0.17}], name:'corazon' },
    { pts:[{x:0.35,y:0.06},{x:0.40,y:0.10},{x:0.38,y:0.16},{x:0.44,y:0.13},{x:0.47,y:0.07}], name:'flecha' },
    { pts:[{x:0.62,y:0.08},{x:0.66,y:0.05},{x:0.70,y:0.09},{x:0.68,y:0.14},{x:0.63,y:0.13},{x:0.65,y:0.18}], name:'espiral' },
    { pts:[{x:0.20,y:0.22},{x:0.24,y:0.18},{x:0.28,y:0.22},{x:0.26,y:0.27},{x:0.22,y:0.27}], name:'estrella5' }
  ];

  // Nubes atmosféricas
  const skyClouds = [];
  for(let i=0;i<8;i++) skyClouds.push({
    x: rand(0,1), y: rand(0.05,0.45),
    w: rand(0.15,0.35), h: rand(0.04,0.10),
    sp: rand(0.00003,0.00008),
    a: rand(0.04,0.12),
    layer: rInt(0,2)
  });

  // ── Cometa Místico del Mundo (estilo Kimi no Na wa) ─────────
  const mysticComet = {
    active: false,
    p: 0, dur: 0, t0: 0,
    sx: 0, sy: 0, ex: 0, ey: 0,
    cx1: 0, cy1: 0, cx2: 0, cy2: 0
  };
  const mysticTrail = [];
  const MYSTIC_TRAIL_LEN = 260;

  function launchMysticComet(delay){
    setTimeout(()=>{
      // Obtener modificadores narrativos
      const mod = (typeof getCometModifiers === 'function') ? getCometModifiers() : { eyOffset:0, speedMult:1 };
      mysticComet.sx  = rand(-W*0.1, W*0.3);
      mysticComet.sy  = rand(-H*0.05, H*0.12);
      mysticComet.ex  = rand(W*0.35, W*0.75);
      // En clímax el cometa pasa más cerca (más bajo en pantalla)
      mysticComet.ey  = rand(H*(0.30 + mod.eyOffset), H*(0.55 + mod.eyOffset));
      mysticComet.cx1 = mysticComet.sx + (mysticComet.ex-mysticComet.sx)*0.3 + rand(-60,60);
      mysticComet.cy1 = mysticComet.sy + rand(60, 130);
      mysticComet.cx2 = mysticComet.sx + (mysticComet.ex-mysticComet.sx)*0.7 + rand(-60,60);
      mysticComet.cy2 = mysticComet.ey - rand(70, 150);
      // Duración reducida en fases avanzadas (más rápido)
      mysticComet.dur = rand(3800, 5800) / mod.speedMult;
      mysticComet.p   = 0;
      mysticComet.t0  = performance.now();
      mysticComet.active = true;
      mysticTrail.length = 0;
      Narrative.cometPasses++;
      // Mensaje del cometa al pasar
      if(typeof queueSkyMessage === 'function' && Narrative.cometPasses <= 5){
        const cometMsgs = MSG && MSG.cometa;
        if(cometMsgs) queueSkyMessage(cometMsgs[(Narrative.cometPasses-1) % cometMsgs.length]);
      }
    }, delay);
  }

  function bezierMystic(t, p0, p1, p2, p3){
    const u = 1-t;
    return u*u*u*p0 + 3*u*u*t*p1 + 3*u*t*t*p2 + t*t*t*p3;
  }

  let skyT=0;
  function drawSky(){
    skyCx.clearRect(0,0,W,H);
    skyT+=.007;

    // ── Gradiente de fondo profundo ──
    const bg=skyCx.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,  '#000308');
    bg.addColorStop(0.15,'#010818');
    bg.addColorStop(0.4, '#020d28');
    bg.addColorStop(0.65,'#041535');
    bg.addColorStop(0.85,'#061a3a');
    bg.addColorStop(1,   '#030c1e');
    skyCx.fillStyle=bg; skyCx.fillRect(0,0,W,H);

    // ── Nebulosas profundas (3 capas) ──
    const nebData=[
      {xf:0.15,yf:0.18,rx:0.28,ry:0.14,col:'rgba(60,30,120,',a:0.13,rot:0.2},
      {xf:0.55,yf:0.10,rx:0.32,ry:0.12,col:'rgba(20,60,110,',a:0.11,rot:-0.15},
      {xf:0.82,yf:0.22,rx:0.22,ry:0.10,col:'rgba(80,20,100,',a:0.09,rot:0.3},
      {xf:0.38,yf:0.30,rx:0.20,ry:0.08,col:'rgba(30,80,130,',a:0.08,rot:0.1}
    ];
    nebData.forEach(n=>{
      const nx=n.xf*W - cam.x*0.03, ny=n.yf*H;
      const ng=skyCx.createRadialGradient(nx,ny,0,nx,ny,n.rx*W);
      ng.addColorStop(0,n.col+n.a+')');
      ng.addColorStop(0.5,n.col+(n.a*0.4)+')');
      ng.addColorStop(1,n.col+'0)');
      skyCx.save();
      skyCx.translate(nx,ny);
      skyCx.rotate(n.rot+Math.sin(skyT*0.1)*0.05);
      skyCx.scale(1, n.ry/n.rx);
      skyCx.beginPath(); skyCx.arc(0,0,n.rx*W,0,Math.PI*2);
      skyCx.fillStyle=ng; skyCx.fill();
      skyCx.restore();
    });

    // ── Polvo estelar flotando ──
    skyCx.save();
    for(let i=0;i<60;i++){
      const px=((i*137.5+skyT*8)%W);
      const py=((i*73.1+Math.sin(skyT*0.3+i)*20)%(H*0.7));
      const pa=0.03+0.04*Math.sin(skyT*0.5+i);
      skyCx.beginPath(); skyCx.arc(px,py,0.6,0,Math.PI*2);
      skyCx.fillStyle=`rgba(200,220,255,${pa})`; skyCx.fill();
    }
    skyCx.restore();

    // ── Auroras tipo seda (mejoradas) ──
    auroras.forEach((a,ai)=>{
      const t2=skyT*a.sp*60+a.ph;
      const al=0.38+0.38*Math.sin(t2);
      const ax=a.xf*W - cam.x*0.015 + Math.sin(skyT*0.3+ai)*W*0.04;
      const ay=H*(0.08+0.04*Math.sin(skyT*0.2+ai));

      // Banda principal
      const ag=skyCx.createRadialGradient(ax+W*a.wf*0.5,ay,0,ax+W*a.wf*0.5,ay,W*a.wf);
      ag.addColorStop(0,a.col+(al*0.3)+')');
      ag.addColorStop(0.4,a.col+(al*0.15)+')');
      ag.addColorStop(1,a.col+'0)');
      skyCx.save();
      skyCx.translate(ax+W*a.wf*0.5, ay);
      skyCx.scale(1+0.1*Math.sin(skyT*0.4+ai), 1);
      skyCx.beginPath();
      skyCx.ellipse(0,0,W*a.wf*0.5,H*0.22,Math.sin(skyT*0.15+ai)*0.12,0,Math.PI*2);
      skyCx.fillStyle=ag; skyCx.fill();
      skyCx.restore();

      // Filamento secundario más delgado
      const ag2=skyCx.createRadialGradient(ax+W*a.wf*0.3,ay-H*0.05,0,ax+W*a.wf*0.3,ay-H*0.05,W*a.wf*0.4);
      ag2.addColorStop(0,a.col+(al*0.18)+')');
      ag2.addColorStop(1,a.col+'0)');
      skyCx.beginPath();
      skyCx.ellipse(ax+W*a.wf*0.3,ay-H*0.05,W*a.wf*0.4,H*0.10,Math.sin(skyT*0.2+ai+1)*0.2,0,Math.PI*2);
      skyCx.fillStyle=ag2; skyCx.fill();
    });

    // ── Estrellas del mundo (con halos) ──
    wStars.forEach(s=>{
      const sx=s.wx-cam.x*0.14; if(sx<-25||sx>W+25)return;
      const sa=s.a*(0.55+0.45*Math.sin(skyT*s.tw*60+s.ph));
      // Halo grande para estrellas especiales
      if(s.r>1.8||s.re){
        const hg=skyCx.createRadialGradient(sx,s.y,0,sx,s.y,s.r*10);
        hg.addColorStop(0,`rgba(255,255,255,${sa*0.15})`);
        hg.addColorStop(1,'rgba(255,255,255,0)');
        skyCx.beginPath(); skyCx.arc(sx,s.y,s.r*10,0,Math.PI*2);
        skyCx.fillStyle=hg; skyCx.fill();
      }
      // Glow normal
      if(s.r>1.3||s.re){
        const sg=skyCx.createRadialGradient(sx,s.y,0,sx,s.y,s.r*6);
        sg.addColorStop(0,s.c); sg.addColorStop(1,'transparent');
        skyCx.beginPath(); skyCx.arc(sx,s.y,s.r*6,0,Math.PI*2);
        skyCx.fillStyle=sg; skyCx.globalAlpha=sa*(s.re?0.5:0.22); skyCx.fill();
      }
      skyCx.beginPath(); skyCx.arc(sx,s.y,s.r,0,Math.PI*2);
      skyCx.fillStyle=s.c; skyCx.globalAlpha=sa; skyCx.fill();
      skyCx.globalAlpha=1;
    });

    // ── Constelaciones vivas ──
    constellations.forEach((con,ci)=>{
      const pulse=0.4+0.3*Math.sin(skyT*0.8+ci*1.5);
      const pts=con.pts.map(p=>({
        sx: p.x*W - cam.x*0.12 + Math.sin(skyT*0.15+ci)*3,
        sy: p.y*H + Math.cos(skyT*0.12+ci)*2
      }));
      // Líneas de conexión
      skyCx.save();
      skyCx.strokeStyle=`rgba(180,220,255,${pulse*0.35})`;
      skyCx.lineWidth=0.8;
      skyCx.setLineDash([3,5]);
      skyCx.beginPath();
      pts.forEach((p,i)=>i===0?skyCx.moveTo(p.sx,p.sy):skyCx.lineTo(p.sx,p.sy));
      skyCx.stroke();
      skyCx.setLineDash([]);
      // Puntos de constelación
      pts.forEach(p=>{
        const dg=skyCx.createRadialGradient(p.sx,p.sy,0,p.sx,p.sy,5);
        dg.addColorStop(0,`rgba(200,235,255,${pulse*0.9})`);
        dg.addColorStop(1,'rgba(200,235,255,0)');
        skyCx.beginPath(); skyCx.arc(p.sx,p.sy,5,0,Math.PI*2);
        skyCx.fillStyle=dg; skyCx.fill();
        skyCx.beginPath(); skyCx.arc(p.sx,p.sy,1.5,0,Math.PI*2);
        skyCx.fillStyle=`rgba(255,255,255,${pulse})`; skyCx.fill();
      });
      skyCx.restore();
    });

    // ── Luna surrealista con grietas luminosas ──
    moon.r = Math.max(20, Math.min(W,H)*0.075);
    const mx=moon.x*W - cam.x*0.008;
    const my=moon.y*H;
    moon.phase+=0.0008;

    // Halo exterior difuso
    const mhalo=skyCx.createRadialGradient(mx,my,0,mx,my,moon.r*3.5);
    mhalo.addColorStop(0,'rgba(200,220,255,0)');
    mhalo.addColorStop(0.3,'rgba(200,220,255,0.08)');
    mhalo.addColorStop(0.6,'rgba(160,190,255,0.04)');
    mhalo.addColorStop(1,'rgba(120,160,255,0)');
    skyCx.beginPath(); skyCx.arc(mx,my,moon.r*3.5,0,Math.PI*2);
    skyCx.fillStyle=mhalo; skyCx.fill();

    // Anillo exterior
    const mring=skyCx.createRadialGradient(mx,my,moon.r*0.9,mx,my,moon.r*1.6);
    mring.addColorStop(0,'rgba(180,210,255,0)');
    mring.addColorStop(0.4,'rgba(180,210,255,0.12)');
    mring.addColorStop(1,'rgba(180,210,255,0)');
    skyCx.beginPath(); skyCx.arc(mx,my,moon.r*1.6,0,Math.PI*2);
    skyCx.fillStyle=mring; skyCx.fill();

    // Cuerpo de la luna
    const mg=skyCx.createRadialGradient(mx-moon.r*0.25,my-moon.r*0.25,0,mx,my,moon.r);
    mg.addColorStop(0,'rgba(240,248,255,0.97)');
    mg.addColorStop(0.5,'rgba(210,228,255,0.92)');
    mg.addColorStop(0.85,'rgba(170,200,240,0.85)');
    mg.addColorStop(1,'rgba(140,175,220,0.7)');
    skyCx.beginPath(); skyCx.arc(mx,my,moon.r,0,Math.PI*2);
    skyCx.fillStyle=mg; skyCx.fill();

    // Grietas luminosas
    skyCx.save();
    skyCx.translate(mx,my);
    skyCx.rotate(moon.phase);
    moon.crackPts.forEach(cr=>{
      const glow=0.6+0.4*Math.sin(skyT*1.2+cr.a);
      skyCx.strokeStyle=`rgba(160,210,255,${glow*0.7})`;
      skyCx.lineWidth=0.8;
      skyCx.beginPath();
      skyCx.moveTo(0,0);
      const ex=Math.cos(cr.a)*moon.r*cr.len;
      const ey=Math.sin(cr.a)*moon.r*cr.len;
      skyCx.lineTo(ex,ey);
      skyCx.stroke();
      // Brillo en la grieta
      const cg=skyCx.createRadialGradient(ex*0.5,ey*0.5,0,ex*0.5,ey*0.5,moon.r*0.15);
      cg.addColorStop(0,`rgba(200,230,255,${glow*0.4})`);
      cg.addColorStop(1,'rgba(200,230,255,0)');
      skyCx.beginPath(); skyCx.arc(ex*0.5,ey*0.5,moon.r*0.15,0,Math.PI*2);
      skyCx.fillStyle=cg; skyCx.fill();
      // Ramas
      for(let b=0;b<cr.branches;b++){
        const ba=cr.a+(b%2===0?0.4:-0.4)*(b+1)*0.5;
        const bl=cr.len*0.45;
        skyCx.beginPath();
        skyCx.moveTo(ex*0.5,ey*0.5);
        skyCx.lineTo(Math.cos(ba)*moon.r*bl,Math.sin(ba)*moon.r*bl);
        skyCx.strokeStyle=`rgba(180,220,255,${glow*0.4})`;
        skyCx.lineWidth=0.5;
        skyCx.stroke();
      }
    });
    skyCx.restore();

    // Sombra sutil en la luna (lado oscuro)
    const mshad=skyCx.createRadialGradient(mx,my,0,mx,my,moon.r);
    mshad.addColorStop(0,'rgba(10,15,40,0)');
    mshad.addColorStop(0.5,'rgba(10,15,40,0.05)');
    mshad.addColorStop(1,'rgba(10,15,40,0.3)');
    skyCx.beginPath(); skyCx.arc(mx,my,moon.r,0,Math.PI*2);
    skyCx.fillStyle=mshad; skyCx.fill();

    // ── Nubes atmosféricas ──
    skyClouds.forEach(cl=>{
      cl.x=(cl.x+cl.sp)%1.2;
      const cx2=(cl.x-0.1)*W - cam.x*(0.02+cl.layer*0.01);
      const cy2=cl.y*H;
      const rw=cl.w*W*0.5;
      const rh=Math.max(rw*0.15, cl.h*H*0.5);
      const cg=skyCx.createRadialGradient(cx2,cy2,0,cx2,cy2,rw);
      cg.addColorStop(0,`rgba(180,210,255,${cl.a})`);
      cg.addColorStop(0.5,`rgba(160,195,240,${cl.a*0.5})`);
      cg.addColorStop(1,'rgba(140,180,230,0)');
      skyCx.save();
      skyCx.translate(cx2,cy2);
      skyCx.scale(1, rh/rw);
      skyCx.beginPath(); skyCx.arc(0,0,rw,0,Math.PI*2);
      skyCx.fillStyle=cg; skyCx.fill();
      skyCx.restore();
    });

    // ── Cometa Místico (múltiples colas, estilo Kimi no Na wa) ──
    if(!mysticComet.active && mysticTrail.length === 0 && mysticComet.t0 === 0){
      // Primer lanzamiento al entrar al mundo
      launchMysticComet(2000);
      mysticComet.t0 = -1; // marcar como programado
    }
    if(mysticComet.active){
      const elapsed = performance.now() - mysticComet.t0;
      mysticComet.p = Math.min(elapsed / mysticComet.dur, 1);
      const e = mysticComet.p < 0.5
        ? 2*mysticComet.p*mysticComet.p
        : -1+(4-2*mysticComet.p)*mysticComet.p;
      const cx3 = bezierMystic(e, mysticComet.sx, mysticComet.cx1, mysticComet.cx2, mysticComet.ex);
      const cy3 = bezierMystic(e, mysticComet.sy, mysticComet.cy1, mysticComet.cy2, mysticComet.ey);
      mysticTrail.push({x: cx3, y: cy3});
      if(mysticTrail.length > MYSTIC_TRAIL_LEN) mysticTrail.shift();
      if(mysticComet.p >= 1){
        mysticComet.active = false;
        mysticTrail.length = 0;
        // Delay mínimo de 10s para evitar solapamiento
        const mod = (typeof getCometModifiers === 'function') ? getCometModifiers() : { relaunchDelay: 14000 };
        const safeDelay = Math.max(10000, mod.relaunchDelay);
        launchMysticComet(safeDelay);
        mysticComet.t0 = -1;
      }
    }
    // Forzar lanzamiento inmediato si la narrativa lo pide
    // Solo si no hay cometa activo ni trail visible
    if(typeof Narrative !== 'undefined' && Narrative.forceCometLaunch
       && !mysticComet.active && mysticTrail.length === 0){
      Narrative.forceCometLaunch = false;
      launchMysticComet(500);
      mysticComet.t0 = -1;
    }
    if(mysticTrail.length >= 3){
      const head = mysticTrail[mysticTrail.length-1];
      const prev = mysticTrail[Math.max(0, mysticTrail.length-6)];
      const angle = Math.atan2(head.y - prev.y, head.x - prev.x);
      // Escala controlada: máximo 0.55 para que no sea enorme
      const mod = (typeof getCometModifiers === 'function') ? getCometModifiers() : { scale:0.45, alpha:0.90 };
      const safeScale = Math.min(mod.scale * 0.45, 0.55);
      drawCometSprite(skyCx, head.x, head.y, angle, safeScale, mod.alpha, _mysticCometState);
    }

    // ── Tinte narrativo del cielo ──
    if(typeof drawNarrativeTint === 'function') drawNarrativeTint(skyCx, W, H);

    // ── Mensajes flotantes en el cielo ──
    if(typeof drawSkyMessages === 'function') drawSkyMessages(skyCx, W, H);

    // ── Efectos narrativos (cumpleaños, clímax) ──
    if(typeof drawNarrativeEffects === 'function') drawNarrativeEffects(skyCx, W, H);

  } // fin drawSky

  // ── Dibujar árbol ────────────────────────────────────────
  function drawTree(cx,sx,gy,w,h,a){
    cx.globalAlpha=a;
    cx.fillStyle='rgba(18,28,48,.85)';
    cx.fillRect(sx-w*.06,gy-h*.28,w*.12,h*.28);
    for(let i=0;i<3;i++){
      const ty=gy-h*(.28+i*.24), tw=w*(1-i*.26);
      cx.beginPath(); cx.moveTo(sx,ty-h*.24);
      cx.lineTo(sx-tw/2,ty); cx.lineTo(sx+tw/2,ty);
      cx.closePath();
      cx.fillStyle=`rgba(${8+i*5},${18+i*7},${38+i*9},.88)`;
      cx.fill();
    }
    cx.globalAlpha=1;
  }

  // ── Dibujar plataforma ───────────────────────────────────
  function drawPlatform(cx,p){
    if(p.isGround)return;
    const sx=p.wx-cam.x, sy=platScreenY(p);
    const g=cx.createLinearGradient(sx,sy,sx,sy+p.wh);
    if(p.isObs){g.addColorStop(0,'rgba(120,80,200,.85)');g.addColorStop(1,'rgba(80,40,160,.6)');}
    else{g.addColorStop(0,'rgba(80,120,200,.7)');g.addColorStop(1,'rgba(40,80,160,.45)');}
    cx.fillStyle=g; cx.fillRect(sx,sy,p.ww,p.wh);
    cx.strokeStyle=p.isObs?'rgba(180,140,255,.65)':'rgba(120,175,255,.5)';
    cx.lineWidth=1.5; cx.strokeRect(sx,sy,p.ww,p.wh);
    const pg=cx.createLinearGradient(sx,sy,sx,sy+18);
    pg.addColorStop(0,p.isObs?'rgba(160,100,255,.22)':'rgba(80,140,255,.18)');
    pg.addColorStop(1,'transparent');
    cx.fillStyle=pg; cx.fillRect(sx-4,sy,p.ww+8,18);
  }

  // ── Dibujar interactable ─────────────────────────────────
  function drawItem(cx,o,sx,sy,t){
    const pulse=.68+.32*Math.sin(t*2+o.wx*.01);
    const al=o.f?.25:pulse;
    if(o.t==='star'||o.t==='sstar'){
      const r1=o.s?11:8,r2=o.s?4.5:3,pts=o.s?6:5;
      const col=o.s?'rgba(255,218,90,':'rgba(175,218,255,';
      cx.save(); cx.translate(sx,sy); cx.rotate(t*.28);
      const g=cx.createRadialGradient(0,0,0,0,0,r1*4.5);
      g.addColorStop(0,col+(al*.55)+')'); g.addColorStop(1,col+'0)');
      cx.beginPath(); cx.arc(0,0,r1*4.5,0,Math.PI*2); cx.fillStyle=g; cx.fill();
      cx.beginPath();
      for(let i=0;i<pts*2;i++){
        const ang=(i*Math.PI/pts)-Math.PI/2, r=i%2===0?r1:r2;
        i===0?cx.moveTo(Math.cos(ang)*r,Math.sin(ang)*r):cx.lineTo(Math.cos(ang)*r,Math.sin(ang)*r);
      }
      cx.closePath();
      cx.fillStyle=o.s?`rgba(255,218,90,${al})`:`rgba(198,228,255,${al})`; cx.fill(); cx.restore();
    } else if(o.t==='candle'){
      cx.save(); cx.translate(sx,sy);
      const fg=cx.createRadialGradient(0,-13,0,0,-13,22);
      fg.addColorStop(0,`rgba(255,198,90,${al*.85})`); fg.addColorStop(1,'rgba(255,145,45,0)');
      cx.beginPath(); cx.arc(0,-13,22,0,Math.PI*2); cx.fillStyle=fg; cx.fill();
      cx.fillStyle=`rgba(238,228,208,${al})`; cx.fillRect(-4,-8,8,18);
      cx.beginPath(); cx.moveTo(0,-8);
      cx.bezierCurveTo(4,-14,4,-21,0,-23); cx.bezierCurveTo(-4,-21,-4,-14,0,-8);
      cx.fillStyle=`rgba(255,198,75,${al})`; cx.fill(); cx.restore();
    } else if(o.t==='mem'){
      cx.save(); cx.translate(sx,sy);
      const mg=cx.createRadialGradient(0,0,0,0,0,23);
      mg.addColorStop(0,`rgba(218,175,255,${al*.62})`); mg.addColorStop(1,'rgba(175,115,255,0)');
      cx.beginPath(); cx.arc(0,0,23,0,Math.PI*2); cx.fillStyle=mg; cx.fill();
      cx.beginPath(); cx.moveTo(0,7);
      cx.bezierCurveTo(-10,-4,-14,-13,-6,-15); cx.bezierCurveTo(-2,-17,0,-13,0,-11);
      cx.bezierCurveTo(0,-13,2,-17,6,-15); cx.bezierCurveTo(14,-13,10,-4,0,7);
      cx.fillStyle=`rgba(218,155,255,${al})`; cx.fill(); cx.restore();
    } else if(o.t==='const'){
      cx.save(); cx.translate(sx,sy);
      const cpts=[{x:-15,y:-10},{x:-5,y:-21},{x:5,y:-8},{x:15,y:-19},{x:8,y:2},{x:-8,y:5}];
      cx.strokeStyle=`rgba(175,218,255,${al*.48})`; cx.lineWidth=1;
      cx.beginPath(); cpts.forEach((p,i)=>i===0?cx.moveTo(p.x,p.y):cx.lineTo(p.x,p.y)); cx.stroke();
      cpts.forEach(p=>{
        const dg=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,6);
        dg.addColorStop(0,`rgba(198,228,255,${al})`); dg.addColorStop(1,'rgba(198,228,255,0)');
        cx.beginPath(); cx.arc(p.x,p.y,6,0,Math.PI*2); cx.fillStyle=dg; cx.fill();
        cx.beginPath(); cx.arc(p.x,p.y,2,0,Math.PI*2);
        cx.fillStyle=`rgba(255,255,255,${al})`; cx.fill();
      });
      cx.restore();
    } else if(o.t==='light'||o.t==='slight'){
      cx.save(); cx.translate(sx,sy);
      const lc=o.s?'rgba(255,218,90,':'rgba(145,215,255,';
      for(let i=3;i>0;i--){
        const lg=cx.createRadialGradient(0,0,0,0,0,i*13);
        lg.addColorStop(0,lc+(al*.38/i)+')'); lg.addColorStop(1,lc+'0)');
        cx.beginPath(); cx.arc(0,0,i*13,0,Math.PI*2); cx.fillStyle=lg; cx.fill();
      }
      cx.beginPath(); cx.arc(0,0,4,0,Math.PI*2); cx.fillStyle=lc+al+')'; cx.fill(); cx.restore();
    }
    // Indicador de proximidad
    if(!o.f){
      const pcx=player.x+PW/2-cam.x, pcy=player.y+PH/2;
      const dist=Math.hypot(pcx-sx,pcy-sy);
      if(dist<90){
        cx.save(); cx.translate(sx,sy-35); cx.globalAlpha=(1-dist/90)*.9;
        cx.fillStyle='#fff'; cx.font='13px Georgia';
        cx.textAlign='center'; cx.fillText('✦',0,0); cx.restore();
      }
    }
  }

  // ── PERSONAJE REDISEÑADO ─────────────────────────────────
  // ── Sprite: Ms. Red Jacket ───────────────────────────────
  // Sprite sheet: 1008 × 1065 px
  // Layout: header ~100px top, palette ~250px right
  // Fila 0: idle  4 frames  → frameW ≈ 189px
  // Fila 1: run   8 frames  → frameW ≈  95px
  // Fila 2: walk  7 frames  → frameW ≈ 108px
  // Fila 3: jump(3) + point(3) → frameW ≈ 126px
  class MsRedJacket {
    constructor() {
      this.dw = 72;
      this.dh = 96;
      this.currentAnim = 'idle';
      this.frameX = 0;
      this.frameTimer = 0;
      this.ready = false;
      this.sprite = null;
      this.offscreen = document.createElement('canvas');

      this.anims = {
        //          sx    sy    fw    fh   frames  speed
        'idle':  [   0,  100, 189,  220,    4,   0.07 ],
        'run':   [   0,  346,  95,  220,    8,   0.20 ],
        'walk':  [   0,  590, 108,  220,    7,   0.15 ],
        'jump':  [   0,  830, 126,  220,    3,   0.10 ],
        'point': [ 378,  830, 126,  220,    3,   0.07 ],
      };

      const img = new Image();
      img.src = 'ms_red_jacket.png';
      img.onload = () => {
        this.offscreen.width  = img.naturalWidth;
        this.offscreen.height = img.naturalHeight;
        const oc = this.offscreen.getContext('2d');
        oc.drawImage(img, 0, 0);
        // Eliminar el fondo del spritesheet usando el color exacto del pixel (0,0)
        // con tolerancia baja para no afectar al personaje
        const id = oc.getImageData(0, 0, img.naturalWidth, img.naturalHeight);
        const d  = id.data;
        const bgR = d[0], bgG = d[1], bgB = d[2];
        for(let i = 0; i < d.length; i += 4){
          const r = d[i], g = d[i+1], b = d[i+2], a = d[i+3];
          if(a === 0) continue; // ya transparente
          const dr = Math.abs(r - bgR);
          const dg = Math.abs(g - bgG);
          const db = Math.abs(b - bgB);
          // Solo eliminar si es muy similar al fondo Y no es un color de personaje
          // (evitar eliminar piel ~(240,180,140), ropa roja ~(200,50,50), etc.)
          const isSkinLike = r > 180 && g > 120 && b > 80 && r > g && r > b;
          const isRedLike  = r > 150 && g < 80  && b < 80;
          if(!isSkinLike && !isRedLike && dr < 18 && dg < 18 && db < 18){
            d[i+3] = 0;
          }
        }
        oc.putImageData(id, 0, 0);
        this.sprite = this.offscreen;
        this.ready = true;
      };
    }

    updateAnimation(state) {
      const anim = this.anims[state] || this.anims['idle'];
      // Resetear timer si cambia la animación
      if(this.currentAnim !== state){
        this.currentAnim = state;
        this.frameTimer = 0;
        this.frameX = 0;
      }
      this.frameTimer += anim[5]; // speed
      this.frameX = Math.floor(this.frameTimer) % anim[4]; // numFrames
    }

    draw(ctx, x, y, dir) {
      if (!this.ready) return;
      const anim = this.anims[this.currentAnim];
      const [sx, sy, fw, fh] = anim;
      ctx.save();
      ctx.translate(x, y);
      if (dir === -1) ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        this.sprite,
        sx + this.frameX * fw, sy,
        fw, fh,
        -this.dw / 2, -this.dh,
        this.dw, this.dh
      );
      ctx.restore();
    }
  }

  const playerSprite = new MsRedJacket();

  function drawPlayer(cx,sx,sy){
    const st=player.state;
    // Mapear estado del juego al estado del sprite
    const spriteState = st === 'walk' && Math.abs(player.vx) > 2.5 ? 'run' : st;
    playerSprite.updateAnimation(spriteState);
    playerSprite.draw(cx, sx + PW/2, sy + PH, player.facing);

    // Aura espiritual sutil (se mantiene sobre el sprite)
    const t=player.gp;
    cx.save();
    cx.translate(sx + PW/2, sy + PH/2);
    const auraA=0.07+0.04*Math.sin(t*0.9);
    for(let i=2;i>0;i--){
      const ag=cx.createRadialGradient(0,0,0,0,0,i*18);
      ag.addColorStop(0,`rgba(255,180,180,${auraA/i})`);
      ag.addColorStop(1,'rgba(200,100,100,0)');
      cx.beginPath(); cx.arc(0,0,i*18,0,Math.PI*2); cx.fillStyle=ag; cx.fill();
    }
    cx.restore();

    // Sombra en el suelo
    cx.save();
    cx.globalAlpha=0.18;
    cx.fillStyle='rgba(20,10,10,1)';
    cx.beginPath(); cx.ellipse(sx+PW/2, sy+PH+2, 18, 4, 0, 0, Math.PI*2);
    cx.fill();
    cx.restore();

    // Fallback canvas si la imagen no cargó aún
    if (!playerSprite.ready) {
      cx.save();
      cx.translate(sx + PW/2, sy + PH);
      cx.fillStyle='rgba(200,60,60,0.9)';
      cx.beginPath(); cx.roundRect(-PW/2,-PH,PW,PH,4); cx.fill();
      cx.restore();
    }
  }


  // ── Loop principal ───────────────────────────────────────
  let gT=0;
  let gameRunning=true;
  function loop(){
    if(!gameRunning) return;
    gT+=.016;
    updatePlayer();
    // Actualizar sistema narrativo
    if(typeof updateNarrative === 'function'){
      updateNarrative(player.x, WORLD_W, showMsg);
    }
    const gy=groundY();

    // Cielo
    drawSky();

    // Aplicar sacudida de cámara al canvas de juego
    gmCx.clearRect(0,0,W,H);
    gmCx.save();
    gmCx.translate(camShake.x, camShake.y);

    // Canvas de juego
    gmCx.clearRect(-10,-10,W+20,H+20);

    // Árboles — capa 0 (fondo lejano, parallax lento)
    trees.filter(t=>t.layer===0).forEach(tr=>{
      const sx=tr.wx-cam.x*.35; if(sx<-120||sx>W+120)return;
      drawTree(gmCx,sx,gy,tr.w*.7,tr.h*.7,tr.a*.6);
    });
    // Árboles — capa 1 (medio)
    trees.filter(t=>t.layer===1).forEach(tr=>{
      const sx=tr.wx-cam.x*.6; if(sx<-120||sx>W+120)return;
      drawTree(gmCx,sx,gy,tr.w*.85,tr.h*.85,tr.a*.8);
    });

    // Lluvia
    rain.forEach(d=>{
      const rx=d.wx-cam.x;
      if(rx>-30&&rx<W+30){
        gmCx.beginPath(); gmCx.moveTo(rx,d.y); gmCx.lineTo(rx-d.len*.13,d.y+d.len);
        gmCx.strokeStyle=`rgba(165,205,255,${d.a})`; gmCx.lineWidth=d.w; gmCx.stroke();
      }
      d.y+=d.sp; if(d.y>H+d.len){d.y=-d.len;d.wx=rand(0,WORLD_W);}
    });

    // Plataformas
    platforms.forEach(p=>drawPlatform(gmCx,p));

    // Niebla del suelo
    for(let i=0;i<5;i++){
      const fx=(i*W*.28-cam.x*(.3+i*.05))%(W+300)-150;
      const fy=gy-8+Math.sin(gT*.4+i*1.2)*6;
      const fg=gmCx.createRadialGradient(fx,fy,0,fx,fy,W*.22);
      fg.addColorStop(0,'rgba(80,120,200,.1)'); fg.addColorStop(1,'transparent');
      gmCx.beginPath(); gmCx.ellipse(fx,fy,W*.22,38,0,0,Math.PI*2);
      gmCx.fillStyle=fg; gmCx.fill();
    }

    // Suelo
    const sg=gmCx.createLinearGradient(0,gy,0,gy+22);
    sg.addColorStop(0,'rgba(30,55,110,.85)'); sg.addColorStop(1,'rgba(10,20,50,.95)');
    gmCx.fillStyle=sg; gmCx.fillRect(0,gy,W,22);
    gmCx.strokeStyle='rgba(80,130,220,.35)'; gmCx.lineWidth=1;
    gmCx.beginPath(); gmCx.moveTo(0,gy); gmCx.lineTo(W,gy); gmCx.stroke();

    // Árboles — capa 2 (primer plano)
    trees.filter(t=>t.layer===2).forEach(tr=>{
      const sx=tr.wx-cam.x; if(sx<-120||sx>W+120)return;
      drawTree(gmCx,sx,gy,tr.w,tr.h,tr.a);
    });

    // Luciérnagas
    flies.forEach(f=>{
      f.wx+=f.vx; f.y+=f.vy; f.ph+=.04;
      f.vx+=rand(-.02,.02); f.vy+=rand(-.02,.02);
      f.vx=clamp(f.vx,-.4,.4); f.vy=clamp(f.vy,-.3,.3);
      if(f.wx<0)f.wx=WORLD_W; if(f.wx>WORLD_W)f.wx=0;
      if(f.y<H*.1)f.vy+=.05; if(f.y>gy-10)f.vy-=.05;
      const fx=f.wx-cam.x; if(fx<-20||fx>W+20)return;
      const fa=f.a*(.5+.5*Math.sin(f.ph));
      const fg=gmCx.createRadialGradient(fx,f.y,0,fx,f.y,f.r*5);
      fg.addColorStop(0,f.c+fa+')'); fg.addColorStop(1,f.c+'0)');
      gmCx.beginPath(); gmCx.arc(fx,f.y,f.r*5,0,Math.PI*2); gmCx.fillStyle=fg; gmCx.fill();
      gmCx.beginPath(); gmCx.arc(fx,f.y,f.r,0,Math.PI*2); gmCx.fillStyle=f.c+fa+')'; gmCx.fill();
    });

    // Pétalos
    petals.forEach(p=>{
      p.wx+=p.vx; p.y+=p.vy; p.rot+=p.rs;
      if(p.y<-10)p.y=H+10; if(p.wx<-10)p.wx=WORLD_W+10; if(p.wx>WORLD_W+10)p.wx=-10;
      const px=p.wx-cam.x; if(px<-20||px>W+20)return;
      gmCx.save(); gmCx.translate(px,p.y); gmCx.rotate(p.rot); gmCx.globalAlpha=p.a;
      gmCx.beginPath(); gmCx.ellipse(0,0,p.sz,p.sz*.5,0,0,Math.PI*2);
      gmCx.fillStyle=p.c+p.a+')'; gmCx.fill(); gmCx.restore();
    });

    // Interactables
    items.forEach(o=>{
      const sx=o.wx-cam.x; if(sx<-80||sx>W+80)return;
      drawItem(gmCx,o,sx,groundY()+o.wy,gT);
    });

    // Jugador — posición en pantalla
    const psx=player.x-cam.x;
    drawPlayer(gmCx,psx,player.y);

    // Polvo de salto (coordenadas de pantalla fijas)
    for(let i=dust.length-1;i>=0;i--){
      const d=dust[i]; d.x+=d.vx; d.y+=d.vy; d.vy+=.08; d.life-=.04;
      if(d.life<=0){dust.splice(i,1);continue;}
      gmCx.beginPath(); gmCx.arc(d.x,d.y,d.r*d.life,0,Math.PI*2);
      gmCx.fillStyle=`rgba(120,160,255,${d.life*.5})`; gmCx.fill();
    }

    // Anillos de salto
    for(let i=jumpRings.length-1;i>=0;i--){
      const jr=jumpRings[i];
      jr.r+=3.5; jr.life-=0.055;
      if(jr.life<=0){jumpRings.splice(i,1);continue;}
      gmCx.beginPath();
      gmCx.arc(jr.x,jr.y,jr.r,0,Math.PI*2);
      gmCx.strokeStyle=`rgba(160,200,255,${jr.life*0.6})`;
      gmCx.lineWidth=2*jr.life;
      gmCx.stroke();
    }

    // Explosiones (coordenadas de pantalla fijas)
    for(let i=bursts.length-1;i>=0;i--){
      const b=bursts[i]; b.x+=b.vx; b.y+=b.vy; b.vy+=.12; b.life-=.022;
      if(b.life<=0){bursts.splice(i,1);continue;}
      const bg2=gmCx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r*2);
      bg2.addColorStop(0,b.c+(b.life*.9)+')'); bg2.addColorStop(1,b.c+'0)');
      gmCx.beginPath(); gmCx.arc(b.x,b.y,b.r*2,0,Math.PI*2); gmCx.fillStyle=bg2; gmCx.fill();
    }

    // Cerrar transform de shake
    gmCx.restore();

    // Viñeta (fuera del shake para que no tiemble)
    const vg=gmCx.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.85);
    vg.addColorStop(0,'transparent'); vg.addColorStop(1,'rgba(0,0,10,.55)');
    gmCx.fillStyle=vg; gmCx.fillRect(0,0,W,H);

    requestAnimationFrame(loop);
  }

  // ── ESCENA FINAL — fiel a la imagen de referencia ────────
  // Cielo nocturno profundo, cometa multicolor enorme tipo Kimi no Na wa,
  // nubes volumétricas, constelaciones, luna grande, bosque silueta,
  // personaje chibi azul luminoso mirando al cielo, caja de diálogo
  function triggerEnding(){
    gameRunning = false;
    _introCometActive = false; // detener cometa de la intro
    mysticComet.active = false;
    mysticTrail.length = 0;
    // Limpiar canvases del mundo para que no se vean detrás de la escena final
    skyCx.clearRect(0,0,W,H);
    gmCx.clearRect(0,0,W,H);

    // Overlay de fade
    const ov = document.createElement('div');
    ov.style.cssText = `position:fixed;inset:0;z-index:300;background:#000;opacity:0;
      transition:opacity 2s ease;pointer-events:all;`;
    document.body.appendChild(ov);
    requestAnimationFrame(()=>{ ov.style.opacity='1'; });

    setTimeout(()=>{
      // Ocultar UI del juego
      document.getElementById('gameWorld').style.display='none';
      document.getElementById('touchControls').style.display='none';
      document.getElementById('touchJump').style.display='none';

      // Canvas de la escena final
      const ec = document.createElement('canvas');
      ec.style.cssText='position:fixed;inset:0;z-index:301;';
      document.body.appendChild(ec);
      const ex2 = ec.getContext('2d');
      let EW=ec.width=innerWidth, EH=ec.height=innerHeight;
      addEventListener('resize',()=>{ EW=ec.width=innerWidth; EH=ec.height=innerHeight; });

      // Fade out del overlay negro
      ov.style.transition='opacity 2.5s ease';
      ov.style.opacity='0';
      setTimeout(()=>ov.remove(),2600);

      // ── Estado de la escena final ──
      let eT=0;
      let phase=0; // 0=intro cielo, 1=cometa aparece, 2=texto, 3=completo
      let phaseT=0;
      const textLines=[
        {t:'✦ Mira el cielo ✦',          delay:3.5,  size:1.4, gold:true},
        {t:'Nuestros caminos están escritos', delay:5.5, size:1.0, gold:false},
        {t:'entre las estrellas.',          delay:6.8,  size:1.0, gold:false},
        {t:'✦ regalo ✦',                   delay:9.0,  size:0.85,gold:true}
      ];

      // Estrellas de fondo
      const eStars=[];
      for(let i=0;i<320;i++) eStars.push({
        x:rand(0,1),y:rand(0,0.85),r:rand(0.3,2.0),
        a:rand(0.3,1),tw:rand(0.004,0.02),ph:rand(0,Math.PI*2),
        c:['#fff','#cce8ff','#ffd6b0','#e8d0ff'][rInt(0,3)]
      });

      // Constelaciones de la escena final
      const eConst=[
        {pts:[{x:0.08,y:0.12},{x:0.13,y:0.07},{x:0.18,y:0.13},{x:0.15,y:0.19},{x:0.10,y:0.18}]},
        {pts:[{x:0.72,y:0.08},{x:0.77,y:0.05},{x:0.82,y:0.10},{x:0.79,y:0.16},{x:0.74,y:0.14},{x:0.76,y:0.20}]},
        {pts:[{x:0.20,y:0.30},{x:0.25,y:0.25},{x:0.30,y:0.28},{x:0.27,y:0.34}]},
        {pts:[{x:0.60,y:0.22},{x:0.65,y:0.18},{x:0.70,y:0.22},{x:0.68,y:0.28},{x:0.62,y:0.27}]}
      ];

      // Trail del cometa final
      const eTrail=[];
      const ETMAX=220;
      let cometActive=false, cometT0=0, cometDur=4500;
      let csx,csy,cex,cey,ccx1,ccy1,ccx2,ccy2;

      function launchFinalComet(){
        // Entra desde arriba-izquierda, cae en arco grande hacia abajo-centro
        // Exactamente como en la imagen de referencia
        csx = rand(-EW*0.05, EW*0.20);
        csy = rand(-EH*0.08, EH*0.05);
        cex = rand(EW*0.30, EW*0.55);
        cey = rand(EH*0.45, EH*0.65);
        // Curva pronunciada hacia abajo (arco dramático)
        ccx1 = csx + (cex-csx)*0.20 + rand(-40,40);
        ccy1 = csy + rand(120, 200);
        ccx2 = csx + (cex-csx)*0.65 + rand(-40,40);
        ccy2 = cey - rand(80, 150);
        cometDur = rand(4000, 6000);
        cometT0=performance.now(); cometActive=true; eTrail.length=0;
      }

      function bezierPt(t,p0,p1,p2,p3){
        const u=1-t;
        return u*u*u*p0+3*u*u*t*p1+3*u*t*t*p2+t*t*t*p3;
      }

      // Silueta del bosque — árboles de pino oscuros como en la imagen
      function drawForest(ctx,w,h){
        // Gradiente del suelo
        const sg=ctx.createLinearGradient(0,h*0.88,0,h);
        sg.addColorStop(0,'#030810'); sg.addColorStop(1,'#010508');
        ctx.fillStyle=sg; ctx.fillRect(0,h*0.88,w,h*0.12);

        const trees=[
          // Izquierda — árboles grandes y densos
          {x:0.00,h:0.42,w:0.055,d:1.0},{x:0.04,h:0.50,w:0.06,d:1.0},
          {x:0.08,h:0.38,w:0.05,d:0.9},{x:0.12,h:0.46,w:0.06,d:1.0},
          {x:0.16,h:0.35,w:0.05,d:0.85},{x:0.20,h:0.42,w:0.055,d:0.9},
          {x:0.24,h:0.30,w:0.045,d:0.8},{x:0.28,h:0.36,w:0.05,d:0.85},
          // Derecha
          {x:0.68,h:0.32,w:0.05,d:0.8},{x:0.72,h:0.40,w:0.055,d:0.9},
          {x:0.76,h:0.35,w:0.05,d:0.85},{x:0.80,h:0.48,w:0.06,d:1.0},
          {x:0.84,h:0.38,w:0.055,d:0.9},{x:0.88,h:0.52,w:0.065,d:1.0},
          {x:0.92,h:0.42,w:0.06,d:0.95},{x:0.96,h:0.36,w:0.05,d:0.9},
          {x:1.00,h:0.44,w:0.055,d:1.0}
        ];

        trees.forEach(tr=>{
          const tx=tr.x*w, th=tr.h*h, tw=tr.w*w, base=h*0.92;
          // Color muy oscuro azulado
          const darkness=Math.floor(3+tr.d*4);
          ctx.fillStyle=`rgb(${darkness},${darkness+2},${darkness+8})`;
          // Tronco
          ctx.fillRect(tx-tw*0.05,base-th*0.18,tw*0.10,th*0.18);
          // 4 capas de triángulos para pino realista
          for(let i=0;i<4;i++){
            const ty=base-th*(0.18+i*0.22), tw2=tw*(1.1-i*0.22);
            const shade=Math.floor(darkness+i*2);
            ctx.fillStyle=`rgb(${shade},${shade+2},${shade+10})`;
            ctx.beginPath();
            ctx.moveTo(tx,ty-th*0.22);
            ctx.lineTo(tx-tw2/2,ty); ctx.lineTo(tx+tw2/2,ty);
            ctx.closePath(); ctx.fill();
          }
        });
      }

      // Nubes volumétricas — como en la imagen, iluminadas por el cometa
      function drawClouds(ctx,w,h,t2,cometHeadX,cometHeadY){
        const clouds=[
          {x:0.30,y:0.28,rx:0.18,ry:0.07,a:0.55},
          {x:0.50,y:0.22,rx:0.22,ry:0.08,a:0.50},
          {x:0.65,y:0.30,rx:0.16,ry:0.06,a:0.45},
          {x:0.15,y:0.18,rx:0.14,ry:0.05,a:0.40},
          {x:0.82,y:0.20,rx:0.15,ry:0.06,a:0.42},
          {x:0.42,y:0.35,rx:0.20,ry:0.07,a:0.38},
        ];
        clouds.forEach(cl=>{
          const cx2=cl.x*w, cy2=cl.y*h;
          // Distancia al cometa para iluminación
          const dist=Math.hypot(cx2-cometHeadX,cy2-cometHeadY);
          const glow=Math.max(0,1-dist/(w*0.4))*0.35;
          // Nube base
          const cg=ctx.createRadialGradient(cx2,cy2,0,cx2,cy2,cl.rx*w);
          cg.addColorStop(0,`rgba(180,200,240,${cl.a+glow})`);
          cg.addColorStop(0.4,`rgba(140,165,210,${cl.a*0.6+glow*0.5})`);
          cg.addColorStop(1,'rgba(100,130,180,0)');
          ctx.save();
          ctx.translate(cx2,cy2);
          ctx.scale(1,cl.ry/cl.rx*0.5);
          ctx.beginPath(); ctx.arc(0,0,cl.rx*w,0,Math.PI*2);
          ctx.fillStyle=cg; ctx.fill();
          // Tinte del cometa en las nubes
          if(glow>0.05){
            const tg=ctx.createRadialGradient(0,0,0,0,0,cl.rx*w*0.8);
            tg.addColorStop(0,`rgba(180,100,255,${glow*0.4})`);
            tg.addColorStop(0.5,`rgba(80,180,255,${glow*0.2})`);
            tg.addColorStop(1,'rgba(80,180,255,0)');
            ctx.beginPath(); ctx.arc(0,0,cl.rx*w*0.8,0,Math.PI*2);
            ctx.fillStyle=tg; ctx.fill();
          }
          ctx.restore();
        });
      }

      // Personaje — sprite Ms. Red Jacket, animación 'point'
      function drawCharSilhouette(ctx,x,y,t2){
        const bob = Math.sin(t2*1.1)*2.5;
        const spr = playerSprite;
        if(!spr.ready) return;

        const anim = spr.anims['point'];
        const frameIdx = Math.floor(t2 * 3) % anim[4]; // ciclo lento entre los 3 frames
        const [sx2, sy2, fw, fh] = anim;

        // Aura sutil
        ctx.save();
        ctx.translate(x, y + bob);
        const aura = ctx.createRadialGradient(0,-spr.dh*0.5,0,0,-spr.dh*0.5,50);
        aura.addColorStop(0,'rgba(255,180,180,0.15)');
        aura.addColorStop(1,'rgba(200,100,100,0)');
        ctx.beginPath(); ctx.arc(0,-spr.dh*0.5,50,0,Math.PI*2);
        ctx.fillStyle=aura; ctx.fill();
        ctx.restore();

        // Sprite
        ctx.save();
        ctx.translate(x, y + bob);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(spr.sprite, sx2 + frameIdx * fw, sy2, fw, fh,
          -spr.dw / 2, -spr.dh, spr.dw, spr.dh);
        ctx.restore();
      }

      // Caja de diálogo — fiel a la imagen de referencia
      function drawDialogBox(ctx,w,h,t2){
        const bw=Math.min(580,w*0.62), bh=105;
        const bx=(w-bw)/2, by=h*0.73;
        const alpha=Math.min(1,(t2-8)*0.4);
        if(alpha<=0) return;
        ctx.save(); ctx.globalAlpha=alpha;

        // Sombra exterior
        ctx.shadowColor='rgba(0,0,20,0.8)';
        ctx.shadowBlur=30; ctx.shadowOffsetY=8;

        // Fondo oscuro semitransparente
        ctx.fillStyle='rgba(8,12,35,0.88)';
        ctx.beginPath(); ctx.roundRect(bx,by,bw,bh,6); ctx.fill();
        ctx.shadowBlur=0; ctx.shadowOffsetY=0;

        // Borde dorado/ámbar (como en la imagen)
        ctx.strokeStyle='rgba(200,170,80,0.55)';
        ctx.lineWidth=1.2;
        ctx.beginPath(); ctx.roundRect(bx,by,bw,bh,6); ctx.stroke();

        // Línea superior brillante
        const lg=ctx.createLinearGradient(bx,by,bx+bw,by);
        lg.addColorStop(0,'transparent');
        lg.addColorStop(0.3,'rgba(220,190,100,0.6)');
        lg.addColorStop(0.7,'rgba(220,190,100,0.6)');
        lg.addColorStop(1,'transparent');
        ctx.strokeStyle=lg; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(bx+15,by+0.5); ctx.lineTo(bx+bw-15,by+0.5); ctx.stroke();

        // Línea inferior
        const lg2=ctx.createLinearGradient(bx,by+bh,bx+bw,by+bh);
        lg2.addColorStop(0,'transparent');
        lg2.addColorStop(0.3,'rgba(200,170,80,0.3)');
        lg2.addColorStop(0.7,'rgba(200,170,80,0.3)');
        lg2.addColorStop(1,'transparent');
        ctx.strokeStyle=lg2; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(bx+15,by+bh-0.5); ctx.lineTo(bx+bw-15,by+bh-0.5); ctx.stroke();

        ctx.textAlign='center';

        // Título — "✦ Mira el cielo ✦"
        ctx.font=`italic bold ${Math.round(w*0.021)}px 'IM Fell English',Georgia,serif`;
        ctx.shadowColor='rgba(255,200,80,0.7)'; ctx.shadowBlur=15;
        ctx.fillStyle='rgba(255,225,140,0.98)';
        ctx.fillText('✦ Mira el cielo ✦', w/2, by+30);
        ctx.shadowBlur=0;

        // Separador
        const sep=ctx.createLinearGradient(bx+bw*0.2,0,bx+bw*0.8,0);
        sep.addColorStop(0,'transparent');
        sep.addColorStop(0.5,'rgba(200,180,100,0.4)');
        sep.addColorStop(1,'transparent');
        ctx.strokeStyle=sep; ctx.lineWidth=0.8;
        ctx.beginPath(); ctx.moveTo(bx+bw*0.2,by+38); ctx.lineTo(bx+bw*0.8,by+38); ctx.stroke();

        // Subtítulo
        ctx.font=`italic ${Math.round(w*0.016)}px 'IM Fell English',Georgia,serif`;
        ctx.fillStyle='rgba(220,235,255,0.90)';
        ctx.fillText('Nuestros caminos están escritos entre las estrellas.', w/2, by+60);

        // Pie — "✦ regalo ✦"
        ctx.font=`${Math.round(w*0.012)}px 'IM Fell English',Georgia,serif`;
        ctx.fillStyle='rgba(180,210,255,0.50)';
        ctx.fillText('✦  regalo  ✦', w/2, by+84);

        ctx.restore();
      }

      // ── Loop de la escena final ──
      let headX=EW*0.5, headY=EH*0.5; // posición cabeza cometa para iluminar nubes

      (function eLoop(now){
        eT+=0.016;
        ex2.clearRect(0,0,EW,EH);

        // Fondo — gradiente nocturno profundo como en la imagen
        const bg=ex2.createLinearGradient(0,0,0,EH);
        bg.addColorStop(0,  '#000308');
        bg.addColorStop(0.2,'#010818');
        bg.addColorStop(0.5,'#020d28');
        bg.addColorStop(0.8,'#041535');
        bg.addColorStop(1,  '#030c1e');
        ex2.fillStyle=bg; ex2.fillRect(0,0,EW,EH);

        // Nebulosa de fondo (como en la imagen — mancha violeta/turquesa)
        const neb=ex2.createRadialGradient(EW*0.55,EH*0.25,0,EW*0.55,EH*0.25,EW*0.45);
        neb.addColorStop(0,'rgba(80,40,120,0.18)');
        neb.addColorStop(0.4,'rgba(40,80,140,0.10)');
        neb.addColorStop(1,'rgba(20,40,80,0)');
        ex2.beginPath(); ex2.ellipse(EW*0.55,EH*0.25,EW*0.45,EH*0.3,0,0,Math.PI*2);
        ex2.fillStyle=neb; ex2.fill();

        // Estrellas
        eStars.forEach(s=>{
          const sa=s.a*(0.55+0.45*Math.sin(eT*s.tw*60+s.ph));
          const sx2=s.x*EW, sy2=s.y*EH;
          if(s.r>1.3){
            const sg=ex2.createRadialGradient(sx2,sy2,0,sx2,sy2,s.r*6);
            sg.addColorStop(0,s.c); sg.addColorStop(1,'transparent');
            ex2.beginPath(); ex2.arc(sx2,sy2,s.r*6,0,Math.PI*2);
            ex2.fillStyle=sg; ex2.globalAlpha=sa*0.25; ex2.fill();
          }
          ex2.beginPath(); ex2.arc(sx2,sy2,s.r,0,Math.PI*2);
          ex2.fillStyle=s.c; ex2.globalAlpha=sa; ex2.fill();
          ex2.globalAlpha=1;
        });

        // Constelaciones — como en la imagen, con líneas finas y puntos
        const cAlpha=Math.min(1,eT*0.25);
        eConst.forEach((con,ci)=>{
          const pulse=(0.35+0.25*Math.sin(eT*0.7+ci*1.5))*cAlpha;
          const pts=con.pts.map(p=>({sx:p.x*EW,sy:p.y*EH}));
          ex2.save();
          ex2.strokeStyle=`rgba(160,210,255,${pulse*0.5})`;
          ex2.lineWidth=0.7; ex2.setLineDash([2,4]);
          ex2.beginPath();
          pts.forEach((p,i)=>i===0?ex2.moveTo(p.sx,p.sy):ex2.lineTo(p.sx,p.sy));
          ex2.stroke(); ex2.setLineDash([]);
          pts.forEach(p=>{
            const dg=ex2.createRadialGradient(p.sx,p.sy,0,p.sx,p.sy,4);
            dg.addColorStop(0,`rgba(200,235,255,${pulse})`);
            dg.addColorStop(1,'rgba(200,235,255,0)');
            ex2.beginPath(); ex2.arc(p.sx,p.sy,4,0,Math.PI*2);
            ex2.fillStyle=dg; ex2.fill();
            ex2.beginPath(); ex2.arc(p.sx,p.sy,1.2,0,Math.PI*2);
            ex2.fillStyle=`rgba(255,255,255,${pulse*0.9})`; ex2.fill();
          });
          ex2.restore();
        });

        // Luna grande — como en la imagen, lado derecho
        const mr=Math.max(30,Math.min(EW,EH)*0.072);
        const mlx=EW*0.73, mly=EH*0.38;
        // Halo exterior
        const mhalo=ex2.createRadialGradient(mlx,mly,0,mlx,mly,mr*4);
        mhalo.addColorStop(0,'rgba(200,220,255,0.06)');
        mhalo.addColorStop(0.5,'rgba(160,190,240,0.03)');
        mhalo.addColorStop(1,'rgba(120,160,220,0)');
        ex2.beginPath(); ex2.arc(mlx,mly,mr*4,0,Math.PI*2);
        ex2.fillStyle=mhalo; ex2.fill();
        // Anillo
        const mring=ex2.createRadialGradient(mlx,mly,mr*0.85,mlx,mly,mr*1.5);
        mring.addColorStop(0,'rgba(180,210,255,0)');
        mring.addColorStop(0.5,'rgba(180,210,255,0.10)');
        mring.addColorStop(1,'rgba(180,210,255,0)');
        ex2.beginPath(); ex2.arc(mlx,mly,mr*1.5,0,Math.PI*2);
        ex2.fillStyle=mring; ex2.fill();
        // Cuerpo luna
        const mg2=ex2.createRadialGradient(mlx-mr*0.3,mly-mr*0.3,0,mlx,mly,mr);
        mg2.addColorStop(0,'rgba(245,250,255,0.98)');
        mg2.addColorStop(0.5,'rgba(215,232,255,0.93)');
        mg2.addColorStop(0.85,'rgba(180,208,245,0.87)');
        mg2.addColorStop(1,'rgba(155,188,235,0.72)');
        ex2.beginPath(); ex2.arc(mlx,mly,mr,0,Math.PI*2);
        ex2.fillStyle=mg2; ex2.fill();
        // Sombra luna
        const msh=ex2.createRadialGradient(mlx,mly,0,mlx,mly,mr);
        msh.addColorStop(0,'rgba(10,15,40,0)');
        msh.addColorStop(0.7,'rgba(10,15,40,0.04)');
        msh.addColorStop(1,'rgba(10,15,40,0.22)');
        ex2.beginPath(); ex2.arc(mlx,mly,mr,0,Math.PI*2);
        ex2.fillStyle=msh; ex2.fill();

        // Cometa — aparece a los 1.5 segundos
        if(eT>1.5 && !cometActive) launchFinalComet();
        if(cometActive){
          const elapsed2=now-cometT0;
          const cp=Math.min(elapsed2/cometDur,1);
          const ce=cp<0.5?2*cp*cp:-1+(4-2*cp)*cp;
          const cx3=bezierPt(ce,csx,ccx1,ccx2,cex);
          const cy3=bezierPt(ce,csy,ccy1,ccy2,cey);
          eTrail.push({x:cx3,y:cy3});
          if(eTrail.length>ETMAX) eTrail.shift();
          headX=cx3; headY=cy3;
          if(cp>=1){ cometActive=false; setTimeout(launchFinalComet,rand(5000,10000)); }
        }

        // Nubes volumétricas (encima del fondo, debajo del cometa)
        drawClouds(ex2,EW,EH,eT,headX,headY);

        // Cometa final — sprite animado
        if(eTrail.length >= 3){
          const head = eTrail[eTrail.length-1];
          const prev = eTrail[Math.max(0, eTrail.length-6)];
          const angle = Math.atan2(head.y - prev.y, head.x - prev.x);
          drawCometSprite(ex2, head.x, head.y, angle, 0.60, 0.95, _finalCometState);
        }

        // Silueta del bosque
        drawForest(ex2,EW,EH);

        // Personaje chibi mirando al cielo
        drawCharSilhouette(ex2, EW*0.42, EH*0.82, eT);

        // Caja de diálogo
        drawDialogBox(ex2,EW,EH,eT);

        // Viñeta
        const vg2=ex2.createRadialGradient(EW/2,EH/2,EH*0.2,EW/2,EH/2,EH*0.95);
        vg2.addColorStop(0,'transparent');
        vg2.addColorStop(0.7,'rgba(0,0,8,0.25)');
        vg2.addColorStop(1,'rgba(0,0,8,0.75)');
        ex2.fillStyle=vg2; ex2.fillRect(0,0,EW,EH);

        requestAnimationFrame(eLoop);
      })(performance.now());

    }, 2200); // fin del setTimeout del fade
  } // fin triggerEnding

  loop();

} // fin initGameWorld
