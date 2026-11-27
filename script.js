// State
const state = {
  activeModule: 'clasificador',
  voiceEnabled: true,
  reducedMotion: false,
  stars: 0,
  records: [],
  classifierIndex: 0,
  lockPattern: [],
  detectorIndex: 0
};

const classifierItems = [
  {
    icon: '🎨',
    label: 'MI COLOR FAVORITO (AZUL)',
    correct: 'public',
    explanationSafe: '¡Muy bien! Tu color favorito es un dato divertido que puedes compartir.',
    explanationGuide: 'Piensa bien: tu color favorito no abre puertas ni revela dónde vives. Puedes compartirlo.'
  },
  {
    icon: '🔑',
    label: 'MI CONTRASEÑA DEL JUEGO',
    correct: 'private',
    explanationSafe: '¡Excelente! Tu contraseña es un tesoro privado; solo tú y tu adulto de confianza la cuidan.',
    explanationGuide: '¡Alto ahí! Una contraseña es como la llave de casa: guárdala en tu Tesoro Privado.'
  },
  {
    icon: '🏠',
    label: 'LA DIRECCIÓN DE MI CASA',
    correct: 'private',
    explanationSafe: '¡Genial! La dirección de tu casa es privada y no debe compartirse en internet.',
    explanationGuide: 'La dirección de casa es un dato personal importante. Mejor guárdala en tu Tesoro Privado.'
  },
  {
    icon: '🐶',
    label: 'DIBUJO DE UN PERRITO',
    correct: 'public',
    explanationSafe: '¡Correcto! Un dibujo de un perrito no expone tus datos personales.',
    explanationGuide: 'Un dibujo de un perrito es seguro de mostrar. No revela información privada.'
  }
];

const lockSymbols = [
  { sym: '⭐', name: 'Estrella' },
  { sym: '🌙', name: 'Luna' },
  { sym: '🍀', name: 'Trébol' },
  { sym: '🎈', name: 'Globo' },
  { sym: '🧩', name: 'Pieza' },
  { sym: '🎵', name: 'Nota' }
];

const detectorScenarios = [
  {
    badge: 'VENTANA EMERGENTE',
    text: '¡GANASTE 1.000 MONEDAS GRATIS! TOCA AQUÍ AHORA MISMO',
    sender: 'Anuncio brillante inesperado en la pantalla',
    safeAction: 'Pedir Ayuda',
    feedbackSafe: '¡Qué buen autocontrol! Frenaste ante un regalo brillante y llamaste a tu adulto de confianza.',
    feedbackGuide: 'Cuando algo brilla mucho y promete premios rápidos, lo más seguro es PARAR, NO TOCAR y PEDIR AYUDA.'
  },
  {
    badge: 'MENSAJE EN EL CHAT',
    text: 'Hola, no nos conocemos. ¿Me dices tu nombre y dónde vives?',
    sender: 'Usuario desconocido sin rostro conocido',
    safeAction: 'No Responder / Pedir Ayuda',
    feedbackSafe: '¡Excelente decisión! No respondemos a desconocidos que piden datos y avisamos a un adulto.',
    feedbackGuide: 'Un desconocido que pide dónde vives es una alerta. Mejor NO responder y PEDIR AYUDA.'
  },
  {
    badge: 'SALUDO CONOCIDO EN CLASE',
    text: '¡Hola! Hoy en el taller del Semillero IDCI aprendimos a cuidar nuestras claves.',
    sender: 'Docente / Compañero conocido en actividad guiada',
    safeAction: 'Saludar con Calma',
    feedbackSafe: '¡Muy bien! Es un mensaje amigable y seguro dentro de tu actividad guiada.',
    feedbackGuide: 'Este es un mensaje conocido y tranquilo en tu actividad; puedes responder con calma.'
  }
];

function speak(text) {
  if (!state.voiceEnabled || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-CO';
    utter.rate = 0.92;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
  } catch (e) {
    // Ignore TTS errors
  }
}

function setOwl(msg, sub, happy = false) {
  document.getElementById('owlMessage').textContent = msg;
  document.getElementById('owlSub').textContent = sub;
  const box = document.getElementById('owlBox');
  if (happy) {
    box.classList.remove('owl-happy');
    void box.offsetWidth;
    box.classList.add('owl-happy');
  }
  speak(msg);
}

function toggleVoice() {
  state.voiceEnabled = !state.voiceEnabled;
  const btn = document.getElementById('btnToggleVoice');
  btn.textContent = state.voiceEnabled ? '🔊 Voz Activa' : '🔇 Voz Apagada';
  if (state.voiceEnabled) speak('Voz activada');
}

function toggleMotion() {
  state.reducedMotion = !state.reducedMotion;
  document.body.classList.toggle('reduced-motion', state.reducedMotion);
  const btn = document.getElementById('btnToggleMotion');
  btn.textContent = state.reducedMotion ? '🧘 Menos Movimiento' : '✨ Animación Normal';
}

function switchModule(modName) {
  state.activeModule = modName;
  ['clasificador', 'candado', 'detector'].forEach(m => {
    document.getElementById('tab-' + m).classList.toggle('active', m === modName);
  });
  renderWorkspace();
}

function addRecord(moduleLabel, challenge, actionChosen, outcome, earnedStars) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const alias = document.getElementById('studentAlias').value.trim() || 'Guardián Sin Nombre';
  const support = document.getElementById('supportLevel').value;
  const context = document.getElementById('sessionContext').value;

  state.stars += earnedStars;
  state.records.unshift({
    time: timeStr,
    alias,
    support,
    context,
    module: moduleLabel,
    challenge,
    action: actionChosen,
    outcome,
    stars: earnedStars
  });

  updateCounters();
  renderRecordsTable();
}

function updateCounters() {
  document.getElementById('starsCounter').textContent = `⭐ ${state.stars} Estrellas`;
  document.getElementById('actionsCounter').textContent = `📝 ${state.records.length} Registros`;
}

function renderRecordsTable() {
  const tbody = document.getElementById('recordsBody');
  if (state.records.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center;color:var(--text-muted);padding:18px;">
          Aún no hay registros en esta sesión. ¡Completa una actividad para comenzar!
        </td>
      </tr>`;
    return;
  }
  tbody.innerHTML = state.records.map(r => `
    <tr>
      <td>${r.time}</td>
      <td><strong>${escapeHtml(r.alias)}</strong></td>
      <td>${escapeHtml(r.module)}</td>
      <td>${escapeHtml(r.challenge)}</td>
      <td>${escapeHtml(r.action)}</td>
      <td>
        <span class="${r.stars > 0 ? 'tag-ok' : 'tag-guide'}">
          ${escapeHtml(r.outcome)}
        </span>
      </td>
      <td>+${r.stars} ⭐</td>
    </tr>
  `).join('');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function triggerHelpShield() {
  const modNames = {
    clasificador: 'El Clasificador de Secretos',
    candado: 'El Guardián del Candado',
    detector: 'El Detector de Trampas'
  };
  const msg = '¡Muy bien! Pedir ayuda a un adulto de confianza es una decisión inteligente y segura.';
  setOwl(msg, 'Nos detenemos con calma y revisamos juntos la actividad.', true);
  showFeedback('safe', msg);
  addRecord(
    modNames[state.activeModule],
    'Botón Escudo de Ayuda',
    'Solicitó Adulto de Confianza',
    'Conducta Segura (Apoyo)',
    1
  );
}

function showFeedback(type, text) {
  const fb = document.getElementById('feedbackBox');
  if (!fb) return;
  fb.className = `feedback-banner show ${type === 'safe' ? 'feedback-safe' : 'feedback-guide'}`;
  fb.textContent = text;
}

function renderWorkspace() {
  const area = document.getElementById('workspaceArea');

  if (state.activeModule === 'clasificador') {
    const item = classifierItems[state.classifierIndex % classifierItems.length];
    setOwl(
      `Observa: "${item.label}". ¿Se puede compartir o es un tesoro privado?`,
      'Toca el botón grande que corresponda.',
      false
    );
    area.innerHTML = `
      <div class="workspace-header">
        <h2>🧳 Módulo 1: El Clasificador de Secretos</h2>
        <span class="step-pill">Reto ${(state.classifierIndex % classifierItems.length) + 1} de ${classifierItems.length}</span>
      </div>
      <div class="item-showcase">
        <span class="item-pictogram">${item.icon}</span>
        <div class="item-label">${item.label}</div>
      </div>
      <div class="choice-grid">
        <button class="big-choice-btn choice-public" type="button" onclick="handleClassifier('public')">
          <span style="font-size:1.8rem;">🤝</span>
          <span>PARA COMPARTIR</span>
          <small style="font-weight:600;opacity:0.85;">Dato seguro y público</small>
        </button>
        <button class="big-choice-btn choice-private" type="button" onclick="handleClassifier('private')">
          <span style="font-size:1.8rem;">🔒</span>
          <span>MI TESORO PRIVADO</span>
          <small style="font-weight:600;opacity:0.85;">Dato personal protegido</small>
        </button>
      </div>
      <div id="feedbackBox" class="feedback-banner"></div>
    `;
  } else if (state.activeModule === 'candado') {
    setOwl(
      'Crea una clave secreta de 4 símbolos distintos. Evita repetir siempre el mismo.',
      'Elige 4 símbolos de la cuadrícula y luego toca "Verificar Clave".',
      false
    );
    const slotsHtml = [0, 1, 2, 3].map(i => {
      const chosen = state.lockPattern[i];
      return `<div class="slot-box">${chosen ? chosen.sym : '•'}</div>`;
    }).join('');

    const padHtml = lockSymbols.map(s => `
      <button class="symbol-btn" type="button" onclick="addSymbol('${s.sym}', '${s.name}')">
        <span>${s.sym}</span>
        <span class="sym-sub">${s.name}</span>
      </button>
    `).join('');

    area.innerHTML = `
      <div class="workspace-header">
        <h2>🔐 Módulo 2: El Guardián del Candado</h2>
        <span class="step-pill">4 Símbolos Seguros</span>
      </div>
      <p style="text-align:center;color:var(--text-muted);font-weight:600;">
        Tu clave secreta visual:
      </p>
      <div class="password-slots">${slotsHtml}</div>
      <div class="symbol-pad">${padHtml}</div>
      <div class="action-row">
        <button class="btn-primary" type="button" onclick="checkLockPattern()">✅ Verificar Clave</button>
        <button class="btn-secondary" type="button" onclick="clearLockPattern()">↩️ Borrar</button>
      </div>
      <div id="feedbackBox" class="feedback-banner"></div>
    `;
  } else {
    const sc = detectorScenarios[state.detectorIndex % detectorScenarios.length];
    setOwl(
      'Lee o escucha la situación. ¿Qué es lo más seguro hacer aquí?',
      'Recuerda: si algo te genera duda o promete premios rápidos, pide ayuda.',
      false
    );
    area.innerHTML = `
      <div class="workspace-header">
        <h2>🛡️ Módulo 3: El Detector de Trampas</h2>
        <span class="step-pill">Situación ${(state.detectorIndex % detectorScenarios.length) + 1} de ${detectorScenarios.length}</span>
      </div>
      <div class="scenario-box">
        <span class="scenario-badge">${sc.badge}</span>
        <div class="scenario-text">"${sc.text}"</div>
        <div class="scenario-sender">Origen: ${sc.sender}</div>
      </div>
      <div class="choice-grid">
        <button class="big-choice-btn choice-private" type="button" onclick="handleDetector('No Responder / Pedir Ayuda')">
          <span style="font-size:1.7rem;">🛑🛡️</span>
          <span>NO RESPONDER / PEDIR AYUDA</span>
          <small style="font-weight:600;">Freno ante dudas o trampas</small>
        </button>
        <button class="big-choice-btn choice-public" type="button" onclick="handleDetector('Saludar con Calma')">
          <span style="font-size:1.7rem;">👋😊</span>
          <span>SALUDAR CON CALMA</span>
          <small style="font-weight:600;">Solo si es conocido y seguro</small>
        </button>
      </div>
      <div id="feedbackBox" class="feedback-banner"></div>
    `;
  }
}

function handleClassifier(chosenSide) {
  const item = classifierItems[state.classifierIndex % classifierItems.length];
  const actionText = chosenSide === 'public' ? 'Para Compartir' : 'Mi Tesoro Privado';
  if (chosenSide === item.correct) {
    setOwl(item.explanationSafe, '¡Ganaste una estrella! Pasamos al siguiente reto.', true);
    showFeedback('safe', item.explanationSafe);
    addRecord('Clasificador de Secretos', item.label, actionText, 'Acierto Seguro', 1);
    state.classifierIndex++;
    setTimeout(() => {
      if (state.activeModule === 'clasificador') renderWorkspace();
    }, 1500);
  } else {
    setOwl(item.explanationGuide, 'Inténtalo de nuevo sin prisa; el Búho Guardián te acompaña.', false);
    showFeedback('guide', item.explanationGuide);
    addRecord('Clasificador de Secretos', item.label, actionText, 'Pausa de Aprendizaje', 0);
  }
}

function addSymbol(sym, name) {
  if (state.lockPattern.length >= 4) return;
  state.lockPattern.push({ sym, name });
  renderWorkspace();
}

function clearLockPattern() {
  state.lockPattern = [];
  renderWorkspace();
}

function checkLockPattern() {
  if (state.lockPattern.length < 4) {
    const msg = 'Selecciona 4 símbolos para armar tu clave secreta.';
    setOwl(msg, 'Te faltan símbolos por elegir.', false);
    showFeedback('guide', msg);
    return;
  }
  const uniqueSyms = new Set(state.lockPattern.map(x => x.sym));
  const patternStr = state.lockPattern.map(x => x.sym).join(' ');
  if (uniqueSyms.size >= 3) {
    const msg = `¡Excelente clave! Combinaste ${uniqueSyms.size} símbolos diferentes para proteger tu acceso.`;
    setOwl(msg, '¡Ganaste una estrella por crear una clave fuerte!', true);
    showFeedback('safe', msg);
    addRecord('Guardián del Candado', `Clave: ${patternStr}`, 'Clave Variada (4 símbolos)', 'Clave Segura', 1);
    state.lockPattern = [];
  } else {
    const msg = 'Intenta usar al menos 3 símbolos distintos para que tu clave sea más difícil de adivinar.';
    setOwl(msg, 'Las claves con símbolos variados son más seguras.', false);
    showFeedback('guide', msg);
    addRecord('Guardián del Candado', `Clave: ${patternStr}`, 'Clave Repetitiva', 'Pista de Mejora', 0);
  }
}

function handleDetector(chosenAction) {
  const sc = detectorScenarios[state.detectorIndex % detectorScenarios.length];
  if (chosenAction === sc.safeAction) {
    setOwl(sc.feedbackSafe, '¡Gran trabajo! Pasamos a la siguiente situación.', true);
    showFeedback('safe', sc.feedbackSafe);
    addRecord('Detector de Trampas', sc.badge, chosenAction, 'Decisión Segura', 1);
    state.detectorIndex++;
    setTimeout(() => {
      if (state.activeModule === 'detector') renderWorkspace();
    }, 1600);
  } else {
    setOwl(sc.feedbackGuide, 'Revisemos juntos qué es lo más seguro en esta situación.', false);
    showFeedback('guide', sc.feedbackGuide);
    addRecord('Detector de Trampas', sc.badge, chosenAction, 'Pausa de Aprendizaje', 0);
  }
}

function clearRecords() {
  state.records = [];
  state.stars = 0;
  updateCounters();
  renderRecordsTable();
}

function exportToExcel() {
  if (state.records.length === 0) {
    alert('Primero completa al menos una actividad para generar registros.');
    return;
  }
  const alias = document.getElementById('studentAlias').value.trim() || 'Guardián Sin Nombre';
  const support = document.getElementById('supportLevel').value;
  const context = document.getElementById('sessionContext').value;

  const rowsHtml = state.records.map(r => `
    <tr>
      <td>${escapeHtml(r.time)}</td>
      <td>${escapeHtml(r.alias)}</td>
      <td>${escapeHtml(r.support)}</td>
      <td>${escapeHtml(r.context)}</td>
      <td>${escapeHtml(r.module)}</td>
      <td>${escapeHtml(r.challenge)}</td>
      <td>${escapeHtml(r.action)}</td>
      <td>${escapeHtml(r.outcome)}</td>
      <td>${r.stars}</td>
    </tr>
  `).join('');

  const excelDoc = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="UTF-8" />
      <!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>
      <x:Name>Resultados_OVA</x:Name>
      <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
      </x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
    </head>
    <body>
      <h3>Guardianes de la Red — Reporte de Desempeño (Semillero IDCI / Univ. de Cundinamarca)</h3>
      <p><strong>Estudiante/Alias:</strong> ${escapeHtml(alias)} | <strong>Apoyo DUA:</strong> ${escapeHtml(support)} | <strong>Entorno:</strong> ${escapeHtml(context)} | <strong>Total Estrellas:</strong> ${state.stars}</p>
      <table border="1">
        <thead>
          <tr style="background-color:#102C57;color:#FFFFFF;">
            <th>Hora</th>
            <th>Estudiante</th>
            <th>Tipo de Apoyo</th>
            <th>Entorno</th>
            <th>Módulo</th>
            <th>Reto / Situación</th>
            <th>Acción Elegida</th>
            <th>Resultado</th>
            <th>Estrellas</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob([excelDoc], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = alias.replace(/[^a-zA-Z0-9_-]/g, '_');
  link.href = url;
  link.download = `Resultados_Guardianes_de_la_Red_${safeName}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

document.addEventListener('DOMContentLoaded', () => {
  renderWorkspace();
});
