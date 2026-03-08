import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import {
    Upload,
    HelpCircle,
    Layers,
    FileText,
    Calendar,
    GraduationCap,
    TrendingUp,
    Clock,
    Sparkles,
    ArrowRight,
    Trash2,
} from 'lucide-react';
import { getSessions, deleteSession as removeSession } from '../services/storage';
import { useState, useEffect } from 'react';

const quickActions = [
    { icon: Upload, label: 'Upload Notes', desc: 'PDF, Text, or Images', to: '/upload', gradient: 'from-primary-500 to-accent-blue' },
    { icon: HelpCircle, label: 'Generate Quiz', desc: 'MCQ from your notes', to: '/quiz', gradient: 'from-accent-pink to-danger' },
    { icon: Layers, label: 'Flashcards', desc: 'Learn with flip cards', to: '/flashcards', gradient: 'from-accent-green to-accent-blue' },
    { icon: FileText, label: 'Smart Summary', desc: 'AI-powered summaries', to: '/summary', gradient: 'from-accent-yellow to-accent-orange' },
];

const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } },
};

export default function Dashboard() {
    const navigate = useNavigate();
    const { user, currentNotes } = useApp();
    const [sessions, setSessions] = useState([]);

    useEffect(() => {
        setSessions(getSessions());
    }, []);

    const handleDelete = (id) => {
        const updated = removeSession(id);
        setSessions(updated);
    };

    const completedItems = sessions.length;
    const progressPercent = Math.min(completedItems * 10, 100);

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="max-w-7xl mx-auto space-y-8"
        >
            {/* Welcome Hero */}
            <motion.div variants={item} className="glass-card p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-primary-500/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-accent-blue/10 to-transparent rounded-full translate-y-1/2 -translate-x-1/2" />
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles size={20} className="text-primary-400" />
                        <span className="text-sm font-medium text-primary-400">AI Study Assistant</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                        Welcome back, <span className="gradient-text">{user?.displayName || 'Student'}</span>!
                    </h1>
                    <p className="text-dark-300 text-lg max-w-xl">
                        Upload your notes and let AI help you study smarter. Generate summaries, quizzes, and flashcards instantly.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        <button onClick={() => navigate('/upload')} className="btn-primary">
                            <Upload size={16} /> Start Studying
                        </button>
                        <button onClick={() => navigate('/exam')} className="btn-secondary">
                            <GraduationCap size={16} /> Exam Mode
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={item}>
                <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {quickActions.map((action) => (
                        <motion.button
                            key={action.to}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => navigate(action.to)}
                            className="glass-card p-5 text-left group"
                        >
                            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center mb-3
                shadow-lg group-hover:shadow-xl transition-shadow`}>
                                <action.icon size={20} className="text-white" />
                            </div>
                            <h3 className="font-semibold text-white text-sm">{action.label}</h3>
                            <p className="text-dark-300 text-xs mt-1">{action.desc}</p>
                            <ArrowRight size={14} className="text-dark-400 group-hover:text-primary-400 mt-3 transition-colors" />
                        </motion.button>
                    ))}
                </div>
            </motion.div>

            {/* Progress & Recent Sessions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Progress */}
                <motion.div variants={item} className="glass-card p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <TrendingUp size={18} className="text-accent-green" />
                        <h3 className="font-semibold text-white">Study Progress</h3>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between text-sm mb-1.5">
                                <span className="text-dark-300">Sessions Completed</span>
                                <span className="text-primary-400 font-medium">{completedItems}</span>
                            </div>
                            <div className="h-2.5 bg-dark-600 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progressPercent}%` }}
                                    transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
                                    className="h-full bg-gradient-to-r from-primary-500 to-accent-blue rounded-full"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mt-4">
                            <div className="bg-dark-700/50 rounded-xl p-3 text-center">
                                <p className="text-2xl font-bold text-white">{sessions.filter(s => s.type === 'quiz').length}</p>
                                <p className="text-xs text-dark-300">Quizzes</p>
                            </div>
                            <div className="bg-dark-700/50 rounded-xl p-3 text-center">
                                <p className="text-2xl font-bold text-white">{sessions.filter(s => s.type === 'flashcards').length}</p>
                                <p className="text-xs text-dark-300">Flashcards</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Recent Sessions */}
                <motion.div variants={item} className="glass-card p-6 lg:col-span-2">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Clock size={18} className="text-accent-yellow" />
                            <h3 className="font-semibold text-white">Recent Sessions</h3>
                        </div>
                    </div>
                    {sessions.length === 0 ? (
                        <div className="text-center py-10">
                            <div className="w-16 h-16 rounded-2xl bg-dark-700/50 flex items-center justify-center mx-auto mb-3">
                                <FileText size={28} className="text-dark-400" />
                            </div>
                            <p className="text-dark-300 text-sm">No sessions yet. Upload your first notes to get started!</p>
                            <button onClick={() => navigate('/upload')} className="btn-primary mt-4 text-sm">
                                <Upload size={14} /> Upload Notes
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                            {sessions.slice(0, 8).map((session) => (
                                <div
                                    key={session.id}
                                    className="flex items-center justify-between p-3 rounded-xl bg-dark-700/30 hover:bg-dark-700/50 transition-all group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${session.type === 'quiz' ? 'bg-accent-pink/15 text-accent-pink' :
                                                session.type === 'flashcards' ? 'bg-accent-green/15 text-accent-green' :
                                                    session.type === 'summary' ? 'bg-accent-yellow/15 text-accent-yellow' :
                                                        session.type === 'exam' ? 'bg-primary-500/15 text-primary-400' :
                                                            'bg-accent-blue/15 text-accent-blue'
                                            }`}>
                                            {session.type === 'quiz' ? <HelpCircle size={16} /> :
                                                session.type === 'flashcards' ? <Layers size={16} /> :
                                                    session.type === 'summary' ? <FileText size={16} /> :
                                                        session.type === 'exam' ? <GraduationCap size={16} /> :
                                                            <Calendar size={16} />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-white">{session.title}</p>
                                            <p className="text-xs text-dark-400">
                                                {new Date(session.createdAt).toLocaleDateString()} · {session.type}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(session.id)}
                                        className="p-1.5 rounded-lg text-dark-400 hover:text-danger hover:bg-danger/10 opacity-0 group-hover:opacity-100 transition-all"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Current Notes Indicator */}
            {currentNotes && (
                <motion.div variants={item} className="glass-card p-4 border-primary-500/30">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 bg-accent-green rounded-full animate-pulse" />
                            <p className="text-sm text-dark-200">
                                <span className="font-medium text-white">Notes loaded</span> — Ready to generate quizzes, flashcards, and summaries
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => navigate('/summary')} className="btn-ghost text-xs py-1.5 px-3">Summary</button>
                            <button onClick={() => navigate('/quiz')} className="btn-ghost text-xs py-1.5 px-3">Quiz</button>
                            <button onClick={() => navigate('/flashcards')} className="btn-ghost text-xs py-1.5 px-3">Flashcards</button>
                        </div>
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}
