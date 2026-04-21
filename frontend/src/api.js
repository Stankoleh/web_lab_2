const API_URL = 'http://localhost:3001/api';

const request = async (path, options = {}) => {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(errorData.message || 'Request failed');
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
};

export const login = (payload) => request('/login', {
    method: 'POST',
    body: JSON.stringify(payload),
});

export const getUsers = () => request('/users');
export const getPlaylists = () => request('/playlists');
export const createPlaylist = (payload) => request('/playlists', {
    method: 'POST',
    body: JSON.stringify(payload),
});
