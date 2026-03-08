const STORAGE_KEYS = {
    API_KEY: 'studygenius_api_key',
    GROQ_API_KEY: 'studygenius_groq_api_key',
    AI_PROVIDER: 'studygenius_ai_provider',
    SESSIONS: 'studygenius_sessions',
    CURRENT_NOTES: 'studygenius_current_notes',
    USER_PREFS: 'studygenius_user_prefs',
};

export const setApiKey = (key) => {
    localStorage.setItem(STORAGE_KEYS.API_KEY, key);
};

export const getApiKey = () => {
    return localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
};

export const setGroqApiKey = (key) => {
    localStorage.setItem(STORAGE_KEYS.GROQ_API_KEY, key);
};

export const getGroqApiKey = () => {
    return localStorage.getItem(STORAGE_KEYS.GROQ_API_KEY) || '';
};

export const setAiProvider = (provider) => {
    localStorage.setItem(STORAGE_KEYS.AI_PROVIDER, provider);
};

export const getAiProvider = () => {
    return localStorage.getItem(STORAGE_KEYS.AI_PROVIDER) || 'groq';
};

export const saveCurrentNotes = (notes) => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_NOTES, notes);
};

export const getCurrentNotes = () => {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_NOTES) || '';
};

export const saveSessions = (sessions) => {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
};

export const getSessions = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSIONS)) || [];
    } catch {
        return [];
    }
};

export const addSession = (session) => {
    const sessions = getSessions();
    sessions.unshift({ ...session, id: Date.now().toString(), createdAt: new Date().toISOString() });
    saveSessions(sessions);
    return sessions;
};

export const deleteSession = (id) => {
    const sessions = getSessions().filter((s) => s.id !== id);
    saveSessions(sessions);
    return sessions;
};

export const getUserPrefs = () => {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_PREFS)) || {};
    } catch {
        return {};
    }
};

export const setUserPrefs = (prefs) => {
    localStorage.setItem(STORAGE_KEYS.USER_PREFS, JSON.stringify(prefs));
};
