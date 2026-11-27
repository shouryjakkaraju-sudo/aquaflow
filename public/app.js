const state = {
  schedules: [], source: 'demo', sourceLabel: 'DEMO DATA', sourceMessage: '', fetchedAt: null,
  area: 'Lakeview Colony', ai: { connected: false, model: null, message: 'Checking connection' },
  municipalityConfigured: false, page: 'overview'
};

const iconPaths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15m6-12v15"/>',
  sparkles: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14Z"/><path d="m5 14 .7 1.8L7.5 16.5l-1.8.7L5 19l-.7-1.8-1.8-.7 1.8-.7L5 14Z"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" transform="translate(-1 -1)"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
  'map-pin': '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chart: '<path d="M4 19V5m0 14h17M8 15l3-4 3 2 5-7"/>',
  'calendar-days': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
  megaphone: '<path d="m3 11 18-5v12L3 13v-2Z"/><path d="M11 15.2 13 21H8l-1.5-6.8M21 10v4"/>',
  'bell-ring': '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4M2 8a10 10 0 0 1 2-5M22 8a10 10 0 0 0-2-5"/>',
  'shield-check': '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.8-2L20 12M4 12l2.6 5a7 7 0 0 0 11.8-2"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
  'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"/>',
  send: '<path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
  cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 1v4m6-4v4M9 19v4m6-4v4M1 9h4m-4 6h4m14-6h4m-4 6h4"/>',
  lightbulb: '<path d="M9 18h6m-5 4h4M8.2 14.5A6 6 0 1 1 15.8 14.5c-.8.6-1.3 1.5-1.4 2.5h-5c-.1-1-.6-1.9-1.2-2.5Z"/>',
  'book-open': '<path d="M12 7v14M3 5.5A2.5 2.5 0 0 1 5.5 3H12v18H5.5A2.5 2.5 0 0 0 3 23V5.5ZM21 5.5A2.5 2.5 0 0 0 18.5 3H12v18h6.5A2.5 2.5 0 0 1 21 23V5.5Z"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  landmark: '<path d="m3 9 9-6 9 6M4 10h16M5 10v9m5-9v9m4-9v9m5-9v9M3 21h18"/>',
  brain: '<path d="M12 18V5a3 3 0 0 0-5.8-1.1A3.5 3.5 0 0 0 4 10a3.5 3.5 0 0 0 1 6.7A3 3 0 0 0 12 18Zm0-13a3 3 0 0 1 5.8-1.1A3.5 3.5 0 0 1 20 10a3.5 3.5 0 0 1-1 6.7A3 3 0 0 1 12 18m-6-7h3m-2 5h3m5-5h3m-4 5h3"/>'
};
function icon(name) { return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.info}</svg>`; }
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const pad = value => String(value).padStart(2, '0');
const parseDate = key => { const [y, m, d] = String(key).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const dateKey = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const sameDay = (a, b) => dateKey(a) === dateKey(b);
const fmtDate = (key, options = { weekday: 'long', day: 'numeric', month: 'long' }) => parseDate(key).toLocaleDateString('en-IN', options);
const fmtShort = key => parseDate(key).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
const fmtTime = value => {
  if (!value || value === '—') return 'Time not published';
  const match = String(value).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return value;
  const date = new Date(); date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).replace(' ', '').toLowerCase();
};
const statusClass = status => {
  const s = String(status || '').toLowerCase();
  if (s.includes('maint')) return 'status-maintenance';
  if (s.includes('delay') || s.includes('cancel') || s.includes('disrupt')) return 'status-delayed';
  return 'status-scheduled';
};
const statusText = status => {
  const s = String(status || 'Scheduled').toLowerCase();
  if (s.includes('maint')) return 'Maintenance';
  if (s.includes('delay')) return 'Delayed';
  if (s.includes('cancel')) return 'Cancelled';
  if (s.includes('disrupt')) return 'Disruption';
  return 'Scheduled';
};
const currentAreaRows = () => state.schedules.filter(row => row.area.toLowerCase() === state.area.toLowerCase());
const upcomingRows = (rows = currentAreaRows()) => rows.filter(row => {
  const day = parseDate(row.date);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (day < today) return false;
  if (sameDay(day, today)) {
    const match = String(row.startTime || '').match(/^(\d{1,2}):(\d{2})/);
    if (match) { const start = new Date(); start.setHours(Number(match[1]), Number(match[2]), 0, 0); return start >= new Date(); }
  }
  return true;
}).sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
function showToast(message, kind = '') {
  const toast = document.createElement('div'); toast.className = `toast ${kind}`; toast.textContent = message; $('#toastRegion').append(toast);
  setTimeout(() => toast.remove(), 4200);
}
function setNav(page) {
  if (!$('#page-' + page)) page = 'overview';
  state.page = page;
  $$('.page-section').forEach(el => el.classList.toggle('active', el.id === `page-${page}`));
  $$('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.page === page));
  const titles = { overview: 'Overview', schedule: 'Supply schedule', areas: 'My area', assistant: 'Flow assistant', updates: 'Service updates', settings: 'Data connections' };
  $('#breadcrumbCurrent').textContent = titles[page] || 'Overview';
  $('#sidebar').classList.remove('open');
  if (page === 'assistant') updateAIStatusUI();
  if (page === 'schedule') renderSchedule();
  if (page === 'areas') renderAreas();
  if (page === 'updates') renderUpdates();
  if (page === 'settings') renderSettings();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function getUniqueAreas() { return [...new Set(state.schedules.map(row => row.area).filter(Boolean))].sort((a, b) => a.localeCompare(b)); }
function populateAreas() {
  const areas = getUniqueAreas();
  if (!areas.length) return;
  if (!areas.includes(state.area)) state.area = areas[0];
  $('#areaSelect').innerHTML = areas.map(area => `<option value="${escapeHtml(area)}" ${area === state.area ? 'selected' : ''}>${escapeHtml(area)}</option>`).join('');
}
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }

function renderOverview() {
  const now = new Date();
  const hour = now.getHours();
  $('#greeting').textContent = hour < 12 ? 'A clearer view of your water.' : hour < 17 ? 'Stay ahead of your next supply.' : 'Plan your water, with clarity.';
  $('#todayLabel').textContent = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase() + ' · YOUR LOCAL WATER BRIEFING';
  const rows = currentAreaRows();
  const next = upcomingRows(rows)[0];
  const weekEnd = new Date(); weekEnd.setHours(23, 59, 59, 999); weekEnd.setDate(weekEnd.getDate() + 6);
  const weekRows = upcomingRows(rows).filter(row => parseDate(row.date) <= weekEnd);
  const notices = rows.filter(row => statusClass(row.status) !== 'status-scheduled');

  if (next) {
    $('#heroDate').textContent = fmtDate(next.date);
    $('#heroTime').innerHTML = `${escapeHtml(next.startTime)} <em>—</em> ${escapeHtml(next.endTime)}`;
    $('#heroStatus').textContent = statusText(next.status);
    $('#heroDescription').textContent = next.note || 'Your next planned municipal water window.';
    $('#heroZone').textContent = `${next.zone} · ${next.area}`;
    const days = Math.round((parseDate(next.date) - new Date(new Date().setHours(0, 0, 0, 0))) / 86400000);
    $('#countdownText').textContent = days === 0 ? 'Expected today' : days === 1 ? 'Expected tomorrow' : `${days} days until this window`;
    $('#statDays').innerHTML = `${pad(days)} <small>${days === 1 ? 'day' : 'days'}</small>`;
    $('#statNextDay').textContent = fmtDate(next.date, { weekday: 'long', day: 'numeric', month: 'short' });
  } else {
    $('#heroDate').textContent = 'No upcoming window'; $('#heroTime').textContent = '—'; $('#heroStatus').textContent = 'Not published';
    $('#heroDescription').textContent = 'There are no future supply windows in the current data.'; $('#heroZone').textContent = state.area;
    $('#countdownText').textContent = 'Check for a schedule update'; $('#statDays').innerHTML = '— <small>days</small>'; $('#statNextDay').textContent = 'No upcoming date';
  }
  $('#statUpcoming').textContent = pad(weekRows.length);
  $('#weeklyCount').textContent = weekRows.length;
  $('#statNotices').textContent = pad(notices.length);
  $('#outlookStatus').textContent = notices.length ? 'Service note available' : 'No service notes';
  renderChart(rows);
  $('#upcomingList').innerHTML = weekRows.slice(0, 4).map(row => `
    <div class="schedule-row">
      <div class="date-badge"><strong>${parseDate(row.date).getDate()}</strong><small>${parseDate(row.date).toLocaleDateString('en-IN', { month: 'short' })}</small></div>
      <div class="schedule-info"><strong>${escapeHtml(row.area)}</strong><small>${escapeHtml(row.zone)} · ${escapeHtml(fmtTime(row.startTime))} to ${escapeHtml(fmtTime(row.endTime))}</small></div>
      <div class="schedule-time"><span class="status-pill ${statusClass(row.status)}">${statusText(row.status)}</span></div>
    </div>`).join('') || '<div class="empty-state">No upcoming supply windows are published for this area.</div>';
  $('#noticeList').innerHTML = notices.length ? notices.slice(0, 3).map(row => `
    <div class="notice-item"><div class="notice-icon">${icon('megaphone')}</div><div class="notice-copy"><strong>${escapeHtml(statusText(row.status))} · ${escapeHtml(row.area)}</strong><p>${escapeHtml(row.note || 'A service note was included with this schedule record.')}</p><div class="notice-date">${fmtDate(row.date, { day: 'numeric', month: 'short' })}</div></div></div>`).join('') : `
    <div class="notice-item"><div class="notice-icon info-notice">${icon('info')}</div><div class="notice-copy"><strong>${state.source === 'live' ? 'No service notes returned' : 'Preview data is active'}</strong><p>${state.source === 'live' ? 'No maintenance or disruption notes were found for this locality in the current feed.' : 'Sample schedules are for interface preview only. An official notice feed can be connected when available.'}</p><div class="notice-date">${state.source === 'live' ? 'CURRENT FEED' : 'DEMO WORKSPACE'}</div></div></div>`;
}
function renderChart(rows) {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  $('#outlookChart').innerHTML = days.map(day => {
    const record = rows.find(row => row.date === dateKey(day));
    const cls = record ? (statusClass(record.status) === 'status-maintenance' ? 'maintenance' : 'active') : '';
    return `<div class="chart-day"><div class="chart-column ${cls}" title="${record ? `${escapeHtml(record.startTime)}–${escapeHtml(record.endTime)} · ${escapeHtml(record.status)}` : 'No planned supply in this demo feed'}"></div><span>${day.toLocaleDateString('en-IN', { weekday: 'short' })}</span></div>`;
  }).join('');
}
function renderSchedule() {
  const rows = upcomingRows(state.schedules).filter(row => row.area.toLowerCase() === state.area.toLowerCase());
  const weekEnd = new Date(); weekEnd.setDate(weekEnd.getDate() + 6);
  const week = rows.filter(row => parseDate(row.date) <= weekEnd);
  const notices = rows.filter(row => statusClass(row.status) !== 'status-scheduled');
  $('#scheduleSummary').innerHTML = `<div class="summary-chip"><span>UPCOMING WINDOWS</span><strong>${pad(rows.length)}</strong></div><div class="summary-chip"><span>IN THE NEXT 7 DAYS</span><strong>${pad(week.length)}</strong></div><div class="summary-chip"><span>SERVICE NOTES</span><strong>${pad(notices.length)}</strong></div>`;
  fillScheduleTable(rows);
}
function fillScheduleTable(rows) {
  const query = ($('#scheduleSearch')?.value || '').trim().toLowerCase();
  const filtered = rows.filter(row => `${row.area} ${row.zone} ${row.status} ${row.date}`.toLowerCase().includes(query));
  $('#scheduleTableBody').innerHTML = filtered.length ? filtered.map(row => `<tr>
    <td><div class="date-cell"><span class="date-mini"><strong>${parseDate(row.date).getDate()}</strong><small>${parseDate(row.date).toLocaleDateString('en-IN', { month: 'short' })}</small></span><span>${parseDate(row.date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric' })}</span></div></td>
    <td><strong>${escapeHtml(row.area)}</strong></td><td>${escapeHtml(fmtTime(row.startTime))} – ${escapeHtml(fmtTime(row.endTime))}</td><td>${escapeHtml(row.zone)}</td><td><span class="status-pill ${statusClass(row.status)}">${statusText(row.status)}</span></td>
  </tr>`).join('') : '<tr><td colspan="5"><div class="empty-state">No matching upcoming windows found.</div></td></tr>';
}
function renderAreas() {
  const areas = getUniqueAreas();
  $('#areaGrid').innerHTML = areas.map((area, index) => {
    const rows = state.schedules.filter(row => row.area === area);
    const next = upcomingRows(rows)[0];
    const zone = rows[0]?.zone || 'Municipal area';
    return `<article class="area-card ${area === state.area ? 'selected' : ''}" data-area="${escapeHtml(area)}"><div class="area-symbol">${icon('map-pin')}</div><div><h3>${escapeHtml(area)}</h3><p>${escapeHtml(zone)} · ${rows.length} schedule record${rows.length === 1 ? '' : 's'}</p><div class="area-next">Next window: <strong>${next ? `${fmtShort(next.date)} · ${escapeHtml(fmtTime(next.startTime))}` : 'Not published'}</strong></div></div><span class="area-arrow">${icon('arrow-up-right')}</span></article>`;
  }).join('') || '<div class="empty-state">No localities were returned by the current data source.</div>';
  $$('.area-card').forEach(card => card.addEventListener('click', () => { state.area = card.dataset.area; $('#areaSelect').value = state.area; renderAll(); setNav('overview'); showToast(`Showing ${state.area}`, 'success'); }));
}
function renderUpdates() {
  const rows = currentAreaRows().filter(row => statusClass(row.status) !== 'status-scheduled').sort((a, b) => a.date.localeCompare(b.date));
  if (!rows.length) {
    $('#updatesPageList').innerHTML = `<div class="update-row"><div class="notice-icon info-notice">${icon('info')}</div><div><h3>${state.source === 'live' ? 'No service alerts in the current feed' : 'No official service alerts connected'}</h3><p>${state.source === 'live' ? 'The municipality feed did not return any maintenance or disruption notices for this area.' : 'The workspace is currently using sample schedule data. Connect an authorized municipal feed to show official service notices.'}</p></div><time>—</time></div>`;
  } else {
    $('#updatesPageList').innerHTML = rows.map(row => `<div class="update-row"><div class="notice-icon">${icon('megaphone')}</div><div><h3>${escapeHtml(statusText(row.status))} · ${escapeHtml(row.area)}</h3><p>${escapeHtml(row.note || 'A service status was included in the schedule record.')}</p></div><time>${fmtDate(row.date, { day: 'numeric', month: 'short', year: 'numeric' })}</time></div>`).join('');
  }
}
function renderSettings() {
  $('#municipalityBadge').textContent = state.municipalityConfigured ? (state.source === 'live' ? 'CONNECTED' : 'ENDPOINT SET') : 'DEMO MODE';
  $('#municipalityBadge').classList.toggle('online', state.source === 'live');
  $('#municipalityEndpointState').textContent = state.municipalityConfigured ? 'Endpoint configured on backend' : 'No endpoint configured';
  $('#municipalitySourceValue').textContent = state.source === 'live' ? 'Municipality API · live response' : 'Illustrative demo schedule';
  $('#aiEndpointValue').textContent = state.ai.baseUrl || 'Configured in server .env';
  $('#aiEndpointState').textContent = state.ai.message || 'Not tested';
  $('#aiBadge').textContent = state.ai.connected ? 'CONNECTED' : 'OFFLINE';
  $('#aiBadge').classList.toggle('online', state.ai.connected);
}
function updateAIStatusUI() {
  const connected = Boolean(state.ai.connected);
  const chip = $('#aiStatusChip');
  chip.innerHTML = `<span class="status-dot ${connected ? 'online' : ''}"></span><span>${connected ? 'Local model connected' : 'Local model unavailable'}</span>`;
  $('#modelState').innerHTML = `<span class="state-indicator ${connected ? 'online' : ''}"></span><div><strong>${connected ? 'Local AI is ready' : 'Waiting for local AI'}</strong><small>${escapeHtml(state.ai.message || 'Check connection settings')}</small></div>`;
  $('#modelConnection').textContent = connected ? 'Online' : 'Offline';
  $('#modelName').textContent = state.ai.model || 'Not detected';
}
function renderAll() {
  populateAreas();
  renderOverview();
  renderSchedule();
  renderAreas();
  renderUpdates();
  renderSettings();
  updateAIStatusUI();
  const banner = $('#demoBanner');
  banner.style.display = state.source === 'live' ? 'none' : 'flex';
  $('#sourceMessage').textContent = state.sourceMessage || 'Sample schedules are shown until an official municipal data source is connected.';
  $('#connectionLabel').textContent = state.source === 'live' ? 'Municipal feed connected' : 'Preview data';
  $('.pulse').classList.toggle('online', state.source === 'live');
}
async function refreshSchedules(showMessage = false) {
  try {
    const response = await fetch('/api/schedules', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Schedule request failed (${response.status}).`);
    const data = await response.json();
    state.schedules = Array.isArray(data.schedules) ? data.schedules : [];
    state.source = data.source || 'demo'; state.sourceLabel = data.sourceLabel || 'DEMO DATA'; state.sourceMessage = data.sourceMessage || '';
    state.fetchedAt = data.fetchedAt || null;
    if (!state.schedules.some(row => row.area === state.area)) state.area = state.schedules[0]?.area || state.area;
    renderAll();
    if (showMessage) showToast(state.source === 'live' ? 'Municipal schedule refreshed.' : 'Showing demo schedule. Check the data connection settings.', state.source === 'live' ? 'success' : '');
  } catch (error) {
    showToast(error.message || 'Could not load schedules.', 'error');
  }
}
async function refreshHealth() {
  try {
    const response = await fetch('/api/health', { cache: 'no-store' });
    if (!response.ok) throw new Error('Health check failed.');
    const data = await response.json();
    state.ai = data.ai || state.ai;
    state.municipalityConfigured = Boolean(data.municipalityConfigured);
    updateAIStatusUI(); renderSettings();
  } catch (error) {
    state.ai = { connected: false, model: null, message: 'AquaFlow backend is not responding.' };
    updateAIStatusUI();
  }
}
function renderChatMessage(message, who = 'assistant', meta = '') {
  const wrapper = document.createElement('div'); wrapper.className = `chat-message ${who === 'user' ? 'user-message' : 'assistant-message'}`;
  const avatar = document.createElement('div'); avatar.className = 'chat-avatar'; avatar.innerHTML = icon(who === 'user' ? 'activity' : 'sparkles');
  const content = document.createElement('div'); content.className = 'message-content';
  if (who !== 'user') {
    const header = document.createElement('div'); header.className = 'message-meta';
    const strong = document.createElement('strong'); strong.textContent = 'Flow';
    const small = document.createElement('span'); small.textContent = meta || 'LOCAL AI ASSISTANT';
    header.append(strong, small); content.append(header);
  }
  const p = document.createElement('p'); p.textContent = message; content.append(p);
  wrapper.append(avatar, content); $('#chatStream').append(wrapper); $('#chatStream').scrollTop = $('#chatStream').scrollHeight;
  return p;
}
async function sendChat(message) {
  const clean = String(message || '').trim(); if (!clean) return;
  renderChatMessage(clean, 'user');
  const pending = renderChatMessage('Checking the schedule and contacting your local model…', 'assistant', 'WORKING');
  $('#sendChat').disabled = true;
  try {
    const response = await fetch('/api/assistant', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: clean, area: state.area, schedules: currentAreaRows() })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || `Assistant request failed (${response.status}).`);
    pending.textContent = payload.answer;
    const meta = pending.parentElement.querySelector('.message-meta span'); if (meta) meta.textContent = `${payload.model || 'LOCAL MODEL'}${payload.source === 'demo' ? ' · DEMO DATA' : ''}`.toUpperCase();
  } catch (error) {
    pending.textContent = `${error.message} Open Data connections to configure or test your local model.`;
    const meta = pending.parentElement.querySelector('.message-meta span'); if (meta) meta.textContent = 'CONNECTION ISSUE';
  } finally { $('#sendChat').disabled = false; $('#chatInput').focus(); }
}

// Navigation and page actions
$$('[data-page]').forEach(button => button.addEventListener('click', () => setNav(button.dataset.page)));
$('#mobileMenu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$('#areaSelect').addEventListener('change', event => { state.area = event.target.value; renderAll(); });
$('#notificationButton').addEventListener('click', () => setNav('updates'));
$('#helpButton').addEventListener('click', () => setNav('settings'));
$('#refreshSchedules').addEventListener('click', () => refreshSchedules(true));
$('#refreshSettings').addEventListener('click', async () => { await refreshSchedules(true); await refreshHealth(); });
$('#testAI').addEventListener('click', async () => { await refreshHealth(); showToast(state.ai.connected ? 'Local AI server is responding.' : state.ai.message, state.ai.connected ? 'success' : 'error'); });
$('#scheduleSearch').addEventListener('input', () => fillScheduleTable(upcomingRows(state.schedules).filter(row => row.area.toLowerCase() === state.area.toLowerCase())));
$('#chatForm').addEventListener('submit', event => { event.preventDefault(); const input = $('#chatInput'); const value = input.value; input.value = ''; sendChat(value); });
$$('[data-prompt]').forEach(button => button.addEventListener('click', () => { $('#chatInput').value = button.dataset.prompt; $('#chatInput').focus(); }));
$('#chatInput').addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); $('#chatForm').requestSubmit(); } });

async function init() {
  await refreshSchedules();
  await refreshHealth();
  renderAll();
}
init();
