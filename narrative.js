// ============================================================
//  NARRATIVE SYSTEM — narrative.js
//  Sistema narrativo: mensajes por fase, cometa reactivo,
//  mensajes en el cielo, ambiente emocional dinámico
// ============================================================
'use strict';

// ── Estado narrativo global ──────────────────────────────────
const Narrative = {
  phase: 0,          // 0=inicio 1=exploración 2=cometa 3=cumpleaños 4=romántico 5=clímax
  progress: 0,       // 0-1 basado en player.x / WORLD_W
  lastMilestone: -1, // último checkpoint de distancia disparado
  cometPasses: 0,    // cuántas veces ha pasado el cometa
  skyMsgQueue: [],   // cola de mensajes del cielo
  skyMsgActive: null,// mensaje activo en el cielo
  skyMsgTimer: 0,
  lastSkyMsg: 0,     // timestamp del último mensaje del cielo
  interactionCount: 0,
  // Intensidad del cometa (0-1), sube con el progreso
  cometIntensity: 0,
  // Tinte del cielo según fase (r,g,b adicional)
  skyTint: { r:0, g:0, b:0, a:0 },
  skyTintTarget: { r:0, g:0, b:0, a:0 },
};

// ── Banco de mensajes por categoría ─────────────────────────
const MSG = {
  inicio: [
    'Hoy el cielo se ve diferente… como si estuviera esperando algo.',
    'No sé cómo explicarlo, pero siento que el universo está más tranquilo cuando apareces.',
    'Hay estrellas que no brillan… hasta que tú las miras.',
    'Si el cielo pudiera hablar, creo que diría tu nombre.',
    'No estás aquí… pero el aire se siente como si sí.',
  ],
  exploracion: [
    'Dicen que las distancias separan cuerpos, no almas… parece que contigo hay una excepcion.',
    'Si esto fuera una historia, tú serías la parte que nunca quiero saltar,me quedare en este momento para siempre contido.',
    'Si alguna vez el cielo se rompe, voy a buscarte del otro lado.',
    'Me da igual la distancia… el problema nunca fuiste tú, fue el espacio entre universos.',
    'Si pudiera fuera nueño de este cielo, lo llamaría con tu nombre.',
  ],
  cometa: [
    'Ese cometa no está pasando… está buscando algo.',
    'No es casualidad que cruce justo ahora.',
    'Si lo sigues con la mirada… vas a entenderlo.',
    'Hay cosas que solo ocurren una vez… como esto… como tú.',
    'Incluso el universo se toma su tiempo para mirarte.',
  ],
  cumpleanos: [
    'Hoy no es un día normal,hoy el universo decidió celebrar a la persona mas hermosa.',
    'Si el tiempo tuviera forma… hoy sería un regalo.',
    'Feliz cumpleaños… aunque el cielo ya lo dijo antes que yo.',
    'Las estrellas se alinearon solo para este momento.',
    'Hoy el universo sonríe raro… como si supiera tu nombre.',
  ],
  romantico: [
    'No importa cuántos mundos existan… siempre te encontraría en este.',
    'La distancia no es ausencia… es solo espacio esperando ser cruzado.',
    'Si estás lejos, entonces el universo está mal diseñado.',
    'Te pienso sin permiso, como si fueras parte del cielo.',
    'No necesito tocarte para saber que eres real.',
    'Si esto es un sueño, no quiero despertar en ningún universo.',
    'Si estas leyendo esto,satoru gojo es el mas fuerte',
  ],
  climax: [
    'Mira el cielo… no está arriba, está reaccionando a ti.',
    'No es magia. Eres tu,la mayor belleza de este mundo.',
    'Si todo esto desaparece mañana… igual ya pasó lo importante.',
    'El universo no se equivoca… solo espera el momento correcto.',
    'Yo elegí quererte… asi que mande al cielo a mostrarte esto.',
  ],
  final: [
    'Si alguna vez dudas de lo que eres para este universo… recuerda: hoy todo el cielo se movió solo para decirte feliz cumpleaños.',
    'No sé cuántas estrellas existen, pero ninguna compite contigo.',
    'Y si el universo se apaga algún día… yo igual te volvería a encontrar en la oscuridad.',
  ],
};

// Índices para no repetir mensajes
const _msgIdx = {};
Object.keys(MSG).forEach(k => _msgIdx[k] = 0);

function getMsg(category) {
  const arr = MSG[category];
  if(!arr) return null;
  const msg = arr[_msgIdx[category] % arr.length];
  _msgIdx[category]++;
  return msg;
}

// ── Checkpoints de distancia (% del mapa) ───────────────────
// Cada uno dispara un mensaje en el cielo y cambia la fase
const MILESTONES = [
  { pct: 0.05, phase: 0, category: 'inicio',     skyMsg: true  },
  { pct: 0.15, phase: 0, category: 'inicio',     skyMsg: true  },
  { pct: 0.25, phase: 1, category: 'exploracion',skyMsg: true  },
  { pct: 0.35, phase: 1, category: 'exploracion',skyMsg: true  },
  { pct: 0.42, phase: 2, category: 'cometa',     skyMsg: true, forceCometPass: true },
  { pct: 0.50, phase: 2, category: 'cometa',     skyMsg: true  },
  { pct: 0.58, phase: 3, category: 'cumpleanos', skyMsg: true  },
  { pct: 0.65, phase: 3, category: 'cumpleanos', skyMsg: true  },
  { pct: 0.72, phase: 4, category: 'romantico',  skyMsg: true  },
  { pct: 0.80, phase: 4, category: 'romantico',  skyMsg: true  },
  { pct: 0.88, phase: 5, category: 'climax',     skyMsg: true, climax: true },
  { pct: 0.94, phase: 5, category: 'climax',     skyMsg: true  },
];

// ── Actualizar narrativa cada frame ─────────────────────────
function updateNarrative(playerX, WORLD_W, showMsgFn) {
  Narrative.progress = playerX / WORLD_W;

  // Suavizar tinte del cielo
  Narrative.skyTint.r = lerp(Narrative.skyTint.r, Narrative.skyTintTarget.r, 0.008);
  Narrative.skyTint.g = lerp(Narrative.skyTint.g, Narrative.skyTintTarget.g, 0.008);
  Narrative.skyTint.b = lerp(Narrative.skyTint.b, Narrative.skyTintTarget.b, 0.008);
  Narrative.skyTint.a = lerp(Narrative.skyTint.a, Narrative.skyTintTarget.a, 0.008);

  // Intensidad del cometa sube con el progreso
  Narrative.cometIntensity = Math.min(1, Narrative.progress * 1.4);

  // Checkpoints
  for(let i = 0; i < MILESTONES.length; i++) {
    const m = MILESTONES[i];
    if(i > Narrative.lastMilestone && Narrative.progress >= m.pct) {
      Narrative.lastMilestone = i;
      Narrative.phase = m.phase;

      // Cambiar tinte del cielo según fase
      _updateSkyTint(m.phase, m.climax);

      // Mensaje en el cielo
      if(m.skyMsg) {
        const txt = getMsg(m.category);
        if(txt) queueSkyMessage(txt);
      }

      // Forzar paso del cometa en momentos clave
      if(m.forceCometPass) {
        Narrative.forceCometLaunch = true;
      }
    }
  }

  // Actualizar mensaje del cielo activo
  _tickSkyMessage();
}

function _updateSkyTint(phase, isClimax) {
  const tints = [
    { r:0,   g:0,   b:0,   a:0    }, // 0 inicio — neutro
    { r:0,   g:5,   b:15,  a:0.04 }, // 1 exploración — azul suave
    { r:10,  g:0,   b:20,  a:0.06 }, // 2 cometa — violeta
    { r:15,  g:5,   b:0,   a:0.05 }, // 3 cumpleaños — cálido
    { r:20,  g:0,   b:10,  a:0.07 }, // 4 romántico — rosa/magenta
    { r:30,  g:10,  b:0,   a:0.10 }, // 5 clímax — naranja intenso
  ];
  const t = tints[Math.min(phase, tints.length-1)];
  Narrative.skyTintTarget = { ...t };
  if(isClimax) Narrative.skyTintTarget.a = 0.15;
}

// ── Sistema de mensajes en el cielo ─────────────────────────
// Aparecen como texto flotante en el cielo, se desvanecen solos
const SKY_MESSAGES = []; // { text, life, maxLife, y, alpha }

function queueSkyMessage(text) {
  Narrative.skyMsgQueue.push(text);
}

function _tickSkyMessage() {
  // Durante el evento de cumpleaños, no procesar la cola normal
  // (los mensajes de cumpleaños se insertan directamente con setTimeout)
  if(_birthdayEventFired && BIRTHDAY_PARTICLES.length > 0) return;

  // Mostrar siguiente mensaje si no hay uno activo
  if(SKY_MESSAGES.length === 0 && Narrative.skyMsgQueue.length > 0) {
    const now = performance.now();
    if(now - Narrative.lastSkyMsg > 1800) {
      const text = Narrative.skyMsgQueue.shift();
      SKY_MESSAGES.push({ text, age: 0, maxAge: 160, birthday: false });
      Narrative.lastSkyMsg = now;
    }
  }
  // Envejecer mensajes activos
  for(let i = SKY_MESSAGES.length-1; i >= 0; i--) {
    SKY_MESSAGES[i].age++;
    if(SKY_MESSAGES[i].age > SKY_MESSAGES[i].maxAge) {
      SKY_MESSAGES.splice(i, 1);
    }
  }
}

// ── Dibujar mensajes en el cielo ─────────────────────────────
function drawSkyMessages(ctx, W, H) {
  SKY_MESSAGES.forEach((m, idx) => {
    const t = m.age / m.maxAge;
    let alpha;
    if(m.birthday){
      // Mensajes de cumpleaños: fade in rápido (8%), hold largo (8-85%), fade out lento (85-100%)
      if(t < 0.08)       alpha = t / 0.08;
      else if(t < 0.85)  alpha = 1;
      else                alpha = 1 - (t - 0.85) / 0.15;
    } else {
      // Mensajes normales: fade in (10%), hold (10-65%), fade out rápido (65-100%)
      if(t < 0.10)       alpha = t / 0.10;
      else if(t < 0.65)  alpha = 1;
      else                alpha = 1 - (t - 0.65) / 0.35;
    }
    alpha = Math.max(0, Math.min(1, alpha)) * (m.birthday ? 0.95 : 0.82);

    const y = H * (0.12 + idx * 0.08);
    const fontSize = m.birthday
      ? Math.round(W * 0.022)   // ligeramente más grande para cumpleaños
      : Math.round(W * 0.016);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.font = `italic ${fontSize}px 'IM Fell English', Georgia, serif`;

    if(m.birthday){
      // Glow dorado/cálido para mensajes de cumpleaños
      ctx.shadowColor = 'rgba(255,200,100,0.9)';
      ctx.shadowBlur = 22;
      ctx.fillStyle = 'rgba(255,235,180,0.98)';
    } else {
      ctx.shadowColor = 'rgba(180,220,255,0.8)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(220,235,255,0.92)';
    }
    ctx.fillText(m.text, W / 2, y);

    // Segunda pasada brillante
    ctx.shadowBlur = 5;
    ctx.fillStyle = m.birthday ? 'rgba(255,255,200,0.5)' : 'rgba(255,255,255,0.5)';
    ctx.fillText(m.text, W / 2, y);

    ctx.restore();
  });
}

// ── Modificadores del cometa según narrativa ─────────────────
function getCometModifiers() {
  const p = Narrative.progress;
  const phase = Narrative.phase;
  const intensity = Narrative.cometIntensity;

  // Escala: crece con el progreso (0.7 → 1.3)
  const scale = 0.7 + intensity * 0.6;

  // Velocidad: más rápido en clímax
  const speedMult = 1 + intensity * 0.5;

  // Alpha: más brillante en fases avanzadas
  const alpha = 0.75 + intensity * 0.2;

  // En clímax (fase 5): el cometa pasa más cerca (ey más bajo)
  const eyOffset = phase >= 5 ? 0.15 : 0; // baja el punto final

  // Delay entre apariciones: se acorta con el progreso
  const relaunchDelay = Math.max(5000, 18000 - intensity * 12000);

  return { scale, speedMult, alpha, eyOffset, relaunchDelay };
}

// ── Tinte del cielo sobre el canvas ─────────────────────────
function drawNarrativeTint(ctx, W, H) {
  const t = Narrative.skyTint;
  if(t.a < 0.005) return;
  ctx.save();
  ctx.globalAlpha = t.a;
  ctx.fillStyle = `rgb(${Math.round(t.r)},${Math.round(t.g)},${Math.round(t.b)})`;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ── Mensaje al interactuar con un objeto ─────────────────────
// Llamar desde checkInteract cuando se activa un item
function onItemInteract(itemType) {
  Narrative.interactionCount++;
  // Cada 3 interacciones, añadir un mensaje del cielo de la fase actual
  if(Narrative.interactionCount % 3 === 0) {
    const categories = ['inicio','exploracion','cometa','cumpleanos','romantico','climax'];
    const cat = categories[Math.min(Narrative.phase, categories.length-1)];
    const msg = getMsg(cat);
    if(msg) queueSkyMessage(msg);
  }
}

// ── Mensaje especial al encontrar un secreto ─────────────────
function onSecretFound(count) {
  const secretMsgs = [
    'Hay cosas que solo ocurren una vez… como esto… como tú.',
    'No es casualidad que cruce justo ahora.',
    'Si lo sigues con la mirada… vas a entenderlo.',
    'Incluso el universo se toma su tiempo para mirarte.',
  ];
  queueSkyMessage(secretMsgs[Math.min(count-1, secretMsgs.length-1)]);
}

// ── Evento especial de cumpleaños ────────────────────────────
let _birthdayEventFired = false;
const BIRTHDAY_PARTICLES = [];

// Cola especial para mensajes de cumpleaños (se procesan más rápido y con estilo dorado)
const _bdayMsgQueue = [];
let _bdayMsgTimer = 0;
let _bdayMsgScheduled = false;

function _scheduleBirthdayMessages() {
  const msgs = [
    'Hoy no es un día normal. Hoy el universo decidió celebrar contigo.',
    'Si el tiempo tuviera forma… hoy sería un regalo.',
    'Feliz cumpleaños… aunque el cielo ya lo dijo antes que yo.',
    'Las estrellas se alinearon solo para este momento.',
    'Hoy el universo sonríe raro… como si supiera tu nombre.',
  ];
  // maxAge=380 frames ≈ 6.3s a 60fps
  // Cada mensaje aparece 2.8s después del anterior (entra rápido, se queda, sale lento)
  // El siguiente entra cuando el anterior está en fade out
  const INTERVAL = 2800; // ms entre apariciones
  msgs.forEach((msg, i) => {
    setTimeout(() => {
      // Limpiar mensajes anteriores de cumpleaños que ya estén en fade out
      for(let j = SKY_MESSAGES.length-1; j >= 0; j--){
        if(SKY_MESSAGES[j].birthday && SKY_MESSAGES[j].age > SKY_MESSAGES[j].maxAge * 0.75){
          SKY_MESSAGES.splice(j, 1);
        }
      }
      SKY_MESSAGES.push({ text: msg, age: 0, maxAge: 380, birthday: true });
      Narrative.lastSkyMsg = performance.now();
    }, 600 + i * INTERVAL);
  });
}

function triggerBirthdayEvent(skyCx, W, H) {
  if(_birthdayEventFired) return;
  _birthdayEventFired = true;

  // Lanzar 80 partículas de celebración
  for(let i = 0; i < 80; i++){
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 3.5;
    BIRTHDAY_PARTICLES.push({
      x: W * (0.3 + Math.random() * 0.4),
      y: H * (0.1 + Math.random() * 0.3),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      r: 1.5 + Math.random() * 3,
      life: 1,
      decay: 0.006 + Math.random() * 0.005,
      c: [
        'rgba(255,200,100,', 'rgba(255,150,200,',
        'rgba(150,200,255,', 'rgba(200,255,180,',
        'rgba(255,255,150,'
      ][Math.floor(Math.random() * 5)]
    });
  }

  // Lanzar todos los mensajes de cumpleaños uno por uno
  _scheduleBirthdayMessages();
}

function updateBirthdayParticles(ctx, W, H) {
  if(BIRTHDAY_PARTICLES.length === 0) return;
  for(let i = BIRTHDAY_PARTICLES.length - 1; i >= 0; i--){
    const p = BIRTHDAY_PARTICLES[i];
    p.x += p.vx; p.y += p.vy;
    p.vy += 0.04; // gravedad suave
    p.life -= p.decay;
    if(p.life <= 0){ BIRTHDAY_PARTICLES.splice(i, 1); continue; }
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
    glow.addColorStop(0, p.c + p.life + ')');
    glow.addColorStop(1, p.c + '0)');
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
    ctx.fillStyle = glow; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.c + (p.life * 0.9) + ')'; ctx.fill();
  }
}

// ── Pulso de luz en el clímax ────────────────────────────────
let _climaxPulse = 0;
let _climaxPulseActive = false;

function triggerClimaxPulse() {
  if(_climaxPulseActive) return;
  _climaxPulseActive = true;
  _climaxPulse = 1;
  queueSkyMessage('Mira el cielo… no está arriba, está reaccionando a ti.');
  setTimeout(() => queueSkyMessage('Yo no elegí quererte… pero el cielo sí eligió mostrarte esto.'), 7000);
}

function drawClimaxPulse(ctx, W, H) {
  if(_climaxPulse <= 0) return;
  _climaxPulse -= 0.008;
  if(_climaxPulse < 0) _climaxPulse = 0;
  const alpha = _climaxPulse * 0.18;
  const grad = ctx.createRadialGradient(W*0.5, H*0.3, 0, W*0.5, H*0.3, W*0.6);
  grad.addColorStop(0, `rgba(255,180,80,${alpha})`);
  grad.addColorStop(0.4, `rgba(200,100,255,${alpha * 0.5})`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

// ── Función principal que llama todo desde drawSky ───────────
// Llamar al final de drawSky, después de drawNarrativeTint
function drawNarrativeEffects(ctx, W, H) {
  // Evento de cumpleaños
  if(typeof Narrative !== 'undefined' && Narrative.phase >= 3 && !_birthdayEventFired){
    triggerBirthdayEvent(ctx, W, H);
  }
  // Clímax
  if(typeof Narrative !== 'undefined' && Narrative.phase >= 5 && !_climaxPulseActive){
    triggerClimaxPulse();
  }
  updateBirthdayParticles(ctx, W, H);
  drawClimaxPulse(ctx, W, H);
}
