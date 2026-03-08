import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { signUp, signIn, signInWithGoogle } from '../services/firebase';
import { Sparkles, Mail, Lock, User, LogIn, AlertCircle, ArrowRight } from 'lucide-react';

export default function Login() {
    const navigate = useNavigate();
    const { setUser } = useApp();
    const [mode, setMode] = useState('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            let user;
            if (mode === 'signup') {
                user = await signUp(email, password, name);
            } else {
                user = await signIn(email, password);
            }
            setUser(user);
            navigate('/');
        } catch (err) {
            setError(err.message?.replace('Firebase: ', '') || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogle = async () => {
        setError('');
        try {
            const user = await signInWithGoogle();
            setUser(user);
            navigate('/');
        } catch (err) {
            setError(err.message?.replace('Firebase: ', '') || 'Google sign-in failed');
        }
    };

    const handleGuest = () => {
        setUser({ displayName: 'Student', email: 'guest@studygenius.app' });
        navigate('/');
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-dark-900 relative overflow-hidden">
            {/* Background effects */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/5 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-blue/5 rounded-full blur-3xl" />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="glass-card p-8 w-full max-w-md relative z-10"
            >
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-blue flex items-center justify-center mx-auto mb-4">
                        <Sparkles size={28} className="text-white" />
                    </div>
                    <h1 className="text-2xl font-bold gradient-text">StudyGenius</h1>
                    <p className="text-dark-300 text-sm mt-1">AI-Powered Study Assistant</p>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 bg-dark-700/50 rounded-xl p-1 mb-6">
                    <button
                        onClick={() => setMode('login')}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'login' ? 'bg-primary-500 text-white' : 'text-dark-300 hover:text-white'
                            }`}
                    >
                        Sign In
                    </button>
                    <button
                        onClick={() => setMode('signup')}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'signup' ? 'bg-primary-500 text-white' : 'text-dark-300 hover:text-white'
                            }`}
                    >
                        Sign Up
                    </button>
                </div>

                {error && (
                    <div className="p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm mb-4 flex items-center gap-2">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'signup' && (
                        <div>
                            <label className="text-xs font-medium text-dark-300 block mb-1.5">Full Name</label>
                            <div className="relative">
                                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Your name"
                                    className="input-field pl-9"
                                    required
                                />
                            </div>
                        </div>
                    )}
                    <div>
                        <label className="text-xs font-medium text-dark-300 block mb-1.5">Email</label>
                        <div className="relative">
                            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="input-field pl-9"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-medium text-dark-300 block mb-1.5">Password</label>
                        <div className="relative">
                            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="input-field pl-9"
                                required
                                minLength={6}
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full justify-center py-3 disabled:opacity-50"
                    >
                        {loading ? (
                            <span className="animate-spin">⏳</span>
                        ) : (
                            <>
                                <LogIn size={16} />
                                {mode === 'login' ? 'Sign In' : 'Create Account'}
                            </>
                        )}
                    </button>
                </form>

                <div className="my-6 flex items-center gap-3">
                    <div className="flex-1 h-px bg-dark-600" />
                    <span className="text-xs text-dark-400">OR</span>
                    <div className="flex-1 h-px bg-dark-600" />
                </div>

                <div className="space-y-3">
                    <button
                        onClick={handleGoogle}
                        className="btn-secondary w-full justify-center py-2.5"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        Sign in with Google
                    </button>
                    <button
                        onClick={handleGuest}
                        className="btn-ghost w-full justify-center py-2.5"
                    >
                        Continue as Guest <ArrowRight size={14} />
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
