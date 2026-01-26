export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function fetchWithAuth(endpoint: string, options: any = {}) {
    const token = localStorage.getItem('token');
    const headers: any = {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers,
    };

    // Auto-set JSON content type if not FormData
    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        localStorage.removeItem('token');
        // Redirect to login or handle session expiry
    }

    return response;
}

export async function uploadAvatar(file: File) {
    const token = localStorage.getItem('token');
    if (!token) throw new Error("Not logged in");

    const formData = new FormData();
    formData.append('file', file);

    return fetch(`${API_URL}/auth/avatar`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        },
        body: formData
    });
}
