import { createPlaylist, getPlaylists, getUsers, login } from './api.js';

const byId = (id) => document.getElementById(id);

const errorBox = byId('error-box');
const usersList = byId('users-list');
const playlistsList = byId('playlists-list');
const authStatus = byId('auth-status');

const showError = (message) => {
    errorBox.hidden = false;
    errorBox.textContent = message;
};

const clearError = () => {
    errorBox.hidden = true;
    errorBox.textContent = '';
};

const renderUsers = (users) => {
    usersList.innerHTML = users
        .map((user) => `<li>${user.username} — ${user.role}</li>`)
        .join('');
};

const renderPlaylists = (playlists) => {
    playlistsList.innerHTML = playlists
        .map((playlist) => `<li>${playlist.title} — ${playlist.visibility} — tracks: ${playlist.tracks.length}</li>`)
        .join('');
};

const updateAuthStatus = () => {
    const username = localStorage.getItem('username');
    authStatus.textContent = username ? `Authenticated as ${username}` : 'Not authenticated';
};

byId('login-button').addEventListener('click', async () => {
    clearError();

    try {
        const data = await login({
            username: byId('username').value,
            password: byId('password').value,
        });
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.user.username);
        updateAuthStatus();
        alert('Login successful');
    } catch (error) {
        showError(error.message);
    }
});

byId('logout-button').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    updateAuthStatus();
});

byId('load-users-button').addEventListener('click', async () => {
    clearError();

    try {
        renderUsers(await getUsers());
    } catch (error) {
        showError(error.message);
    }
});

byId('load-playlists-button').addEventListener('click', async () => {
    clearError();

    try {
        renderPlaylists(await getPlaylists());
    } catch (error) {
        showError(error.message);
    }
});

byId('create-playlist-button').addEventListener('click', async () => {
    clearError();

    try {
        await createPlaylist({
            title: byId('playlist-title').value,
            description: byId('playlist-description').value,
            visibility: byId('playlist-visibility').value,
            tracks: [],
        });
        renderPlaylists(await getPlaylists());
    } catch (error) {
        showError(error.message);
    }
});

updateAuthStatus();
