const API = 'http://127.0.0.1:3001/api';

const els = {
  loginForm: document.getElementById('login-form'),
  username: document.getElementById('username'),
  password: document.getElementById('password'),
  logoutBtn: document.getElementById('logout-btn'),
  refreshBtn: document.getElementById('refresh-btn'),
  status: document.getElementById('status'),
  users: document.getElementById('users'),
  playlists: document.getElementById('playlists'),
  playlistForm: document.getElementById('playlist-form'),
  playlistName: document.getElementById('playlist-name'),
  playlistDescription: document.getElementById('playlist-description'),
  playlistPublic: document.getElementById('playlist-public'),
  playlistStatus: document.getElementById('playlist-status'),
};

let authToken = localStorage.getItem('playlistToken') || '';
let currentUser = JSON.parse(localStorage.getItem('playlistUser') || 'null');

function setStatus(message, isError = false) {
  els.status.textContent = message;
  els.status.style.color = isError ? 'crimson' : 'inherit';
}

function setPlaylistStatus(message, isError = false) {
  els.playlistStatus.textContent = message;
  els.playlistStatus.style.color = isError ? 'crimson' : 'inherit';
}

function saveAuth(token, user) {
  authToken = token;
  currentUser = user;
  localStorage.setItem('playlistToken', token);
  localStorage.setItem('playlistUser', JSON.stringify(user));
}

function clearAuth() {
  authToken = '';
  currentUser = null;
  localStorage.removeItem('playlistToken');
  localStorage.removeItem('playlistUser');
}

async function apiFetch(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (authToken) {
    headers.Authorization = `Token ${authToken}`;
  }

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.message || data?.detail || `HTTP ${response.status}`;
    throw new Error(message);
  }

  return data;
}

function renderUsers(users) {
  els.users.innerHTML = '';
  if (!users.length) {
    els.users.innerHTML = '<li>Немає доступних користувачів</li>';
    return;
  }

  users.forEach((user) => {
    const li = document.createElement('li');
    li.textContent = `${user.username} (${user.role})`;
    els.users.appendChild(li);
  });
}

function renderPlaylists(playlists) {
  els.playlists.innerHTML = '';
  if (!playlists.length) {
    els.playlists.innerHTML = '<li>Плейлистів поки немає</li>';
    return;
  }

  playlists.forEach((playlist) => {
    const li = document.createElement('li');
    const tracks = playlist.tracks.length
      ? playlist.tracks.map((track) => `${track.title} — ${track.artist}`).join('; ')
      : 'без треків';

    li.innerHTML = `
      <strong>${playlist.name}</strong><br>
      <span>${playlist.description || 'Без опису'}</span><br>
      <span>Власник: ${playlist.ownerUsername}</span><br>
      <span>${playlist.isPublic ? 'Публічний' : 'Приватний'}</span><br>
      <span>Треки: ${tracks}</span>
    `;
    els.playlists.appendChild(li);
  });
}

async function loadUsers() {
  if (!authToken) {
    renderUsers([]);
    els.users.innerHTML = '<li>Увійди, щоб побачити список користувачів</li>';
    return;
  }

  try {
    const users = await apiFetch('/users/');
    renderUsers(users);
  } catch (error) {
    renderUsers([]);
    els.users.innerHTML = `<li>Помилка: ${error.message}</li>`;
  }
}

async function loadPlaylists() {
  try {
    const playlists = await apiFetch('/playlists/');
    renderPlaylists(playlists);
  } catch (error) {
    els.playlists.innerHTML = `<li>Помилка: ${error.message}</li>`;
  }
}

async function refreshAll() {
  await Promise.all([loadUsers(), loadPlaylists()]);
  if (currentUser) {
    setStatus(`Увійшли як ${currentUser.username} (${currentUser.role})`);
  } else {
    setStatus('Увійди для повного доступу');
  }
}

els.loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  setStatus('Виконується вхід...');

  try {
    const data = await apiFetch('/login/', {
      method: 'POST',
      body: JSON.stringify({
        username: els.username.value.trim(),
        password: els.password.value,
      }),
    });

    saveAuth(data.token, data.user);
    els.password.value = '';
    setStatus(`Успішний вхід: ${data.user.username}`);
    await refreshAll();
  } catch (error) {
    clearAuth();
    setStatus(`Помилка входу: ${error.message}`, true);
  }
});

els.logoutBtn.addEventListener('click', async () => {
  clearAuth();
  renderUsers([]);
  await loadPlaylists();
  setStatus('Ви вийшли з акаунта');
});

els.refreshBtn.addEventListener('click', async () => {
  setStatus('Оновлення...');
  await refreshAll();
});

els.playlistForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!authToken) {
    setPlaylistStatus('Спочатку увійди в систему', true);
    return;
  }

  try {
    const payload = {
      name: els.playlistName.value.trim(),
      description: els.playlistDescription.value.trim(),
      isPublic: els.playlistPublic.checked,
    };

    await apiFetch('/playlists/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    els.playlistForm.reset();
    setPlaylistStatus('Плейлист успішно створено');
    await refreshAll();
  } catch (error) {
    setPlaylistStatus(`Помилка створення: ${error.message}`, true);
  }
});

refreshAll();
