// Environment switching
const HOSTS = {
    dev:  'http://localhost:5000/api',
    prod: 'https://PANCORWEB001/HojaDesembolsoHDMaster/api'
};
let ENV = 'dev';
const BASE_URL = HOSTS[ENV];

// Generic fetch wrapper with timeout, JWT authentication, and consistent error parsing
async function apiFetch(path, options = {}, { timeout = 15000 } = {}) {
    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), timeout);

    // Add JWT to headers if available
    const token = localStorage.getItem('jwt_token');
    const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const res = await fetch(`${BASE_URL}${path}`, {
            headers,
            signal: controller.signal,
            ...options,
        });
        const text = await res.text();
        let data = null;
        if (text) {
            try { data = JSON.parse(text); } catch { data = text; }
        }
        if (!res.ok) {
            const message = (data && data.message) ? data.message : (typeof data === 'string' ? data : 'Error');
            const err = new Error(`HTTP ${res.status}: ${message}`);
            err.status = res.status;
            err.data = data;
            throw err;
        }
        return data;
    } finally {
        clearTimeout(timerId);
    }
}

// HD_MASTER
// API-CALL: Fetches available "meses" for a given CIF from HD_MASTER.
async function fetchMesesByCif(cif) {
    return apiFetch(`/HD_MASTER/cif/${encodeURIComponent(cif)}/meses`);
}

// API-CALL: Fetches a single HD_MASTER record by CIF and "mes".
async function fetchMasterByCifMes(cif, mes) {
    return apiFetch(`/HD_MASTER/cif/${encodeURIComponent(cif)}/mes/${encodeURIComponent(mes)}`);
}

// API-CALL: Updates an HD_MASTER record by its key.
async function updateMasterByKey(key, payload) {
    return apiFetch(`/HD_MASTER/${encodeURIComponent(key)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
    });
}

// API-CALL: Creates a new HD_MASTER record.
async function createMaster(payload) {
    return apiFetch('/HD_MASTER', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
}

// HD_CORTA
// API-CALL: Fetches available "secuencias" for a given CIF from HD_CORTA.
async function fetchSecuenciasByCif(cif) {
    return apiFetch(`/HD_CORTA/cif/${encodeURIComponent(cif)}/secuencias`);
}

// API-CALL: Fetches a single HD_CORTA record by CIF and "secuencia".
async function fetchCortaByCifSecuencia(cif, sec) {
    return apiFetch(`/HD_CORTA/cif/${encodeURIComponent(cif)}/secuencia/${encodeURIComponent(sec)}`);
}

// API-CALL: Updates an HD_CORTA record by its key.
async function updateCortaByKey(key, payload) {
    return apiFetch(`/HD_CORTA/${encodeURIComponent(key)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
    });
}

// API-CALL: Creates a new HD_CORTA record.
async function createCorta(payload) {
    return apiFetch('/HD_CORTA', {
        method: 'POST',
        body: JSON.stringify(payload)
    });
}

// COMBINED
// API-CALL: Fetches combined data from HD_CORTA and HD_MASTER.
async function getCombinedData(cif, mes, secuencia) {
    return apiFetch(`/combined/${encodeURIComponent(cif)}/${encodeURIComponent(mes)}/${encodeURIComponent(secuencia)}`);
}

// AUTH
// API-CALL: Validates user credentials against Active Directory. Does not send JWT.
async function login(username, password) {
    // This function now connects to the real backend endpoint.
    const loginUrl = 'http://localhost:5000/api/ActiveDirectory/ValidateUser';
    console.log(`Attempting login for user: ${username}`);

    try {
        const response = await fetch(loginUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });

        if (response.status === 401) {
            throw new Error('Credenciales inválidas o no autorizadas.');
        }

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Error del servidor: ${response.status} ${response.statusText} - ${errorText}`);
        }

        // The application expects a JWT. We assume the successful response body
        // is a JSON object containing the token, e.g., { "token": "your_jwt" }.
        const data = await response.json();

        if (!data || !data.token) {
            throw new Error('La respuesta de autenticación del servidor no es válida o no contiene un token.');
        }

        return data; // The frontend expects an object with a `token` property.

    } catch (error) {
        console.error('Login failed:', error);
        if (error.message.includes('Failed to fetch')) {
            throw new Error('No se pudo conectar con el servidor de autenticación. Verifique la conexión.');
        }
        throw error; // Re-throw other errors so the UI can handle them.
    }
}

// Optional: allow switching at runtime
function setEnv(nextEnv) {
    if (HOSTS[nextEnv]) {
        ENV = nextEnv;
        // eslint-disable-next-line no-unused-vars
        window.BASE_URL = HOSTS[ENV];
    }
}

window.API = {
    fetchMesesByCif,
    fetchMasterByCifMes,
    updateMasterByKey,
    createMaster,
    fetchSecuenciasByCif,
    fetchCortaByCifSecuencia,
    updateCortaByKey,
    createCorta,
    getCombinedData,
    setEnv,
    login,
};