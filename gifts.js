// ============================================================
//  GIFT SELECTION — gifts.js
//  Pantalla de selección de regalos de cumpleaños
// ============================================================
'use strict';

// ── Datos de los regalos ─────────────────────────────────────
const GIFT_DATA = {
  carta: {
    icon: '✉',
    label: 'Regalo 1',
    color: '#f9e4d4',
    accentColor: '#c8845a',
    title: 'Una carta para ti',
    content: {
      type: 'letter',
      paragraphs: [
        'Feliz cumpleaños.',
        'Hoy no es cualquier día. Hoy el mundo se aguanta un poco mejor porque existes tú, y eso ya es bastante raro como para no decirlo.',
        'No voy a llenar esto de promesas bonitas que cualquiera copia y pega. Solo voy a ser claro: contigo las cosas se sienten distintas, más vivas, más reales, como si el ruido del resto del mundo bajara el volumen cuando apareces.',
        'Me gustas. Me importas. Y sí, me haces perder un poco la cabeza, pero de la buena manera.',
        'Ojalá este día te trate como te mereces, aunque sinceramente dudo que alcance a estar a tu nivel.',
        'Disfrútalo, porque hoy es tuyo… y el resto del mundo solo está de invitado.',
        '— yo'
      ]
    }
  },
  musica: {
    icon: '♪',
    label: 'Regalo 2',
    color: '#d4e4f9',
    accentColor: '#5a7ac8',
    title: 'Canciones que me recuerdan a ti',
    content: {
      type: 'music',
      songs: [
        { title: 'Unravel', artist: 'TK from Ling Tosite Sigure', reason: 'Perfecta para drama emocional nivel ruptura del universo. Intensa, rara, hermosa y un poco caótica… como enamorarse.' },
        { title: 'Gurenge', artist: 'LiSA', reason: 'Energía pura. Para decir: "no me rindo contigo, aunque el mundo se ponga pesado".' },
        { title: 'Blue Bird', artist: 'Ikimono­gakari', reason: 'Suena a libertad, nostalgia y ganas de volar con alguien.' },
        { title: 'Silhouette', artist: 'KANA-BOON', reason: 'Vibe de recuerdos, crecimiento y "te conozco de verdad".' },
        { title: 'Again', artist: 'YUI', reason: 'Más suave pero con alma. "Volvería a elegirte mil veces, sin pensarlo".' },
        { title: '??? — Una canción', artist: '(en proceso...)', reason: 'La estoy escribiendo para ti. Pronto.', mystery: true }
      ]
    }
  },
  pokeballs: {
    icon: '◉',
    label: 'Regalo 3',
    color: '#ffd4d4',
    accentColor: '#c85a5a',
    title: '¡Atrapa tu mensaje!',
    content: {
      type: 'pokeballs',
      balls: [
        { msg: 'Feliz cumpleaños. Hoy el mundo se ve mejor solo porque tú existes en él.', hasPhoto: false },
        { msg: 'No sé cómo lo haces, pero siempre terminas siendo mi pensamiento favorito del día.', hasPhoto: false },
        { msg: 'Ojalá supieras lo mucho que cambias el ambiente solo con aparecer.', hasPhoto: false },
        { msg: 'Hoy no es un día normal… es el día en que nació alguien que me desordena la mente.', hasPhoto: false },
        { msg: 'Si la vida fuera un anime, tú serías el capítulo que nadie se quiere saltar.', hasPhoto: false },
        { msg: 'No te prometo perfección, pero sí atención total cuando se trata de ti.', hasPhoto: false },
        { msg: 'Verte feliz es de las pocas cosas que me dejan en paz de verdad.', hasPhoto: false },
        { msg: 'Me gustas más de lo que debería admitir en voz alta.', hasPhoto: false },
        { msg: 'Hoy toca celebrarte como si fueras el final épico de una temporada importante.', hasPhoto: false },
        { msg: 'No sé qué hiciste, pero te volviste imposible de ignorar.', hasPhoto: false },
        { msg: 'Feliz cumpleaños… aunque la palabra "feliz" se queda corta para lo que mereces.', hasPhoto: false },
        { msg: 'Si pudiera, te regalaría un mundo donde todo salga como tú quieres.', hasPhoto: false },
        { msg: 'No eres un capítulo más, eres la historia completa.', hasPhoto: true, photo: 'foto1.jpg' },
        { msg: 'Y si el universo se queja, que se aguante… hoy es tu día y punto.', hasPhoto: true, photo: 'foto2.jpg' }
      ]
    }
  },
  tickets: {
    icon: '🎫',
    label: 'Regalo 4',
    color: '#d4f9e4',
    accentColor: '#5ac87a',
    title: '12 Tickets — Pide lo que quieras',
    content: {
      type: 'tickets',
      count: 12,
      text: 'Puedes pedirme 1 cosa'
    }
  }
};

// ── Pantalla de selección ────────────────────────────────────
function triggerGiftSelection(onDone) {
  // Overlay principal
  const overlay = document.createElement('div');
  overlay.id = 'giftOverlay';
  overlay.style.cssText = `
    position:fixed;inset:0;z-index:400;
    background:radial-gradient(ellipse at center, #0a0520 0%, #020108 100%);
    opacity:0;transition:opacity 1.2s ease;
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    font-family:'IM Fell English','Georgia',serif;overflow:hidden;
  `;
  document.body.appendChild(overlay);
  requestAnimationFrame(() => { overlay.style.opacity = '1'; });

  // Partículas de fondo
  const pCanvas = document.createElement('canvas');
  pCanvas.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  overlay.appendChild(pCanvas);
  const pCtx = pCanvas.getContext('2d');
  let pW = pCanvas.width = innerWidth, pH = pCanvas.height = innerHeight;
  const particles = Array.from({length:60}, () => ({
    x: Math.random()*pW, y: Math.random()*pH,
    vx: (Math.random()-.5)*.3, vy: -Math.random()*.4-.1,
    r: Math.random()*2+.5, a: Math.random()*.6+.2,
    c: ['rgba(255,200,150,','rgba(200,150,255,','rgba(150,200,255,'][Math.floor(Math.random()*3)]
  }));
  let pRunning = true;
  (function pLoop(){
    if(!pRunning) return;
    pCtx.clearRect(0,0,pW,pH);
    particles.forEach(p => {
      p.x+=p.vx; p.y+=p.vy;
      if(p.y<-10){p.y=pH+10;p.x=Math.random()*pW;}
      pCtx.beginPath(); pCtx.arc(p.x,p.y,p.r,0,Math.PI*2);
      pCtx.fillStyle=p.c+p.a+')'; pCtx.fill();
    });
    requestAnimationFrame(pLoop);
  })();

  // Título
  const title = document.createElement('div');
  title.style.cssText = `
    color:rgba(255,228,195,.95);font-size:clamp(1.1rem,2.5vw,1.6rem);
    letter-spacing:.3em;text-transform:uppercase;margin-bottom:.4em;
    text-shadow:0 0 30px rgba(255,180,100,.8);opacity:0;
    transition:opacity 1s ease .3s;text-align:center;
  `;
  title.textContent = '✦  Elige tu regalo  ✦';
  overlay.appendChild(title);

  const sub = document.createElement('div');
  sub.style.cssText = `
    color:rgba(200,220,255,.5);font-size:clamp(.7rem,1.2vw,.85rem);
    letter-spacing:.2em;margin-bottom:2.5em;opacity:0;
    transition:opacity 1s ease .6s;text-align:center;font-style:italic;
  `;
  sub.textContent = 'Haz clic en el que quieras abrir';
  overlay.appendChild(sub);

  setTimeout(()=>{ title.style.opacity='1'; sub.style.opacity='1'; }, 100);

  // Grid de regalos
  const grid = document.createElement('div');
  grid.style.cssText = `
    display:grid;grid-template-columns:repeat(2,1fr);gap:1.8em;
    max-width:700px;width:90%;position:relative;z-index:1;
  `;
  overlay.appendChild(grid);

  const giftKeys = ['carta','musica','pokeballs','tickets'];
  const giftCards = [];

  giftKeys.forEach((key, idx) => {
    const g = GIFT_DATA[key];
    const card = document.createElement('div');
    card.style.cssText = `
      background:rgba(10,5,25,.85);
      border:1px solid ${g.accentColor}55;
      border-radius:12px;padding:1.6em 1.2em;
      text-align:center;cursor:pointer;
      transition:transform .3s ease,box-shadow .3s ease,border-color .3s ease;
      opacity:0;transform:translateY(20px);
      backdrop-filter:blur(12px);
    `;
    setTimeout(()=>{
      card.style.transition='opacity .6s ease,transform .6s ease,box-shadow .3s ease,border-color .3s ease';
      card.style.opacity='1'; card.style.transform='translateY(0)';
    }, 400 + idx*120);

    const icon = document.createElement('div');
    icon.style.cssText = `font-size:2.8rem;margin-bottom:.5em;filter:drop-shadow(0 0 12px ${g.accentColor});`;
    icon.textContent = g.icon;

    const label = document.createElement('div');
    label.style.cssText = `color:${g.accentColor};font-size:.65rem;letter-spacing:.35em;text-transform:uppercase;margin-bottom:.3em;`;
    label.textContent = g.label;

    const name = document.createElement('div');
    name.style.cssText = `color:rgba(255,240,220,.9);font-size:clamp(.8rem,1.4vw,.95rem);font-style:italic;`;
    name.textContent = g.title;

    card.appendChild(icon); card.appendChild(label); card.appendChild(name);

    card.addEventListener('mouseenter', () => {
      card.style.transform='translateY(-4px) scale(1.03)';
      card.style.boxShadow=`0 0 30px ${g.accentColor}44`;
      card.style.borderColor=`${g.accentColor}aa`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform='translateY(0) scale(1)';
      card.style.boxShadow='none';
      card.style.borderColor=`${g.accentColor}55`;
    });
    card.addEventListener('click', () => {
      pRunning = false;
      overlay.style.opacity='0';
      setTimeout(()=>{
        overlay.remove();
        showGiftContent(key, onDone);
      }, 800);
    });

    grid.appendChild(card);
    giftCards.push(card);
  });
}

// ── Mostrar contenido del regalo elegido ─────────────────────
function showGiftContent(key, onDone) {
  const g = GIFT_DATA[key];
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position:fixed;inset:0;z-index:410;
    background:radial-gradient(ellipse at center,#0a0520 0%,#020108 100%);
    opacity:0;transition:opacity .8s ease;
    display:flex;flex-direction:column;align-items:center;justify-content:flex-start;
    font-family:'IM Fell English','Georgia',serif;overflow-y:auto;padding:2em 1em 4em;
  `;
  document.body.appendChild(overlay);
  requestAnimationFrame(()=>{ overlay.style.opacity='1'; });

  // Botón cerrar / continuar
  const closeBtn = document.createElement('button');
  closeBtn.style.cssText = `
    position:fixed;bottom:2em;left:50%;transform:translateX(-50%);
    padding:.7em 3em;border:1px solid ${g.accentColor}88;
    background:rgba(10,5,25,.9);color:rgba(255,228,195,.9);
    font-family:inherit;font-size:.75rem;letter-spacing:.4em;text-transform:uppercase;
    cursor:pointer;border-radius:3px;z-index:420;
    transition:background .3s,box-shadow .3s;
  `;
  closeBtn.textContent = '✦  Continuar  ✦';
  closeBtn.addEventListener('mouseenter',()=>{
    closeBtn.style.background=`rgba(${g.accentColor},0.15)`;
    closeBtn.style.boxShadow=`0 0 20px ${g.accentColor}44`;
  });
  closeBtn.addEventListener('mouseleave',()=>{
    closeBtn.style.background='rgba(10,5,25,.9)';
    closeBtn.style.boxShadow='none';
  });
  closeBtn.addEventListener('click',()=>{
    overlay.style.opacity='0';
    setTimeout(()=>{ overlay.remove(); closeBtn.remove(); if(onDone) onDone(); }, 800);
  });
  document.body.appendChild(closeBtn);

  if(g.content.type === 'letter') renderLetter(overlay, g);
  else if(g.content.type === 'music') renderMusic(overlay, g);
  else if(g.content.type === 'pokeballs') renderPokeballs(overlay, g);
  else if(g.content.type === 'tickets') renderTickets(overlay, g);
}

// ── CARTA ────────────────────────────────────────────────────
function renderLetter(container, g) {
  const wrap = document.createElement('div');
  wrap.style.cssText = `
    max-width:620px;width:90%;margin:2em auto;
    background:rgba(249,228,212,.06);
    border:1px solid ${g.accentColor}44;border-radius:8px;
    padding:2.5em 2.8em;position:relative;
  `;

  const titleEl = document.createElement('div');
  titleEl.style.cssText = `
    color:${g.accentColor};font-size:clamp(.7rem,1.2vw,.85rem);
    letter-spacing:.4em;text-transform:uppercase;text-align:center;
    margin-bottom:1.8em;
  `;
  titleEl.textContent = '✦  ' + g.title + '  ✦';
  wrap.appendChild(titleEl);

  g.content.paragraphs.forEach((p, i) => {
    const el = document.createElement('p');
    const isSignature = p.startsWith('—');
    el.style.cssText = `
      color:rgba(255,240,220,.92);
      font-size:clamp(.85rem,1.6vw,1rem);
      line-height:1.9;margin-bottom:1.1em;
      font-style:${isSignature?'normal':'italic'};
      text-align:${isSignature?'right':'left'};
      opacity:0;transform:translateY(8px);
      transition:opacity .7s ease ${i*0.15}s,transform .7s ease ${i*0.15}s;
    `;
    el.textContent = p;
    wrap.appendChild(el);
    setTimeout(()=>{ el.style.opacity='1'; el.style.transform='translateY(0)'; }, 200 + i*150);
  });

  container.appendChild(wrap);
}

// ── MÚSICA ───────────────────────────────────────────────────
function renderMusic(container, g) {
  const wrap = document.createElement('div');
  wrap.style.cssText = `max-width:640px;width:90%;margin:2em auto;`;

  const titleEl = document.createElement('div');
  titleEl.style.cssText = `
    color:${g.accentColor};font-size:clamp(.7rem,1.2vw,.85rem);
    letter-spacing:.4em;text-transform:uppercase;text-align:center;
    margin-bottom:1.8em;
  `;
  titleEl.textContent = '✦  ' + g.title + '  ✦';
  wrap.appendChild(titleEl);

  g.content.songs.forEach((song, i) => {
    const card = document.createElement('div');
    card.style.cssText = `
      background:rgba(10,5,30,.7);
      border:1px solid ${song.mystery ? 'rgba(200,150,255,.3)' : g.accentColor+'33'};
      border-radius:8px;padding:1.2em 1.5em;margin-bottom:1em;
      opacity:0;transform:translateX(-12px);
      transition:opacity .6s ease ${i*0.12}s,transform .6s ease ${i*0.12}s;
      display:flex;align-items:flex-start;gap:1em;
    `;

    const num = document.createElement('div');
    num.style.cssText = `
      color:${song.mystery?'rgba(200,150,255,.6)':g.accentColor};
      font-size:1.4rem;min-width:1.8em;text-align:center;margin-top:.1em;
    `;
    num.textContent = song.mystery ? '?' : (i+1);

    const info = document.createElement('div');
    const songTitle = document.createElement('div');
    songTitle.style.cssText = `
      color:${song.mystery?'rgba(200,150,255,.8)':'rgba(255,240,220,.95)'};
      font-size:clamp(.9rem,1.5vw,1.05rem);font-style:italic;margin-bottom:.25em;
    `;
    songTitle.textContent = song.mystery ? '??? — Una canción para ti' : `"${song.title}"`;

    const artist = document.createElement('div');
    artist.style.cssText = `color:${g.accentColor};font-size:.72rem;letter-spacing:.2em;margin-bottom:.5em;`;
    artist.textContent = song.artist;

    const reason = document.createElement('div');
    reason.style.cssText = `color:rgba(200,215,240,.7);font-size:.82rem;line-height:1.6;font-style:italic;`;
    reason.textContent = song.reason;

    info.appendChild(songTitle); info.appendChild(artist); info.appendChild(reason);
    card.appendChild(num); card.appendChild(info);
    wrap.appendChild(card);

    setTimeout(()=>{ card.style.opacity='1'; card.style.transform='translateX(0)'; }, 200+i*120);
  });

  container.appendChild(wrap);
}

// ── POKÉBALLS ────────────────────────────────────────────────
function renderPokeballs(container, g) {
  const wrap = document.createElement('div');
  wrap.style.cssText = `max-width:700px;width:92%;margin:1.5em auto;`;

  const titleEl = document.createElement('div');
  titleEl.style.cssText = `
    color:${g.accentColor};font-size:clamp(.7rem,1.2vw,.85rem);
    letter-spacing:.4em;text-transform:uppercase;text-align:center;margin-bottom:.5em;
  `;
  titleEl.textContent = '✦  ' + g.title + '  ✦';

  const subEl = document.createElement('div');
  subEl.style.cssText = `
    color:rgba(200,215,240,.5);font-size:.75rem;letter-spacing:.15em;
    text-align:center;margin-bottom:1.8em;font-style:italic;
  `;
  subEl.textContent = 'Haz clic en cada pokéball para abrirla';

  wrap.appendChild(titleEl);
  wrap.appendChild(subEl);

  const grid = document.createElement('div');
  grid.style.cssText = `
    display:grid;grid-template-columns:repeat(auto-fill,minmax(90px,1fr));gap:1em;
  `;
  wrap.appendChild(grid);

  // Panel de mensaje
  const msgPanel = document.createElement('div');
  msgPanel.style.cssText = `
    margin-top:1.5em;min-height:120px;
    background:rgba(10,5,30,.75);border:1px solid ${g.accentColor}44;
    border-radius:8px;padding:1.4em 1.8em;
    opacity:0;transition:opacity .5s ease;
  `;
  wrap.appendChild(msgPanel);
  container.appendChild(wrap);

  g.content.balls.forEach((ball, i) => {
    const btn = document.createElement('div');
    btn.style.cssText = `
      width:80px;height:80px;border-radius:50%;cursor:pointer;
      position:relative;margin:0 auto;
      transition:transform .25s ease,filter .25s ease;
      opacity:0;transform:scale(.7);
    `;
    setTimeout(()=>{
      btn.style.transition='opacity .5s ease,transform .5s ease,filter .25s ease';
      btn.style.opacity='1'; btn.style.transform='scale(1)';
    }, 100 + i*60);

    // Dibujar pokéball con canvas
    const bc = document.createElement('canvas');
    bc.width = bc.height = 80;
    const bx = bc.getContext('2d');
    drawPokeball(bx, 40, 40, 36, ball.opened || false, g.accentColor);
    btn.appendChild(bc);

    btn.addEventListener('mouseenter',()=>{ if(!ball.opened) btn.style.filter='brightness(1.3)'; });
    btn.addEventListener('mouseleave',()=>{ btn.style.filter=''; });

    btn.addEventListener('click',()=>{
      if(ball.opened) return;
      ball.opened = true;
      // Animación de apertura
      btn.style.transform='scale(1.2)';
      setTimeout(()=>{
        btn.style.transform='scale(1)';
        bx.clearRect(0,0,80,80);
        drawPokeball(bx, 40, 40, 36, true, g.accentColor);
      }, 200);

      // Mostrar mensaje
      msgPanel.style.opacity='0';
      setTimeout(()=>{
        msgPanel.innerHTML='';
        const msgText = document.createElement('p');
        msgText.style.cssText = `
          color:rgba(255,240,220,.93);font-size:clamp(.85rem,1.5vw,1rem);
          line-height:1.85;font-style:italic;margin:0 0 .8em;
        `;
        msgText.textContent = ball.msg;
        msgPanel.appendChild(msgText);

        if(ball.hasPhoto && ball.photo){
          const img = document.createElement('img');
          img.src = ball.photo;
          img.style.cssText = `
            max-width:100%;max-height:260px;border-radius:6px;
            border:1px solid ${g.accentColor}55;margin-top:.6em;
            display:block;margin-left:auto;margin-right:auto;
            box-shadow:0 0 20px ${g.accentColor}33;
          `;
          msgPanel.appendChild(img);
        }
        msgPanel.style.opacity='1';
      }, 300);
    });

    grid.appendChild(btn);
  });
}

// Dibuja una pokéball en canvas
function drawPokeball(ctx, cx, cy, r, opened, accent) {
  // Sombra
  ctx.save();
  ctx.shadowColor = opened ? accent : 'rgba(200,80,80,.6)';
  ctx.shadowBlur = opened ? 18 : 8;

  // Mitad superior (roja o abierta)
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  const topG = ctx.createLinearGradient(cx-r, cy-r, cx+r, cy);
  if(opened){
    topG.addColorStop(0,'rgba(255,220,150,.9)');
    topG.addColorStop(1,'rgba(255,160,60,.8)');
  } else {
    topG.addColorStop(0,'rgba(255,80,80,.95)');
    topG.addColorStop(1,'rgba(180,30,30,.9)');
  }
  ctx.fillStyle = topG;
  ctx.fill();

  // Mitad inferior (blanca)
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI);
  ctx.fillStyle = opened ? 'rgba(255,240,200,.85)' : 'rgba(240,240,240,.95)';
  ctx.fill();

  // Línea central
  ctx.beginPath();
  ctx.moveTo(cx-r, cy); ctx.lineTo(cx+r, cy);
  ctx.strokeStyle = opened ? 'rgba(200,140,40,.8)' : 'rgba(30,30,30,.7)';
  ctx.lineWidth = 3; ctx.stroke();

  // Círculo central
  ctx.beginPath();
  ctx.arc(cx, cy, r*0.22, 0, Math.PI*2);
  ctx.fillStyle = opened ? 'rgba(255,220,100,1)' : 'rgba(255,255,255,1)';
  ctx.fill();
  ctx.strokeStyle = opened ? 'rgba(200,140,40,.9)' : 'rgba(30,30,30,.6)';
  ctx.lineWidth = 2.5; ctx.stroke();

  // Brillo
  if(!opened){
    ctx.beginPath();
    ctx.arc(cx-r*0.28, cy-r*0.32, r*0.14, 0, Math.PI*2);
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.fill();
  }

  // Borde exterior
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI*2);
  ctx.strokeStyle = opened ? 'rgba(200,140,40,.7)' : 'rgba(30,30,30,.5)';
  ctx.lineWidth = 2; ctx.stroke();

  ctx.restore();
}

// ── TICKETS ──────────────────────────────────────────────────
function renderTickets(container, g) {
  const wrap = document.createElement('div');
  wrap.style.cssText = `max-width:680px;width:92%;margin:1.5em auto;`;

  const titleEl = document.createElement('div');
  titleEl.style.cssText = `
    color:${g.accentColor};font-size:clamp(.7rem,1.2vw,.85rem);
    letter-spacing:.4em;text-transform:uppercase;text-align:center;margin-bottom:.4em;
  `;
  titleEl.textContent = '✦  ' + g.title + '  ✦';

  const subEl = document.createElement('div');
  subEl.style.cssText = `
    color:rgba(200,215,240,.5);font-size:.75rem;letter-spacing:.15em;
    text-align:center;margin-bottom:1.8em;font-style:italic;
  `;
  subEl.textContent = 'Cada ticket es válido — úsalos cuando quieras';

  wrap.appendChild(titleEl);
  wrap.appendChild(subEl);

  const grid = document.createElement('div');
  grid.style.cssText = `
    display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:1em;
  `;
  wrap.appendChild(grid);
  container.appendChild(wrap);

  for(let i = 0; i < g.content.count; i++){
    const ticket = document.createElement('div');
    ticket.style.cssText = `
      background:rgba(240,255,245,.06);
      border:1.5px solid ${g.accentColor}55;
      border-radius:6px;padding:1em 1.2em;
      position:relative;overflow:hidden;
      opacity:0;transform:translateY(10px);
      transition:opacity .5s ease ${i*0.07}s,transform .5s ease ${i*0.07}s,
                 box-shadow .25s ease,border-color .25s ease;
      cursor:default;
    `;

    // Muescas laterales (estilo ticket)
    const notchL = document.createElement('div');
    notchL.style.cssText = `
      position:absolute;left:-8px;top:50%;transform:translateY(-50%);
      width:16px;height:16px;border-radius:50%;
      background:radial-gradient(ellipse at center,#020108 60%,transparent 100%);
    `;
    const notchR = document.createElement('div');
    notchR.style.cssText = `
      position:absolute;right:-8px;top:50%;transform:translateY(-50%);
      width:16px;height:16px;border-radius:50%;
      background:radial-gradient(ellipse at center,#020108 60%,transparent 100%);
    `;

    // Línea punteada central
    const dashed = document.createElement('div');
    dashed.style.cssText = `
      position:absolute;top:50%;left:8px;right:8px;height:1px;
      border-top:1px dashed ${g.accentColor}33;transform:translateY(-50%);
    `;

    const topPart = document.createElement('div');
    topPart.style.cssText = `
      text-align:center;padding-bottom:.6em;
      border-bottom:1px dashed ${g.accentColor}33;margin-bottom:.6em;
    `;

    const ticketLabel = document.createElement('div');
    ticketLabel.style.cssText = `
      color:${g.accentColor};font-size:.6rem;letter-spacing:.35em;
      text-transform:uppercase;margin-bottom:.2em;
    `;
    ticketLabel.textContent = 'Ticket #' + String(i+1).padStart(2,'0');

    const ticketText = document.createElement('div');
    ticketText.style.cssText = `
      color:rgba(255,240,220,.9);font-size:clamp(.78rem,1.3vw,.88rem);
      font-style:italic;line-height:1.4;
    `;
    ticketText.textContent = g.content.text;

    const serial = document.createElement('div');
    serial.style.cssText = `
      color:${g.accentColor}66;font-size:.55rem;letter-spacing:.2em;
      text-align:center;margin-top:.4em;
    `;
    serial.textContent = '✦ CANJEABLE ✦';

    topPart.appendChild(ticketLabel);
    topPart.appendChild(ticketText);
    ticket.appendChild(notchL);
    ticket.appendChild(notchR);
    ticket.appendChild(topPart);
    ticket.appendChild(serial);

    ticket.addEventListener('mouseenter',()=>{
      ticket.style.boxShadow=`0 0 20px ${g.accentColor}33`;
      ticket.style.borderColor=`${g.accentColor}99`;
    });
    ticket.addEventListener('mouseleave',()=>{
      ticket.style.boxShadow='none';
      ticket.style.borderColor=`${g.accentColor}55`;
    });

    grid.appendChild(ticket);
    setTimeout(()=>{ ticket.style.opacity='1'; ticket.style.transform='translateY(0)'; }, 100+i*70);
  }
}
