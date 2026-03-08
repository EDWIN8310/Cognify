import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../App';
import { initGemini, initGroq, isGeminiReady, setProvider, getProvider } from '../services/gemini';
import {
    getApiKey, setApiKey as saveApiKey,
    getGroqApiKey, setGroqApiKey as saveGroqApiKey,
    getAiProvider, setAiProvider as saveAiProvider,
} from '../services/storage';
import {
    Settings as SettingsIcon, Key, CheckCircle2, XCircle,
    User, LogOut, Sparkles, ExternalLink, Zap,
} from 'lucide-react';
import { signOut } from '../services/firebase';
import { useNavigate } from 'react-router-dom';

export default function Settings() {
    const { user, setUser } = useApp();
    const navigate = useNavigate();
    const [geminiKey, setGeminiKey] = useState('');
    const [groqKey, setGroqKey] = useState('');
    const [selectedProvider, setSelectedProvider] = useState('groq');
    const [savedGemini, setSavedGemini] = useState(false);
    const [savedGroq, setSavedGroq] = useState(false);
    const [geminiStatus, setGeminiStatus] = useState(false);
    const [groqStatus, setGroqStatus] = useState(false);

    useEffect(() => {
        const gKey = getApiKey();
        const qKey = getGroqApiKey();
        const prov = getAiProvider();
        if (gKey) {
            setGeminiKey(gKey);
            const ok = initGemini(gKey);
            setGeminiStatus(ok);
        }
        if (qKey) {
            setGroqKey(qKey);
            const ok = initGroq(qKey);
            setGroqStatus(ok);
        }
        setSelectedProvider(prov);
        setProvider(prov);
    }, []);

    const handleSaveGemini = () => {
        saveApiKey(geminiKey);
        const ok = initGemini(geminiKey);
        setGeminiStatus(ok);
        setSavedGemini(true);
        setTimeout(() => setSavedGemini(false), 2000);
    };

    const handleSaveGroq = () => {
        saveGroqApiKey(groqKey);
        const ok = initGroq(groqKey);
        setGroqStatus(ok);
        setSavedGroq(true);
        setTimeout(() => setSavedGroq(false), 2000);
    };

    const handleProviderChange = (p) => {
        setSelectedProvider(p);
        saveAiProvider(p);
        setProvider(p);
        // Re-init the selected provider
        if (p === 'gemini' && geminiKey) initGemini(geminiKey);
        if (p === 'groq' && groqKey) initGroq(groqKey);
    };

    const handleSignOut = async () => {
        try { await signOut(); } catch { }
        setUser(null);
        navigate('/login');
    };

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Settings</h1>
                <p className="text-dark-300 mt-1">Configure your StudyGenius experience</p>
            </div>

            {/* AI Provider Selection */}
            <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-accent-green/15 flex items-center justify-center">
                        <Zap size={18} className="text-accent-green" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-white">AI Provider</h3>
                        <p className="text-xs text-dark-400">Choose your AI engine</p>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={() => handleProviderChange('groq')}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${selectedProvider === 'groq'
                                ? 'border-accent-green bg-accent-green/5'
                                : 'border-dark-600/50 hover:border-dark-500'
                            }`}
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <Zap size={16} className={selectedProvider === 'groq' ? 'text-accent-green' : 'text-dark-400'} />
                            <span className="font-semibold text-white text-sm">Groq</span>
                            <span className="px-1.5 py-0.5 bg-accent-green/15 text-accent-green text-[10px] rounded-full font-bold">RECOMMENDED</span>
                        </div>
                        <p className="text-xs text-dark-300">Llama 3.3 70B · 14,400 req/day · Ultra fast</p>
                    </button>
                    <button
                        onClick={() => handleProviderChange('gemini')}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${selectedProvider === 'gemini'
                                ? 'border-primary-500 bg-primary-500/5'
                                : 'border-dark-600/50 hover:border-dark-500'
                            }`}
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <Sparkles size={16} className={selectedProvider === 'gemini' ? 'text-primary-400' : 'text-dark-400'} />
                            <span className="font-semibold text-white text-sm">Gemini</span>
                        </div>
                        <p className="text-xs text-dark-300">Gemini 2.0 Flash · 1,500 req/day</p>
                    </button>
                </div>
            </div>

            {/* Groq API Key */}
            {selectedProvider === 'groq' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-9 h-9 rounded-lg bg-accent-green/15 flex items-center justify-center">
                            <Key size={18} className="text-accent-green" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-white">Groq API Key</h3>
                            <p className="text-xs text-dark-400">Free · 14,400 requests/day</p>
                        </div>
                        <div className="ml-auto">
                            {groqStatus ? (
                                <span className="flex items-center gap-1.5 text-xs text-success bg-success/10 px-2.5 py-1 rounded-full">
                                    <CheckCircle2 size={12} /> Connected
                                </span>
                            ) : (
                                <span className="flex items-center gap-1.5 text-xs text-danger bg-danger/10 px-2.5 py-1 rounded-full">
                                    <XCircle size={12} /> Not Set
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <input
                            type="password"
                            value={groqKey}
                            onChange={(e) => setGroqKey(e.target.value)}
                            placeholder="Enter your Groq API key (gsk_...)"
                            className="input-field flex-1"
                        />
                        <button onClick={handleSaveGroq} className="btn-primary whitespace-nowrap" style={{ background: 'linear-gradient(135deg, #00cec9, #00b894)' }}>
                            {savedGroq ? <CheckCircle2 size={14} /> : <Key size={14} />}
                            {savedGroq ? 'Saved!' : 'Save'}
                        </button>
                    </div>
                    <a
                        href="https://console.groq.com/keys"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-accent-green hover:text-accent-green/80 mt-3 transition-colors"
                    >
                        Get a free API key from Groq Console <ExternalLink size={10} />
                    </a>
                </motion.div>
            )}

            {/* Gemini API Key */}
            {selectedProvider === 'gemini' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-9 h-9 rounded-lg bg-primary-500/15 flex items-center justify-center">
                            <Key size={18} className="text-primary-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-white">Gemini API Key</h3>
                            <p className="text-xs text-dark-400">Required for Gemini AI features</p>
                        </div>
                        <div className="ml-auto">
                            {geminiStatus ? (
                                <span className="flex items-center gap-1.5 text-xs text-success bg-success/10 px-2.5 py-1 rounded-full">
                                    <CheckCircle2 size={12} /> Connected
                                </span>
                            ) : (
                                <span className="flex items-center gap-1.5 text-xs text-danger bg-danger/10 px-2.5 py-1 rounded-full">
                                    <XCircle size={12} /> Not Set
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <input
                            type="password"
                            value={geminiKey}
                            onChange={(e) => setGeminiKey(e.target.value)}
                            placeholder="Enter your Gemini API key"
                            className="input-field flex-1"
                        />
                        <button onClick={handleSaveGemini} className="btn-primary whitespace-nowrap">
                            {savedGemini ? <CheckCircle2 size={14} /> : <Key size={14} />}
                            {savedGemini ? 'Saved!' : 'Save'}
                        </button>
                    </div>
                    <a
                        href="https://aistudio.google.com/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 mt-3 transition-colors"
                    >
                        Get a free API key from Google AI Studio <ExternalLink size={10} />
                    </a>
                </motion.div>
            )}

            {/* Account */}
            <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-4">
                    <div className="w-9 h-9 rounded-lg bg-accent-blue/15 flex items-center justify-center">
                        <User size={18} className="text-accent-blue" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-white">Account</h3>
                        <p className="text-xs text-dark-400">Manage your account</p>
                    </div>
                </div>
                {user ? (
                    <div className="space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-dark-700/30 rounded-xl">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-blue flex items-center justify-center">
                                <span className="text-white text-lg font-bold">
                                    {(user.displayName || 'U')[0].toUpperCase()}
                                </span>
                            </div>
                            <div>
                                <p className="font-medium text-white">{user.displayName || 'Student'}</p>
                                <p className="text-xs text-dark-400">{user.email || 'Guest Mode'}</p>
                            </div>
                        </div>
                        <button onClick={handleSignOut} className="btn-ghost text-danger w-full justify-center">
                            <LogOut size={14} /> Sign Out
                        </button>
                    </div>
                ) : (
                    <button onClick={() => navigate('/login')} className="btn-primary w-full justify-center">
                        <User size={14} /> Sign In
                    </button>
                )}
            </div>

            {/* About */}
            <div className="glass-card p-6">
                <div className="flex items-center gap-2 mb-3">
                    <div className="w-9 h-9 rounded-lg bg-accent-green/15 flex items-center justify-center">
                        <Sparkles size={18} className="text-accent-green" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-white">About StudyGenius</h3>
                        <p className="text-xs text-dark-400">AI Study Assistant v1.1</p>
                    </div>
                </div>
                <p className="text-sm text-dark-300">
                    StudyGenius uses AI (Groq or Gemini) to help you study smarter. Upload your notes and
                    instantly generate summaries, flashcards, quizzes, and revision plans.
                </p>
            </div>
        </motion.div>
    );
}
