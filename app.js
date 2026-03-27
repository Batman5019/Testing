/* =============================================
   NOTEVIEW — app.js
   ============================================= */

// ── STATE ──────────────────────────────────────
const state = {
  username: 'User',
  status: 'online',
  activeServer: null,
  activeChannel: null,
  inCall: false,
  micMuted: false,
  camOff: false,
  screenSharing: false,
  membersOpen: true,
  servers: [
    {
      id: 's1', name: 'Golden Lounge', icon: '🎵',
      textChannels: ['general', 'announcements', 'off-topic'],
      voiceChannels: ['lounge', 'gaming', 'study-hall'],
      messages: { general: [], announcements: [], 'off-topic': [] },
      members: [
        { name: 'AuroraNight', status: 'online' },
        { name: 'CryptoWave', status: 'online' },
        { name: 'NovaStar', status: 'idle' },
        { name: 'ZeroX', status: 'dnd' },
        { name: 'PhantomFox', status: 'offline' },
      ]
    },
    {
      id: 's2', name: 'Dev Hub', icon: '💻',
      textChannels: ['code-review', 'bugs', 'releases'],
      voiceChannels: ['standup', 'pair-coding'],
      messages: { 'code-review': [], bugs: [], releases: [] },
      members: [
        { name: 'ByteSmith', status: 'online' },
        { name: 'NullPtr', status: 'idle' },
        { name: 'GitGhost', status: 'offline' },
      ]
    },
    {
      id: 's3', name: 'Art Studio', icon: '🎨',
      textChannels: ['showcase', 'feedback', 'resources'],
      voiceChannels: ['crit-session'],
      messages: { showcase: [], feedback: [], resources: [] },
      members: [
        { name: 'CanvasQueen', status: 'online' },
        { name: 'InkDrifter', status: 'dnd' },
        { name: 'SketchBot', status: 'offline' },
      ]
    }
  ]
};

// ── DOM REFS ────────────────────────────────────
const $ = id => document.getElementById(id);

const splashScreen      = $('splash-screen');
const usernameInput     = $('username-input');
const enterBtn          = $('enter-btn');
const app               = $('app');

const serverList        = $('server-list');
const addServerBtn      = $('add-server-btn');
const serverHeaderName  = $('server-header-name');
const textChannelList   = $('text-channels');
const voiceChannelList  = $('voice-channels');
const userAvatarMini    = $('user-avatar-mini');
const userPanelAvatar   = $('user-panel-avatar');
const userPanelName     = $('user-panel-name');
const userPanelStatus   = $('user-panel-status');
const statusDot         = $('status-dot');
const muteBtn           = $('mute-btn');
const deafenBtn         = $('deafen-btn');

const chatView          = $('chat-view');
const callView          = $('call-view');
const activeChannelName = $('active-channel-name');
const welcomeChannelName= $('welcome-channel-name');
const messagesContainer = $('messages-container');
const msgInput          = $('msg-input');
const sendBtn           = $('send-btn');
const callTitle         = $('call-title');

const callBtn           = $('call-btn');
const videoBtn          = $('video-btn');
const screenBtn         = $('screen-btn');
const membersBtn        = $('members-btn');

const toggleMic         = $('toggle-mic');
const toggleCam         = $('toggle-cam');
const toggleScreen      = $('toggle-screen');
const endCallBtn        = $('end-call-btn');
const callParticipants  = $('call-participants');

const membersOnlineList = $('members-online-list');
const membersOfflineList= $('members-offline-list');
const onlineCount       = $('online-count');
const offlineCount      = $('offline-count');

// Modals
const createServerModal = $('create-server-modal');
const statusModal       = $('status-modal');
const settingsModal     = $('settings-modal');

// ── SPLASH / LOGIN ──────────────────────────────
enterBtn.addEventListener('click', handleEnter);
usernameInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleEnter(); });

function handleEnter() {
  const name = usernameInput.value.trim();
  if (!name) { usernameInput.focus(); shake(usernameInput); return; }
  state.username = name;
  splashScreen.classList.add('fade-out');
  setTimeout(() => {
    splashScreen.classList.remove('active');
    app.classList.remove('hidden');
    initApp();
  }, 500);
}

function shake(el) {
  el.style.animation = 'none';
  el.style.transform = 'translateX(-6px)';
  el.style.borderColor = 'var(--danger)';
  setTimeout(() => { el.style.transform = 'translateX(6px)'; }, 80);
  setTimeout(() => { el.style.transform = 'translateX(0)'; el.style.borderColor = ''; }, 160);
}

// ── INIT ────────────────────────────────────────
function initApp() {
  updateUserUI();
  renderServerRail();
  selectServer(state.servers[0].id);

  // Seed some demo messages
  const s = state.servers[0];
  addMessage(s.id, 'general', 'AuroraNight', 'Welcome to NoteView! 🎉', Date.now() - 120000);
  addMessage(s.id, 'general', 'CryptoWave', 'This gold theme is absolutely fire 🔥', Date.now() - 90000);
  addMessage(s.id, 'general', 'NovaStar', 'Agreed, finally a platform with style!', Date.now() - 60000);
}

// ── SERVER RAIL ─────────────────────────────────
function renderServerRail() {
  serverList.innerHTML = '';
  state.servers.forEach(srv => {
    const el = document.createElement('div');
    el.className = 'server-item' + (state.activeServer === srv.id ? ' active' : '');
    el.dataset.id = srv.id;
    el.innerHTML = `<span>${srv.icon}</span><div class="server-tooltip">${srv.name}</div>`;
    el.addEventListener('click', () => selectServer(srv.id));
    serverList.appendChild(el);
  });
}

function selectServer(id) {
  state.activeServer = id;
  const srv = getServer(id);

  // Update rail active state
  document.querySelectorAll('.server-item').forEach(el => {
    el.classList.toggle('active', el.dataset.id === id);
  });

  serverHeaderName.textContent = srv.name;

  // Render channels
  renderChannels(srv);

  // Auto-select first text channel
  if (srv.textChannels.length) {
    selectTextChannel(srv.textChannels[0]);
  }

  // Render members
  renderMembers(srv);
}

function renderChannels(srv) {
  textChannelList.innerHTML = '';
  srv.textChannels.forEach(ch => {
    const li = document.createElement('li');
    li.className = 'channel-item' + (state.activeChannel === ch ? ' active' : '');
    li.dataset.ch = ch;
    li.innerHTML = `
      <span class="ch-icon">#</span>
      <span>${ch}</span>
      <div class="ch-actions">
        <button class="ch-action-btn" title="Settings">⚙</button>
        <button class="ch-action-btn" title="Invite">+</button>
      </div>`;
    li.addEventListener('click', () => selectTextChannel(ch));
    textChannelList.appendChild(li);
  });

  voiceChannelList.innerHTML = '';
  srv.voiceChannels.forEach(ch => {
    const li = document.createElement('li');
    li.className = 'channel-item';
    li.dataset.ch = ch;
    li.innerHTML = `
      <span class="ch-icon">🔊</span>
      <span>${ch}</span>
      <div class="ch-actions">
        <button class="ch-action-btn" title="Join">▶</button>
      </div>`;
    li.addEventListener('click', () => startVoiceCall(ch));
    voiceChannelList.appendChild(li);
  });
}

// ── TEXT CHANNEL ────────────────────────────────
function selectTextChannel(ch) {
  state.activeChannel = ch;
  showView('chat');

  // Update sidebar active
  document.querySelectorAll('#text-channels .channel-item').forEach(el => {
    el.classList.toggle('active', el.dataset.ch === ch);
  });

  activeChannelName.textContent = ch;
  welcomeChannelName.textContent = ch;
  msgInput.placeholder = `Message #${ch}`;

  renderMessages();
  setTimeout(() => scrollToBottom(), 50);
}

function renderMessages() {
  messagesContainer.innerHTML = '';
  const srv = getServer(state.activeServer);
  if (!srv) return;
  const msgs = srv.messages[state.activeChannel] || [];

  let lastDate = null;
  let lastAuthor = null;

  msgs.forEach(msg => {
    const date = new Date(msg.ts).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    if (date !== lastDate) {
      const div = document.createElement('div');
      div.className = 'date-divider';
      div.textContent = date;
      messagesContainer.appendChild(div);
      lastDate = date;
      lastAuthor = null;
    }

    const isSelf = msg.author === state.username;
    const showAvatar = msg.author !== lastAuthor;
    lastAuthor = msg.author;

    const group = document.createElement('div');
    group.className = 'message-group';

    const timeStr = new Date(msg.ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    if (showAvatar) {
      group.innerHTML = `
        <div class="msg-avatar ${isSelf ? 'self' : ''}">${msg.author[0].toUpperCase()}</div>
        <div class="msg-content">
          <div class="msg-header">
            <span class="msg-author ${isSelf ? 'self' : ''}">${msg.author}</span>
            <span class="msg-time">${timeStr}</span>
          </div>
          <div class="msg-text">${escapeHtml(msg.text)}</div>
        </div>`;
    } else {
      group.innerHTML = `
        <div style="width:40px;flex-shrink:0"></div>
        <div class="msg-content">
          <div class="msg-text">${escapeHtml(msg.text)}</div>
        </div>`;
    }
    messagesContainer.appendChild(group);
  });
}

function addMessage(serverId, channel, author, text, ts = Date.now()) {
  const srv = getServer(serverId);
  if (!srv || !srv.messages[channel]) return;
  srv.messages[channel].push({ author, text, ts });
  if (state.activeServer === serverId && state.activeChannel === channel) {
    renderMessages();
    setTimeout(() => scrollToBottom(), 30);
  }
}

sendBtn.addEventListener('click', sendMessage);
msgInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } });

function sendMessage() {
  const text = msgInput.value.trim();
  if (!text) return;
  msgInput.value = '';
  addMessage(state.activeServer, state.activeChannel, state.username, text);
}

// ── CALL / VOICE ────────────────────────────────
function startVoiceCall(ch, video = false) {
  state.inCall = true;
  state.camOff = !video;
  showView('call');
  callTitle.textContent = `${video ? 'Video' : 'Voice'} Channel — #${ch}`;
  renderCallParticipants(ch);
  showToast(`Joined #${ch}`, 'success');
}

function renderCallParticipants(ch) {
  const srv = getServer(state.activeServer);
  const participants = [
    { name: state.username, self: true, speaking: true },
    ...srv.members.filter(m => m.status === 'online').slice(0, 3).map(m => ({ name: m.name, self: false }))
  ];

  callParticipants.innerHTML = '';
  participants.forEach(p => {
    const tile = document.createElement('div');
    tile.className = 'participant-tile' + (p.speaking ? ' speaking' : '');
    tile.innerHTML = `
      <div class="pt-avatar">${p.name[0].toUpperCase()}</div>
      <div class="pt-name">${p.name}${p.self ? ' (you)' : ''}</div>
      <div class="pt-mic-status">🎤</div>`;
    callParticipants.appendChild(tile);
  });
}

callBtn.addEventListener('click', () => {
  if (state.activeChannel) startVoiceCall(state.activeChannel, false);
});
videoBtn.addEventListener('click', () => {
  if (state.activeChannel) startVoiceCall(state.activeChannel, true);
});
screenBtn.addEventListener('click', () => {
  showToast('Screen share started', 'success');
  screenBtn.classList.toggle('active');
});

endCallBtn.addEventListener('click', () => {
  state.inCall = false;
  showView('chat');
  showToast('Call ended');
});

toggleMic.addEventListener('click', () => {
  state.micMuted = !state.micMuted;
  toggleMic.classList.toggle('active', !state.micMuted);
  showToast(state.micMuted ? 'Microphone muted' : 'Microphone on');
});
toggleCam.addEventListener('click', () => {
  state.camOff = !state.camOff;
  toggleCam.classList.toggle('active', !state.camOff);
  showToast(state.camOff ? 'Camera off' : 'Camera on');
});
toggleScreen.addEventListener('click', () => {
  state.screenSharing = !state.screenSharing;
  toggleScreen.classList.toggle('active', state.screenSharing);
  showToast(state.screenSharing ? 'Screen sharing started' : 'Screen sharing stopped');
});

// ── MEMBERS SIDEBAR ──────────────────────────────
membersBtn.addEventListener('click', () => {
  state.membersOpen = !state.membersOpen;
  app.classList.toggle('members-hidden', !state.membersOpen);
  membersBtn.classList.toggle('active', state.membersOpen);
});

function renderMembers(srv) {
  membersOnlineList.innerHTML = '';
  membersOfflineList.innerHTML = '';
  let online = 0, offline = 0;

  srv.members.forEach(m => {
    const li = document.createElement('li');
    li.className = 'member-item';
    const statusClass = m.status === 'offline' ? 'offline' : (m.status === 'idle' ? 'idle' : (m.status === 'dnd' ? 'dnd' : ''));
    li.innerHTML = `
      <div class="member-avatar">
        ${m.name[0].toUpperCase()}
        <div class="member-status-dot ${statusClass}"></div>
      </div>
      <span class="member-name">${m.name}</span>`;

    if (m.status === 'offline') {
      membersOfflineList.appendChild(li);
      offline++;
    } else {
      membersOnlineList.appendChild(li);
      online++;
    }
  });

  // Add self
  const selfLi = document.createElement('li');
  selfLi.className = 'member-item';
  selfLi.innerHTML = `
    <div class="member-avatar" style="border:1.5px solid var(--gold)">
      ${state.username[0].toUpperCase()}
      <div class="member-status-dot ${state.status === 'invisible' ? 'offline' : state.status}"></div>
    </div>
    <span class="member-name" style="color:var(--gold)">${state.username} (you)</span>`;
  membersOnlineList.prepend(selfLi);
  onlineCount.textContent = online + 1;
  offlineCount.textContent = offline;
}

// ── USER / STATUS ────────────────────────────────
function updateUserUI() {
  const initial = state.username[0].toUpperCase();
  userAvatarMini.textContent = initial;
  userPanelAvatar.textContent = initial;
  userPanelName.textContent = state.username;

  const statusLabels = { online: '● Online', idle: '● Idle', dnd: '● Do Not Disturb', invisible: '● Invisible' };
  userPanelStatus.textContent = statusLabels[state.status] || '● Online';

  statusDot.className = 'status-dot ' + (state.status !== 'online' ? state.status : '');

  const colors = { online: 'var(--success)', idle: '#f0c040', dnd: 'var(--danger)', invisible: 'var(--text-muted)' };
  userPanelStatus.style.color = colors[state.status] || colors.online;
}

$('status-toggle').addEventListener('click', () => openModal('status-modal'));
$('settings-btn').addEventListener('click', () => {
  $('settings-username').value = state.username;
  openModal('settings-modal');
});

document.querySelectorAll('.status-opt').forEach(btn => {
  btn.addEventListener('click', () => {
    state.status = btn.dataset.status;
    updateUserUI();
    if (state.activeServer) renderMembers(getServer(state.activeServer));
    closeModal('status-modal');
    showToast('Status updated');
  });
});

$('save-profile-btn').addEventListener('click', () => {
  const newName = $('settings-username').value.trim();
  if (newName) {
    state.username = newName;
    updateUserUI();
    if (state.activeServer) renderMembers(getServer(state.activeServer));
    showToast('Profile saved', 'success');
  }
});

// ── CREATE SERVER ────────────────────────────────
addServerBtn.addEventListener('click', () => openModal('create-server-modal'));

$('confirm-create-server').addEventListener('click', () => {
  const name = $('new-server-name').value.trim();
  const icon = $('new-server-icon').value.trim() || '🌟';
  if (!name) { shake($('new-server-name')); return; }

  const id = 's' + Date.now();
  const newServer = {
    id, name, icon,
    textChannels: ['general'],
    voiceChannels: ['lounge'],
    messages: { general: [] },
    members: []
  };
  state.servers.push(newServer);
  renderServerRail();
  selectServer(id);
  closeModal('create-server-modal');
  $('new-server-name').value = '';
  $('new-server-icon').value = '';
  showToast(`${name} created!`, 'success');
});

// Add channels
$('add-text-channel').addEventListener('click', () => {
  const srv = getServer(state.activeServer);
  if (!srv) return;
  const name = prompt('Channel name:');
  if (!name || !name.trim()) return;
  const ch = name.trim().toLowerCase().replace(/\s+/g, '-');
  if (srv.textChannels.includes(ch)) { showToast('Channel already exists'); return; }
  srv.textChannels.push(ch);
  srv.messages[ch] = [];
  renderChannels(srv);
  selectTextChannel(ch);
  showToast(`#${ch} created`, 'success');
});

$('add-voice-channel').addEventListener('click', () => {
  const srv = getServer(state.activeServer);
  if (!srv) return;
  const name = prompt('Voice channel name:');
  if (!name || !name.trim()) return;
  const ch = name.trim().toLowerCase().replace(/\s+/g, '-');
  srv.voiceChannels.push(ch);
  renderChannels(srv);
  showToast(`🔊 ${ch} created`, 'success');
});

// ── MUTE / DEAFEN ────────────────────────────────
muteBtn.addEventListener('click', () => {
  state.micMuted = !state.micMuted;
  muteBtn.classList.toggle('muted', state.micMuted);
  showToast(state.micMuted ? 'Microphone muted' : 'Microphone on');
});
deafenBtn.addEventListener('click', () => {
  deafenBtn.classList.toggle('muted');
  showToast('Deafen toggled');
});

// ── SETTINGS TABS ────────────────────────────────
document.querySelectorAll('.settings-nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.settings-nav-item').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    $('tab-' + btn.dataset.tab)?.classList.add('active');
  });
});

// Toggles in settings
document.querySelectorAll('.toggle').forEach(toggle => {
  toggle.addEventListener('click', () => toggle.classList.toggle('active'));
});

// Accent swatches
document.querySelectorAll('.swatch').forEach(s => {
  s.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach(x => x.classList.remove('active'));
    s.classList.add('active');
    document.documentElement.style.setProperty('--gold', s.dataset.color);
    const lighter = lightenColor(s.dataset.color, 30);
    document.documentElement.style.setProperty('--gold-light', lighter);
  });
});

// Font size
$('font-size-range').addEventListener('input', e => {
  document.documentElement.style.setProperty('--msg-font-size', e.target.value + 'px');
  document.querySelectorAll('.msg-text').forEach(el => el.style.fontSize = e.target.value + 'px');
});

// ── MODAL HELPERS ────────────────────────────────
function openModal(id) { $(id).classList.remove('hidden'); }
function closeModal(id) { $(id).classList.add('hidden'); }

document.querySelectorAll('.modal-close, [data-modal]').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.modal || btn.closest('.modal-overlay')?.id;
    if (id) closeModal(id);
  });
});
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// ── VIEW SWITCHER ────────────────────────────────
function showView(name) {
  chatView.classList.toggle('active-view', name === 'chat');
  callView.classList.toggle('active-view', name === 'call');
}

// ── TOAST ────────────────────────────────────────
function showToast(msg, type = '') {
  const container = $('toast-container');
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ` ${type}` : '');
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add('removing');
    setTimeout(() => el.remove(), 300);
  }, 2800);
}

// ── HELPERS ──────────────────────────────────────
function getServer(id) { return state.servers.find(s => s.id === id); }

function scrollToBottom() {
  const body = $('chat-body');
  body.scrollTop = body.scrollHeight;
}

function escapeHtml(text) {
  return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function lightenColor(hex, amt) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (num >> 16) + amt);
  const g = Math.min(255, ((num >> 8) & 0xff) + amt);
  const b = Math.min(255, (num & 0xff) + amt);
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}
