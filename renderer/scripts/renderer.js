const island = document.querySelector('#island');
const extrasPanel = document.querySelector('.extras');
const timerCard = document.querySelector('#timer-card');
const closedStylePicker = document.querySelector('.closed-style-picker');
if (extrasPanel && timerCard && closedStylePicker) closedStylePicker.after(timerCard);
const messagesCard = document.querySelector('#messages-card');
if (extrasPanel && timerCard && messagesCard) {
  const timerNotificationsRow = document.createElement('div');
  timerNotificationsRow.className = 'timer-notifications-row';
  timerCard.before(timerNotificationsRow);
  timerNotificationsRow.append(timerCard, messagesCard);
}

const closedStyleOptions = document.querySelectorAll('.closed-style-option');
const closedStyleNames = ['complete', 'minimal', 'clock'];
function setClosedStyle(style, persist = true) {
  if (!closedStyleNames.includes(style)) style = 'complete';
  island.dataset.closedStyle = style;
  closedStyleOptions.forEach((option) =>
    option.setAttribute('aria-pressed', String(option.dataset.closedStyle === style)),
  );
  if (persist) {
    try {
      localStorage.setItem('ilha-closed-style', style);
    } catch {}
  }
}
closedStyleOptions.forEach((option) =>
  option.addEventListener('click', () => setClosedStyle(option.dataset.closedStyle)),
);
let savedClosedStyle = 'complete';
try {
  savedClosedStyle = localStorage.getItem('ilha-closed-style') || 'complete';
} catch {}
setClosedStyle(savedClosedStyle, false);

const wolfColors = {
  blue: { label: 'Azul', hex: '#2463ff' },
  pink: { label: 'Rosa', hex: '#ff4fc8' },
  purple: { label: 'Roxo', hex: '#9d60f5' },
  'light-blue': { label: 'Azul claro', hex: '#65d8ff' },
  red: { label: 'Vermelho', hex: '#f04452' },
  olive: { label: 'Verde oliva', hex: '#87933b' },
  orange: { label: 'Laranja', hex: '#ff8c42' },
  yellow: { label: 'Amarelo', hex: '#ffd84d' },
  green: { label: 'Verde', hex: '#38c979' },
  turquoise: { label: 'Turquesa', hex: '#20c9b0' },
  cyan: { label: 'Ciano', hex: '#25d9ff' },
  magenta: { label: 'Magenta', hex: '#db4dff' },
};
const wolfColorOptions = document.querySelectorAll('.wolf-color-option');
const customWolfColorInput = document.querySelector('#wolf-custom-color');
function getWolfColorHsl(hex) {
  const value = hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let hue = 0;
  if (delta) {
    if (max === r) hue = 60 * (((g - b) / delta) % 6);
    else if (max === g) hue = 60 * ((b - r) / delta + 2);
    else hue = 60 * ((r - g) / delta + 4);
  }
  if (hue < 0) hue += 360;
  const lightness = (max + min) / 2;
  const saturation = delta ? delta / (1 - Math.abs(2 * lightness - 1)) : 0;
  return { hue, saturation };
}
function setWolfColor(color, persist = true) {
  let namedColor = wolfColors[color] ? color : null;
  const customHex = /^#[\da-f]{6}$/i.test(color) ? color : null;
  if (!namedColor && !customHex) namedColor = 'blue';
  const selectedHex = namedColor ? wolfColors[namedColor].hex : customHex || wolfColors.blue.hex;
  const { hue, saturation } = getWolfColorHsl(selectedHex);
  island.dataset.wolfColor = namedColor || 'custom';
  island.style.setProperty('--wolf-hue', `${(hue - 220 + 360) % 360}deg`);
  island.style.setProperty('--wolf-grayscale', saturation < 0.08 ? '1' : '0');
  island.style.setProperty(
    '--wolf-saturation',
    String(Math.min(1.25, Math.max(0.65, saturation / 0.85))),
  );
  island.style.setProperty('--island-accent', selectedHex);
  island.style.setProperty('--island-accent-soft', `${selectedHex}14`);
  island.style.setProperty('--island-accent-border', `${selectedHex}62`);
  island.style.setProperty('--island-accent-glow', `${selectedHex}3a`);
  island.style.setProperty('--wolf-glow', `${selectedHex}b8`);
  document.querySelector('#wolf-color-current').textContent = namedColor
    ? wolfColors[namedColor].label
    : 'Personalizada';
  customWolfColorInput.value = selectedHex;
  wolfColorOptions.forEach((option) =>
    option.setAttribute(
      'aria-pressed',
      String(
        option.dataset.wolfColor === namedColor ||
          (option.classList.contains('wolf-custom-color') && !namedColor),
      ),
    ),
  );
  if (persist) {
    try {
      localStorage.setItem('ilha-wolf-color', namedColor || selectedHex);
    } catch {}
  }
}
wolfColorOptions.forEach(
  (option) =>
    option.dataset.wolfColor &&
    option.addEventListener('click', () => setWolfColor(option.dataset.wolfColor)),
);
customWolfColorInput.addEventListener('input', (event) => setWolfColor(event.target.value));
let savedWolfColor = 'blue';
try {
  savedWolfColor = localStorage.getItem('ilha-wolf-color') || 'blue';
} catch {}
setWolfColor(savedWolfColor, false);

const wolfAvatars = {
  male: './assets/cyber-wolf-headphones.png',
  female: './assets/cyber-wolf-female-headphones.png',
};
const wolfAvatarOptions = document.querySelectorAll('.wolf-avatar-option');
function setWolfAvatar(avatar, persist = true) {
  if (!Object.hasOwn(wolfAvatars, avatar)) avatar = 'male';
  document.querySelectorAll('.wolf-mascot, .mascot-emergence img').forEach((image) => {
    image.src = wolfAvatars[avatar];
    image.alt = avatar === 'female' ? 'Lobinha cibernética' : 'Lobinho cibernético';
  });
  wolfAvatarOptions.forEach((option) =>
    option.setAttribute('aria-pressed', String(option.dataset.wolfAvatar === avatar)),
  );
  if (persist) {
    try {
      localStorage.setItem('ilha-wolf-avatar', avatar);
    } catch {}
  }
}
wolfAvatarOptions.forEach((option) =>
  option.addEventListener('click', () => setWolfAvatar(option.dataset.wolfAvatar)),
);
let savedWolfAvatar = 'male';
try {
  savedWolfAvatar = localStorage.getItem('ilha-wolf-avatar') || 'male';
} catch {}
setWolfAvatar(savedWolfAvatar, false);

function updateLocalClock() {
  const now = new Date();
  document.querySelector('#local-clock').textContent = now.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  document.querySelector('#local-date').textContent = now.toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}
updateLocalClock();
setInterval(updateLocalClock, 1000);
let expanded = false,
  islandHidden = false,
  spotifyConnected = false,
  polling = null,
  leaveTimer = null,
  autoCollapseTimer = null,
  notificationToastTimer = null,
  notificationToastPending = false,
  autoExpandUntil = 0;
const playback = { position: 0, duration: 0, playing: false, syncedAt: 0 };
const progressFill = document.querySelector('#progress');
const elapsedLabel = document.querySelector('#elapsed'),
  durationLabel = document.querySelector('#duration');
let displayedElapsed = -1,
  displayedDuration = -1;
function formatTime(milliseconds) {
  const total = Math.floor(Math.max(0, milliseconds) / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
function animateProgress() {
  const elapsed = playback.playing ? performance.now() - playback.syncedAt : 0;
  const position = Math.min(playback.duration, playback.position + elapsed);
  const ratio = playback.duration ? position / playback.duration : 0;
  progressFill.style.transform = `scaleX(${ratio})`;
  const elapsedSecond = Math.floor(position / 1000),
    remainingSecond = Math.floor(Math.max(0, playback.duration - position) / 1000);
  if (elapsedSecond !== displayedElapsed) {
    elapsedLabel.textContent = formatTime(position);
    displayedElapsed = elapsedSecond;
  }
  if (remainingSecond !== displayedDuration) {
    durationLabel.textContent = playback.duration
      ? `-${formatTime(Math.max(0, playback.duration - position))}`
      : '0:00';
    displayedDuration = remainingSecond;
  }
  requestAnimationFrame(animateProgress);
}
requestAnimationFrame(animateProgress);
let expandToken = 0;
let mascotMoodTimer = null;
function reactMascotToEvent(mood) {
  island.dataset.mascotMood = mood;
  clearTimeout(mascotMoodTimer);
  mascotMoodTimer = setTimeout(() => delete island.dataset.mascotMood, 1500);
}

function setExpanded(value, force = false) {
  if (islandHidden) return;
  const next = Boolean(value);
  if (next === expanded && !(force && next && !island.classList.contains('expanded'))) return;
  expanded = next;
  if (next) {
    // Primeiro a janela cresce (instantâneo), depois a animação CSS começa.
    const token = ++expandToken;
    const start = () => {
      if (expanded && token === expandToken) island.classList.add('expanded');
    };
    Promise.resolve(window.ilha?.setExpanded(true)).then(start, start);
  } else {
    expandToken++;
    island.classList.remove('expanded');
    window.ilha?.setExpanded(false);
  }
}
function hideIsland() {
  islandHidden = true;
  expanded = false;
  clearTimeout(leaveTimer);
  clearTimeout(autoCollapseTimer);
  clearTimeout(notificationToastTimer);
  hideMascotToast();
  autoExpandUntil = 0;
  document.querySelector('#timer-message').hidden = true;
  island.classList.remove('expanded');
  island.classList.add('hidden-handle');
  window.ilha?.hideIsland();
}
function hideMascotToast() {
  const toast = document.querySelector('#mascot-toast');
  if (!toast) return;
  toast.hidden = true;
  island.classList.remove('mascot-speaking');
  window.ilha?.setMascotToast(false);
}
function showStartupGreeting() {
  if (islandHidden || notificationToastPending) return;
  const hour = new Date().getHours();
  const greeting =
    hour >= 5 && hour < 12
      ? 'Bom dia, tudo bem?'
      : hour >= 12 && hour < 18
        ? 'Boa tarde, tudo bem?'
        : 'Boa noite, tudo bem?';
  const toast = document.querySelector('#mascot-toast');
  document.querySelector('#mascot-toast-source').textContent = 'Lobinho';
  document.querySelector('#mascot-toast-detail').textContent = greeting;
  toast.hidden = false;
  Promise.resolve(window.ilha?.setMascotToast(true)).then(() => {
    if (!toast.hidden) island.classList.add('mascot-speaking');
  });
  setTimeout(hideMascotToast, 3000);
}
function restoreIsland(expandAfterRestore = true) {
  islandHidden = false;
  island.classList.remove('hidden-handle');
  window.ilha?.restoreIsland();
  if (expandAfterRestore) setExpanded(true);
}
document.querySelector('#hide-island').addEventListener('click', (event) => {
  event.stopPropagation();
  hideIsland();
});
document.querySelector('#quit-app').addEventListener('click', (event) => {
  event.stopPropagation();
  window.ilha?.quitApp();
});
document.querySelector('#restore-island').addEventListener('click', (event) => {
  event.stopPropagation();
  restoreIsland();
});
function getAppIcon(source) {
  const s = (source || '').toLowerCase();
  if (s.includes('whatsapp')) {
    return { emoji: '💬', color: '#25D366', label: 'WhatsApp' };
  }
  if (s.includes('gmail') || s.includes('opera')) {
    return { emoji: '✉', color: '#EA4335', label: 'Gmail' };
  }
  return { emoji: '🔔', color: '#888', label: source };
}

function showTimedAlert(title, body, source = 'Temporizador', showSystemNotification = true) {
  const returnToHiddenState = islandHidden;
  const banner = document.querySelector('#attention-banner');
  const isTimerAlert = source.toLowerCase().includes('temporizador');
  reactMascotToEvent(isTimerAlert ? 'celebrate' : 'attention');
  clearTimeout(autoCollapseTimer);
  clearTimeout(notificationToastTimer);
  hideMascotToast();
  notificationToastPending = false;

  // Ícone do app
  const appInfo = getAppIcon(source);
  const iconEl = document.querySelector('#attention-app-icon');
  iconEl.textContent = appInfo.emoji;
  iconEl.style.background = appInfo.color;

  // Título claro do pop-up, aplicativo de origem e conteúdo
  document.querySelector('#attention-kind').textContent = isTimerAlert
    ? 'Aviso do temporizador'
    : 'Nova mensagem';
  const sourceLabel = document.querySelector('#attention-source');
  sourceLabel.textContent = appInfo.label;
  sourceLabel.hidden = isTimerAlert;

  // Horário da notificação
  const now = new Date();
  document.querySelector('#attention-time').textContent = now.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  // title = remetente (ex: "João Silva"), body = mensagem
  document.querySelector('#attention-title').textContent = title;
  document.querySelector('#attention-body').textContent = body;

  banner.hidden = isTimerAlert;
  const message = document.querySelector('#timer-message');
  message.hidden = true;
  if (islandHidden) restoreIsland(false);

  const expandWithAlert = () => {
    clearTimeout(notificationToastTimer);
    notificationToastPending = false;
    hideMascotToast();
    autoExpandUntil = Date.now() + 8000;
    setExpanded(true, true);
    if (showSystemNotification) window.ilha?.notify(title, body);
    autoCollapseTimer = setTimeout(() => {
      autoExpandUntil = 0;
      banner.hidden = true;
      message.hidden = true;
      if (returnToHiddenState) hideIsland();
      else setExpanded(false);
    }, 8000);
  };

  const wasExpanded = expanded;
  setExpanded(false);
  notificationToastPending = true;
  const showWolfToast = () => {
    const toast = document.querySelector('#mascot-toast');
    document.querySelector('#mascot-toast-source').textContent = isTimerAlert
      ? 'Temporizador'
      : appInfo.label;
    document.querySelector('#mascot-toast-detail').textContent = isTimerAlert
      ? 'Seu tempo terminou!'
      : [title, body].filter(Boolean).join(' · ');
    toast.hidden = false;
    Promise.resolve(window.ilha?.setMascotToast(true)).then(() => {
      if (!toast.hidden) island.classList.add('mascot-speaking');
    });
    notificationToastTimer = setTimeout(expandWithAlert, 3000);
  };
  if (wasExpanded) notificationToastTimer = setTimeout(showWolfToast, 650);
  else showWolfToast();
}
const gmailNotificationToggle = document.querySelector('#notify-gmail'),
  whatsappNotificationToggle = document.querySelector('#notify-whatsapp'),
  messageStatus = document.querySelector('#messages-status');
function renderNotificationStatus(status, detail = '') {
  const messages = {
    disabled: 'Alertas desativados.',
    starting: 'Iniciando a leitura de notificações…',
    allowed: 'Permissão ativa. Aguardando novos avisos.',
    reading: 'Pronto. Aguardando novas mensagens do WhatsApp e do Gmail.',
    'permission-required': 'Autorize o acesso na janela do Windows.',
    'permission-denied': 'A permissão foi negada. Tente autorizar novamente.',
    'package-required': 'Instale a versão MSIX da Ilha para ativar esse recurso.',
    'bridge-missing': 'A ponte nativa ainda não foi compilada.',
    stopped: 'Leitura de notificações encerrada.',
    'select-source': 'Marque Gmail ou WhatsApp primeiro.',
    error: 'Falha ao iniciar as notificações.',
  };
  const label = messages[status] || detail || 'Não foi possível acessar as notificações.';
  messageStatus.textContent = detail && status === 'error' ? `${label} ${detail}` : label;
  messageStatus.title = detail || label;
  messageStatus.classList.toggle(
    'error',
    ['error', 'permission-denied', 'package-required', 'bridge-missing'].includes(status),
  );
  document.querySelector('#messages-preview-state').textContent =
    status === 'allowed' || status === 'reading'
      ? 'Ativas'
      : status === 'disabled'
        ? 'Desativadas'
        : 'Configurar';
}
async function saveNotificationChoices() {
  const preferences = await window.ilha.configureNotifications({
    gmail: gmailNotificationToggle.checked,
    whatsapp: whatsappNotificationToggle.checked,
  });
  document.querySelector('#messages-preview-state').textContent =
    preferences.gmail || preferences.whatsapp ? 'Selecionadas' : 'Desativadas';
  if (!preferences.gmail && !preferences.whatsapp) renderNotificationStatus('disabled');
}
gmailNotificationToggle.addEventListener('change', () =>
  saveNotificationChoices().catch((error) => renderNotificationStatus('error', error.message)),
);
whatsappNotificationToggle.addEventListener('change', () =>
  saveNotificationChoices().catch((error) => renderNotificationStatus('error', error.message)),
);
document.querySelector('#activate-notifications').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    await saveNotificationChoices();
    const result = await window.ilha.activateNotifications();
    renderNotificationStatus(result.status);
  } catch (error) {
    renderNotificationStatus('error', error.message);
  } finally {
    button.disabled = false;
  }
});
window.ilha.onNotificationStatus(({ status, detail }) => renderNotificationStatus(status, detail));
document.querySelector('#messages-head').addEventListener('click', (event) => {
  const card = document.querySelector('#messages-card');
  const open = card.dataset.open !== 'true';
  card.dataset.open = String(open);
  event.currentTarget.setAttribute('aria-expanded', String(open));
});
const inboxItems = [];
const inboxEl = document.querySelector('#inbox'),
  inboxList = document.querySelector('#inbox-list'),
  inboxCount = document.querySelector('#inbox-count'),
  inboxBody = document.querySelector('#inbox-body'),
  inboxToggle = document.querySelector('#inbox-toggle'),
  inboxEmpty = document.querySelector('#inbox-empty');
inboxToggle.addEventListener('click', () => {
  inboxBody.hidden = !inboxBody.hidden;
  inboxToggle.setAttribute('aria-expanded', String(!inboxBody.hidden));
});
function renderInbox() {
  const unread = inboxItems.filter((item) => !item.read);
  inboxCount.textContent = `Ver mensagens não lidas (${unread.length})`;
  inboxEmpty.textContent = inboxItems.length ? 'Tudo lido.' : 'Nenhuma mensagem ainda.';
  inboxEmpty.hidden = unread.length > 0;
  const badge = document.querySelector('#messages-badge');
  badge.textContent = String(unread.length);
  badge.hidden = unread.length === 0;
  const compactBadge = document.querySelector('#compact-notification-count');
  compactBadge.textContent = unread.length > 9 ? '9+' : String(unread.length);
  compactBadge.hidden = unread.length === 0;
  document.querySelector('.compact-notification-indicator').title = unread.length
    ? `${unread.length} notificações não lidas`
    : 'Notificações';
  inboxList.replaceChildren(
    ...inboxItems
      .filter((item) => !item.read)
      .slice(0, 12)
      .map((item) => {
        const li = document.createElement('li');
        li.className = item.read ? 'read' : '';
        const head = document.createElement('strong');
        head.textContent = `${getAppIcon(item.source).emoji} ${item.title}`;
        const text = document.createElement('span');
        text.textContent = item.body;
        const time = document.createElement('small');
        time.textContent = item.time;
        const foot = document.createElement('div');
        foot.className = 'inbox-foot';
        foot.append(time);
        if (!item.read) {
          const mark = document.createElement('button');
          mark.type = 'button';
          mark.className = 'inbox-mark';
          mark.textContent = '✓ lida';
          mark.title = 'Marcar como lida';
          mark.addEventListener('click', () => {
            item.read = true;
            renderInbox();
          });
          foot.append(mark);
        }
        li.append(head, text, foot);
        return li;
      }),
  );
}
renderInbox();
window.ilha.onNotification(({ source, title, body, backlog }) => {
  inboxItems.unshift({
    source: source || 'Notificação',
    title: title || 'Nova mensagem',
    body: body || '',
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    read: false,
  });
  inboxItems.length = Math.min(inboxItems.length, 30);
  renderInbox();
  if (backlog) return;
  showTimedAlert(title || 'Nova mensagem', body || '', source || 'Notificação', false);
});
window.ilha
  .notificationSettings()
  .then((settings) => {
    gmailNotificationToggle.checked = settings.gmail;
    whatsappNotificationToggle.checked = settings.whatsapp;
    renderNotificationStatus(settings.status);
  })
  .catch((error) => renderNotificationStatus('error', error.message));
island.addEventListener('mouseenter', () => {
  if (islandHidden || notificationToastPending) return;
  clearTimeout(leaveTimer);
  setExpanded(true);
});
island.addEventListener('mouseleave', () => {
  if (islandHidden) return;
  clearTimeout(leaveTimer);
  if (Date.now() >= autoExpandUntil) leaveTimer = setTimeout(() => setExpanded(false), 180);
});

const timerReadout = document.querySelector('#timer-readout'),
  timerMinutes = document.querySelector('#timer-minutes'),
  timerSeconds = document.querySelector('#timer-seconds'),
  timerStart = document.querySelector('#timer-start');
let timerRemaining = 0,
  timerDeadline = 0,
  timerInterval = null,
  timerActive = false,
  timerPaused = false;
function selectedTimerDuration() {
  const minutes = Math.min(1440, Math.max(0, Math.floor(Number(timerMinutes.value) || 0)));
  const seconds = Math.min(59, Math.max(0, Math.floor(Number(timerSeconds.value) || 0)));
  timerMinutes.value = minutes;
  timerSeconds.value = seconds;
  return (minutes * 60 + seconds) * 1000;
}
function renderTimer() {
  const seconds = Math.ceil(Math.max(0, timerRemaining) / 1000),
    minutes = Math.floor(seconds / 60),
    remainder = String(seconds % 60).padStart(2, '0');
  timerReadout.textContent =
    minutes >= 60
      ? `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}:${remainder}`
      : `${minutes}:${remainder}`;
}
function finishTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerRemaining = 0;
  timerActive = false;
  timerPaused = false;
  renderTimer();
  timerStart.textContent = 'Iniciar';
  timerMinutes.disabled = false;
  timerSeconds.disabled = false;
  document.querySelector('#timer-state').textContent = 'Finalizado';
  showTimedAlert(
    'Temporizador concluído',
    'Seu tempo terminou. Faça uma pausa.',
    'Temporizador',
    false,
  );
}
function updateTimer() {
  timerRemaining = Math.max(0, timerDeadline - Date.now());
  renderTimer();
  if (timerRemaining <= 0) finishTimer();
}
function updateSelectedDuration() {
  if (timerInterval) return;
  timerActive = false;
  timerPaused = false;
  timerRemaining = selectedTimerDuration();
  timerStart.textContent = 'Iniciar';
  document.querySelector('#timer-state').textContent = 'Pronto';
  document.querySelector('#timer-message').hidden = true;
  renderTimer();
}
timerMinutes.addEventListener('change', updateSelectedDuration);
timerSeconds.addEventListener('change', updateSelectedDuration);
timerStart.addEventListener('click', () => {
  if (timerInterval) {
    timerRemaining = Math.max(0, timerDeadline - Date.now());
    clearInterval(timerInterval);
    timerInterval = null;
    timerPaused = true;
    timerStart.textContent = 'Continuar';
    timerMinutes.disabled = false;
    timerSeconds.disabled = false;
    document.querySelector('#timer-state').textContent = 'Pausado';
    renderTimer();
    return;
  }
  if (!timerActive || timerRemaining <= 0) timerRemaining = selectedTimerDuration();
  if (timerRemaining <= 0) {
    document.querySelector('#timer-state').textContent = 'Defina o tempo';
    const message = document.querySelector('#timer-message');
    message.textContent = 'Escolha os minutos e/ou segundos antes de iniciar.';
    message.hidden = false;
    return;
  }
  timerPaused = false;
  timerActive = true;
  timerDeadline = Date.now() + timerRemaining;
  timerInterval = setInterval(updateTimer, 250);
  timerStart.textContent = 'Pausar';
  timerMinutes.disabled = true;
  timerSeconds.disabled = true;
  document.querySelector('#timer-state').textContent = 'Em andamento';
  document.querySelector('#timer-message').hidden = true;
  updateTimer();
});
document.querySelector('#timer-reset').addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerActive = false;
  timerPaused = false;
  timerMinutes.value = 0;
  timerSeconds.value = 0;
  timerRemaining = 0;
  timerStart.textContent = 'Iniciar';
  timerMinutes.disabled = false;
  timerSeconds.disabled = false;
  document.querySelector('#timer-state').textContent = 'Pronto';
  document.querySelector('#timer-message').hidden = true;
  clearTimeout(autoCollapseTimer);
  autoExpandUntil = 0;
  renderTimer();
});
renderTimer();

const status = document.querySelector('#spotify-status');
function showStatus(message, error = false) {
  status.textContent = message;
  status.classList.toggle('error', error);
}
const spotifyChip = document.querySelector('#spotify-chip');
const spotifyCard = document.querySelector('#spotify-card');
let spotifyCardOpen = false;
function setSpotifyChip(state) {
  const labels = { connected: 'Conectado', disconnected: 'Desconectado', offline: 'Offline' };
  spotifyChip.dataset.state = state;
  document.querySelector('#spotify-chip-label').textContent = labels[state];
  spotifyChip.setAttribute('aria-label', `Spotify: ${labels[state].toLowerCase()}`);
}
function updateSpotifyCard() {
  // Conectado: o cartão fica escondido (só o selo ao lado do título). Desconectado: aparece para conectar.
  spotifyCard.hidden = spotifyConnected && !spotifyCardOpen;
}
spotifyChip.addEventListener('click', (event) => {
  event.stopPropagation();
  if (!spotifyConnected) {
    document.querySelector('#client-id').focus();
    return;
  }
  spotifyCardOpen = !spotifyCardOpen;
  updateSpotifyCard();
});
function setSpotifyConnected(value) {
  spotifyConnected = value;
  if (!value) spotifyCardOpen = false;
  setSpotifyChip(value ? 'connected' : 'disconnected');
  updateSpotifyCard();
  const preview = document.querySelector('#spotify-preview');
  preview.style.display = value ? 'block' : 'none';
  document.querySelector('#connect-form').style.display = value ? 'none' : 'flex';
  document.querySelector('#setup-help').style.display = value ? 'none' : 'block';
  document.querySelector('#connected-badge').style.display = value ? 'inline' : 'none';
  document.querySelector('#disconnect').style.display = value ? 'block' : 'none';
  document.querySelector('#spotify-details').hidden = value;
  if (value) {
    if (!polling) {
      refreshTrack();
      polling = setInterval(refreshTrack, 5000);
    }
  } else {
    clearInterval(polling);
    polling = null;
    playback.position = 0;
    playback.duration = 0;
    playback.playing = false;
    progressFill.style.transform = 'scaleX(0)';
    document.querySelector('#title').textContent = 'Spotify';
    document.querySelector('#artist').textContent = 'Conecte sua conta para começar';
    document.querySelector('#cover').style.backgroundImage = '';
    document.querySelector('#cover').textContent = '♫';
    const toggle = document.querySelector('#play-toggle');
    toggle.textContent = '▶';
    toggle.setAttribute('aria-label', 'Reproduzir');
    toggle.title = 'Reproduzir';
  }
}
async function refreshTrack() {
  if (!spotifyConnected) return;
  try {
    const track = await window.ilha.spotifyCurrent();
    if (!track) return;
    document.querySelector('#title').textContent = track.title;
    document.querySelector('#artist').textContent = track.artist;
    document.querySelector('#cover').textContent = track.image ? '' : '♫';
    document.querySelector('#cover').style.backgroundImage = track.image
      ? `url("${track.image}")`
      : '';
    playback.position = track.progressMs;
    playback.duration = track.durationMs;
    playback.playing = track.isPlaying;
    playback.syncedAt = performance.now();
    const toggle = document.querySelector('#play-toggle');
    toggle.textContent = track.isPlaying ? '❚❚' : '▶';
    toggle.setAttribute('aria-label', track.isPlaying ? 'Pausar' : 'Reproduzir');
    toggle.title = track.isPlaying ? 'Pausar' : 'Reproduzir';
    setSpotifyChip('connected');
    showStatus('');
  } catch (error) {
    if (/fetch failed|network|timeout|ECONN|ENOTFOUND|EAI_AGAIN/i.test(String(error.message)))
      setSpotifyChip('offline');
    showStatus(error.message, true);
  }
}
async function spotifyCommand(action, buttonId = action) {
  if (!spotifyConnected) {
    setExpanded(true);
    showStatus('Conecte sua conta Spotify para usar os controles.');
    return;
  }
  const button = document.querySelector('#' + buttonId);
  if (button) button.disabled = true;
  try {
    await window.ilha.spotifyControl(action);
    await new Promise((resolve) => setTimeout(resolve, 600));
    await refreshTrack();
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    if (button) button.disabled = false;
  }
}
document
  .querySelector('#play-toggle')
  .addEventListener('click', () =>
    spotifyCommand(playback.playing ? 'pause' : 'play', 'play-toggle'),
  );
document.querySelector('#previous').addEventListener('click', () => spotifyCommand('previous'));
document.querySelector('#next').addEventListener('click', () => spotifyCommand('next'));
document.querySelector('#connect-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = document.querySelector('#connect');
  button.disabled = true;
  button.textContent = 'Aguardando…';
  showStatus('Aprove a conexão do Spotify no navegador.');
  try {
    await window.ilha.spotifyConnect(document.querySelector('#client-id').value);
    setSpotifyConnected(true);
    showStatus('');
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = 'Conectar';
  }
});
document.querySelector('#disconnect').addEventListener('click', async () => {
  await window.ilha.spotifyDisconnect();
  setSpotifyConnected(false);
  showStatus('Conta desconectada.');
});
window.ilha
  .spotifySettings()
  .then((settings) => {
    document.querySelector('#client-id').value = settings.clientId || '';
    setSpotifyConnected(settings.connected);
  })
  .catch((error) => showStatus(error.message, true));

const weatherCodes = {
  0: 'Céu limpo',
  1: 'Predominantemente limpo',
  2: 'Parcialmente nublado',
  3: 'Nublado',
  45: 'Neblina',
  48: 'Neblina com geada',
  51: 'Garoa fraca',
  53: 'Garoa moderada',
  55: 'Garoa intensa',
  61: 'Chuva fraca',
  63: 'Chuva moderada',
  65: 'Chuva forte',
  71: 'Neve fraca',
  73: 'Neve moderada',
  75: 'Neve forte',
  80: 'Pancadas fracas',
  81: 'Pancadas moderadas',
  82: 'Pancadas fortes',
  95: 'Trovoada',
};
const weatherCacheKey = 'ilha-weather-cache';
let locating = false;
function showWeather(data, fromCache = false) {
  document.querySelector('#temperature').textContent = `${Math.round(data.temperature)}°`;
  document.querySelector('#weather-desc').textContent = `${data.description} · Open-Meteo`;
  document.querySelector('#weather-chip-temp').textContent = `${Math.round(data.temperature)}°`;
  document.querySelector('#weather-chip-desc').textContent = data.description;
  const when = new Date(data.updatedAt).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const area = data.city || 'localização do dispositivo';
  document.querySelector('#weather-preview-state').textContent =
    data.city || 'Localização do dispositivo';
  document.querySelector('#weather-city').textContent =
    `${fromCache ? 'Última atualização' : 'Atualizado'} às ${when} · ${area}${data.manual ? ' · cidade escolhida' : ''}`;
}
try {
  const cached = JSON.parse(localStorage.getItem(weatherCacheKey) || 'null');
  if (cached && !cached.approximate) showWeather(cached, true);
} catch {}
async function weatherAt(latitude, longitude, location = {}) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude,
    longitude,
    current: 'temperature_2m,weather_code',
    timezone: 'auto',
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error('weather');
  const result = await response.json();
  let city = location.city || '';
  if (!city) {
    try {
      const reverse = new URL('https://geocoding-api.open-meteo.com/v1/reverse');
      reverse.search = new URLSearchParams({
        latitude,
        longitude,
        count: '1',
        language: 'pt',
        format: 'json',
      });
      const geo = await fetch(reverse);
      if (geo.ok) {
        const found = (await geo.json()).results?.[0];
        city = [found?.name, found?.admin1].filter(Boolean).join(', ');
      }
    } catch {}
  }
  const saved = {
    temperature: result.current.temperature_2m,
    description: weatherCodes[result.current.weather_code] || 'Condição atual',
    city,
    manual: Boolean(location.manual),
    latitude,
    longitude,
    updatedAt: Date.now(),
  };
  localStorage.setItem(weatherCacheKey, JSON.stringify(saved));
  showWeather(saved);
}
function updateWeather() {
  if (locating) return;
  const city = document.querySelector('#weather-city');
  locating = true;
  if (document.querySelector('#temperature').textContent === '--°')
    city.textContent = 'Obtendo a localização e o clima…';
  const fail = () => {
    let cachedCity = null;
    try {
      cachedCity = JSON.parse(localStorage.getItem('ilha-manual-city') || 'null');
    } catch {}
    if (cachedCity) {
      weatherAt(cachedCity.latitude, cachedCity.longitude, {
        city: cachedCity.city,
        manual: true,
      }).catch(() => {
        city.textContent = 'Não consegui atualizar o clima. Verifique sua conexão.';
      });
    } else {
      city.textContent =
        'Localização precisa indisponível. Ative a localização do Windows ou escolha sua cidade abaixo.';
      document.querySelector('#weather-preview-state').textContent = 'Defina sua cidade';
    }
    document.querySelector('#city-form').classList.toggle('visible', !cachedCity);
    locating = false;
  };
  if (!navigator.geolocation) {
    fail();
    return;
  }
  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      try {
        if (coords.accuracy > 10000) throw new Error('low-accuracy');
        await weatherAt(coords.latitude, coords.longitude);
        document.querySelector('#city-form').classList.remove('visible');
      } catch {
        fail();
        return;
      }
      locating = false;
    },
    fail,
    { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 },
  );
}
document.querySelector('#city-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = document.querySelector('#city-input'),
    button = event.currentTarget.querySelector('button'),
    query = input.value.trim();
  if (!query) return;
  button.disabled = true;
  button.textContent = 'Buscando…';
  document.querySelector('#weather-city').textContent = 'Procurando essa cidade…';
  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.search = new URLSearchParams({ name: query, count: '1', language: 'pt', format: 'json' });
    const response = await fetch(url);
    if (!response.ok) throw new Error();
    const result = await response.json(),
      place = result.results?.[0];
    if (!place) throw new Error();
    const selected = {
      latitude: place.latitude,
      longitude: place.longitude,
      city: [place.name, place.admin1].filter(Boolean).join(', '),
    };
    localStorage.setItem('ilha-manual-city', JSON.stringify(selected));
    await weatherAt(selected.latitude, selected.longitude, { city: selected.city, manual: true });
    document.querySelector('#city-form').classList.remove('visible');
  } catch {
    document.querySelector('#weather-city').textContent =
      'Não encontrei essa cidade. Tente incluir o estado.';
  } finally {
    button.disabled = false;
    button.textContent = 'Buscar cidade';
  }
});
setTimeout(showStartupGreeting, 1200);
updateWeather();
setInterval(updateWeather, 30 * 60 * 1000);
