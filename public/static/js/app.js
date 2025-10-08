/**
 * KEAN Spaceship – Main App JavaScript
 * Handles Auth, Push Notifications, Livefeed, Analytics
 */

const API_BASE = 'http://localhost:8000';
let authToken = localStorage.getItem('kean_token');
let livefeedWS = null;
let map = null;

// ========== Initialization ==========
document.addEventListener('DOMContentLoaded', async () => {
  hideLoading();
  initTabs();
  initAuth();
  initNotifications();
  initLivefeed();
  initSearch();
  await loadCompanies();
  await loadEvents();
  trackAnalytics('page_view', '/');
});

function hideLoading() {
  setTimeout(() => {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('app').style.display = 'block';
  }, 800);
}

// ========== Tabs ==========
function initTabs() {
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      
      // Update tabs
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      // Update panes
      document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
      document.getElementById(`${target}-tab`).classList.add('active');
      
      // Init map if needed
      if (target === 'map' && !map) {
        initMap();
      }
      
      trackAnalytics('tab_switch', target);
    });
  });
}

// ========== Auth ==========
function initAuth() {
  const authBtn = document.getElementById('auth-btn');
  const modal = document.getElementById('auth-modal');
  const closeBtn = modal.querySelector('.modal-close');
  
  authBtn.addEventListener('click', () => {
    if (authToken) {
      logout();
    } else {
      modal.style.display = 'flex';
    }
  });
  
  closeBtn.addEventListener('click', () => modal.style.display = 'none');
  
  // Login
  document.getElementById('login-submit').addEventListener('click', async () => {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    try {
      const response = await fetch(`${API_BASE}/auth/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ username, password })
      });
      
      if (response.ok) {
        const data = await response.json();
        authToken = data.access_token;
        localStorage.setItem('kean_token', authToken);
        modal.style.display = 'none';
        updateAuthUI();
        showNotification('✅ Login erfolgreich!', 'success');
        trackAnalytics('login', username);
      } else {
        showNotification('❌ Login fehlgeschlagen', 'error');
      }
    } catch (e) {
      showNotification('❌ Fehler: ' + e.message, 'error');
    }
  });
  
  // Register
  document.getElementById('register-submit').addEventListener('click', async () => {
    const entrepreneurId = document.getElementById('reg-entrepreneur-id').value;
    const companyName = document.getElementById('reg-company-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;
    
    try {
      const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entrepreneur_id: entrepreneurId,
          company_name: companyName,
          email,
          password
        })
      });
      
      if (response.ok) {
        showNotification('✅ Registrierung erfolgreich! Bitte einloggen.', 'success');
        // Switch to login tab
        document.querySelectorAll('#auth-modal .tab')[0].click();
        trackAnalytics('register', entrepreneurId);
      } else {
        const error = await response.json();
        showNotification('❌ ' + (error.detail || 'Registrierung fehlgeschlagen'), 'error');
      }
    } catch (e) {
      showNotification('❌ Fehler: ' + e.message, 'error');
    }
  });
  
  updateAuthUI();
}

function updateAuthUI() {
  const authBtn = document.getElementById('auth-btn');
  if (authToken) {
    authBtn.textContent = 'Logout';
    authBtn.classList.remove('btn-primary');
    authBtn.classList.add('btn-outline');
  } else {
    authBtn.textContent = 'Login';
    authBtn.classList.remove('btn-outline');
    authBtn.classList.add('btn-primary');
  }
}

function logout() {
  authToken = null;
  localStorage.removeItem('kean_token');
  updateAuthUI();
  showNotification('👋 Abgemeldet', 'info');
  trackAnalytics('logout', '');
}

// ========== Push Notifications ==========
function initNotifications() {
  const btn = document.getElementById('notifications-btn');
  
  btn.addEventListener('click', async () => {
    if (!('Notification' in window)) {
      alert('Browser unterstützt keine Benachrichtigungen');
      return;
    }
    
    if (Notification.permission === 'granted') {
      await unsubscribePush();
    } else if (Notification.permission !== 'denied') {
      await subscribePush();
    }
  });
  
  updateNotificationUI();
}

async function subscribePush() {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      showNotification('❌ Benachrichtigungen abgelehnt', 'error');
      return;
    }
    
    const registration = await navigator.serviceWorker.ready;
    
    // Get VAPID public key
    const vapidResponse = await fetch(`${API_BASE}/push/vapid-public`);
    const { public_key } = await vapidResponse.json();
    
    // Subscribe
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(public_key)
    });
    
    // Send to backend
    const response = await fetch(`${API_BASE}/push/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpoint: subscription.endpoint,
        keys: {
          p256dh: arrayBufferToBase64(subscription.getKey('p256dh')),
          auth: arrayBufferToBase64(subscription.getKey('auth'))
        }
      })
    });
    
    if (response.ok) {
      showNotification('✅ Benachrichtigungen aktiviert!', 'success');
      updateNotificationUI();
      trackAnalytics('push_subscribe', '');
    }
  } catch (e) {
    console.error('Push subscription failed:', e);
    showNotification('❌ Fehler: ' + e.message, 'error');
  }
}

async function unsubscribePush() {
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    
    if (subscription) {
      await subscription.unsubscribe();
      showNotification('🔕 Benachrichtigungen deaktiviert', 'info');
      updateNotificationUI();
      trackAnalytics('push_unsubscribe', '');
    }
  } catch (e) {
    console.error('Push unsubscribe failed:', e);
  }
}

async function updateNotificationUI() {
  const icon = document.getElementById('notif-icon');
  const text = document.getElementById('notif-text');
  
  if (!('Notification' in window)) {
    icon.textContent = '🔕';
    text.textContent = 'Nicht unterstützt';
    return;
  }
  
  if (Notification.permission === 'granted') {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    
    if (subscription) {
      icon.textContent = '🔔';
      text.textContent = 'Aktiv';
    } else {
      icon.textContent = '🔕';
      text.textContent = 'Aktivieren';
    }
  } else {
    icon.textContent = '🔔';
    text.textContent = 'Aktivieren';
  }
}

// ========== Livefeed (WebSocket) ==========
function initLivefeed() {
  const toggleBtn = document.getElementById('livefeed-toggle');
  
  toggleBtn.addEventListener('click', () => {
    if (livefeedWS && livefeedWS.readyState === WebSocket.OPEN) {
      stopLivefeed();
    } else {
      startLivefeed();
    }
  });
}

function startLivefeed() {
  const container = document.getElementById('livefeed-container');
  const toggleBtn = document.getElementById('livefeed-toggle');
  
  livefeedWS = new WebSocket('ws://localhost:8000/ws/live');
  
  livefeedWS.onopen = () => {
    console.log('✅ Livefeed connected');
    toggleBtn.textContent = '⏸️ Stop';
    container.innerHTML = '<p class="placeholder">⏳ Warte auf Nachrichten...</p>';
  };
  
  livefeedWS.onmessage = (event) => {
    const data = JSON.parse(event.data);
    
    if (data.type === 'heartbeat') return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'livefeed-message';
    messageDiv.innerHTML = `
      <div class="message-icon">${getMessageIcon(data.type)}</div>
      <div class="message-content">
        <p class="message-text">${data.message_de}</p>
        <span class="message-time">${new Date(data.timestamp).toLocaleTimeString('de-DE')}</span>
      </div>
    `;
    
    container.insertBefore(messageDiv, container.firstChild);
    
    // Keep only last 20
    while (container.children.length > 20) {
      container.removeChild(container.lastChild);
    }
    
    // Remove placeholder
    const placeholder = container.querySelector('.placeholder');
    if (placeholder) placeholder.remove();
  };
  
  livefeedWS.onerror = (error) => {
    console.error('❌ Livefeed error:', error);
    showNotification('❌ Livefeed-Verbindung fehlgeschlagen', 'error');
  };
  
  livefeedWS.onclose = () => {
    console.log('🔌 Livefeed disconnected');
    toggleBtn.textContent = '▶️ Start';
  };
  
  // Keep-alive
  setInterval(() => {
    if (livefeedWS && livefeedWS.readyState === WebSocket.OPEN) {
      livefeedWS.send('ping');
    }
  }, 25000);
}

function stopLivefeed() {
  if (livefeedWS) {
    livefeedWS.close();
    livefeedWS = null;
  }
  document.getElementById('livefeed-toggle').textContent = '▶️ Start';
}

function getMessageIcon(type) {
  const icons = {
    new_company: '🏢',
    new_event: '📅',
    new_project: '🚀',
    system: 'ℹ️'
  };
  return icons[type] || '📡';
}

// ========== Data Loading ==========
async function loadCompanies() {
  try {
    const response = await fetch(`${API_BASE}/companies`);
    const companies = await response.json();
    
    const grid = document.getElementById('companies-grid');
    grid.innerHTML = companies.slice(0, 12).map(c => `
      <div class="card">
        <h3>${c.name}</h3>
        <p class="meta">${c.sector} · ${c.location} (${c.country})</p>
        ${c.seeking ? `<p class="tags">🔍 ${c.seeking.slice(0, 2).join(', ')}</p>` : ''}
      </div>
    `).join('');
    
    document.getElementById('stat-companies').textContent = companies.length;
  } catch (e) {
    console.error('Failed to load companies:', e);
  }
}

async function loadEvents() {
  try {
    const response = await fetch(`${API_BASE}/events`);
    const events = await response.json();
    
    const grid = document.getElementById('events-grid');
    grid.innerHTML = events.slice(0, 12).map(e => `
      <div class="card">
        <h3>${e.title}</h3>
        <p class="meta">📅 ${e.date} · 📍 ${e.location}</p>
        <p class="tags">${e.category}</p>
      </div>
    `).join('');
    
    document.getElementById('stat-events').textContent = events.length;
  } catch (e) {
    console.error('Failed to load events:', e);
  }
}

// ========== Search ==========
function initSearch() {
  document.getElementById('company-search').addEventListener('input', searchCompanies);
  document.getElementById('company-sector').addEventListener('change', searchCompanies);
  document.getElementById('event-search').addEventListener('input', searchEvents);
  document.getElementById('event-category').addEventListener('change', searchEvents);
}

async function searchCompanies() {
  const query = document.getElementById('company-search').value;
  const sector = document.getElementById('company-sector').value;
  
  const params = new URLSearchParams();
  if (query) params.append('q', query);
  if (sector) params.append('sector', sector);
  
  const response = await fetch(`${API_BASE}/companies?${params}`);
  const companies = await response.json();
  
  const grid = document.getElementById('companies-grid');
  grid.innerHTML = companies.slice(0, 12).map(c => `
    <div class="card">
      <h3>${c.name}</h3>
      <p class="meta">${c.sector} · ${c.location} (${c.country})</p>
      ${c.seeking ? `<p class="tags">🔍 ${c.seeking.slice(0, 2).join(', ')}</p>` : ''}
    </div>
  `).join('');
  
  trackAnalytics('search', 'companies', { query, sector });
}

async function searchEvents() {
  const query = document.getElementById('event-search').value;
  const category = document.getElementById('event-category').value;
  
  const params = new URLSearchParams();
  if (query) params.append('q', query);
  if (category) params.append('category', category);
  
  const response = await fetch(`${API_BASE}/events?${params}`);
  const events = await response.json();
  
  const grid = document.getElementById('events-grid');
  grid.innerHTML = events.slice(0, 12).map(e => `
    <div class="card">
      <h3>${e.title}</h3>
      <p class="meta">📅 ${e.date} · 📍 ${e.location}</p>
      <p class="tags">${e.category}</p>
    </div>
  `).join('');
  
  trackAnalytics('search', 'events', { query, category });
}

// ========== Map (Leaflet) ==========
async function initMap() {
  map = L.map('map').setView([51.85, 6.15], 10);
  
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);
  
  // Load companies & events
  const [companiesRes, eventsRes] = await Promise.all([
    fetch(`${API_BASE}/companies`),
    fetch(`${API_BASE}/events`)
  ]);
  
  const companies = await companiesRes.json();
  const events = await eventsRes.json();
  
  // Add markers
  companies.filter(c => c.lat && c.lon).forEach(c => {
    L.marker([c.lat, c.lon])
      .bindPopup(`<strong>${c.name}</strong><br>${c.sector}<br>${c.location}`)
      .addTo(map);
  });
  
  events.filter(e => e.lat && e.lon).forEach(e => {
    L.circleMarker([e.lat, e.lon], { color: '#3b82f6', radius: 8 })
      .bindPopup(`<strong>${e.title}</strong><br>📅 ${e.date}<br>📍 ${e.location}`)
      .addTo(map);
  });
  
  trackAnalytics('map_view', '');
}

// ========== Analytics ==========
async function trackAnalytics(event, path, meta = {}) {
  try {
    await fetch(`${API_BASE}/analytics/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, path, meta })
    });
  } catch (e) {
    // Silent fail
  }
}

// ========== Notifications ==========
function showNotification(message, type = 'info') {
  const div = document.createElement('div');
  div.className = `notification notification-${type}`;
  div.textContent = message;
  document.body.appendChild(div);
  
  setTimeout(() => div.classList.add('show'), 100);
  setTimeout(() => {
    div.classList.remove('show');
    setTimeout(() => div.remove(), 300);
  }, 3000);
}

// ========== PWA Install ==========
let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  document.getElementById('install-pwa').style.display = 'inline';
});

document.getElementById('install-pwa').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  
  if (outcome === 'accepted') {
    showNotification('✅ App installiert!', 'success');
  }
  
  deferredPrompt = null;
});

// ========== Helpers ==========
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return new Uint8Array([...rawData].map(char => char.charCodeAt(0)));
}

function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}


