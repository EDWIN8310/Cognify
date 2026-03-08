import { useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../App';
import { useNavigate } from 'react-router-dom';
import { generateRevisionPlan, isGeminiReady } from '../services/gemini';
import { addSession } from '../services/storage';
import {
    Calendar, Loader2, CheckCircle2, Circle, Sparkles,
    AlertCircle, Clock, Target, BookOpen,
} from 'lucide-react';

export default function Revision() {
    const { currentNotes } = useApp();
    const navigate = useNavigate();
    const [plan, setPlan] = useState([]);
    const [completed, setCompleted] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [days, setDays] = useState(7);

    const handleGenerate = async () => {
        if (!currentNotes) {
            setError('No notes loaded. Please upload notes first.');
            return;
        }
        if (!isGeminiReady()) {
            setError('Gemini API not configured. Please set your API key in Settings.');
            return;
        }
        setLoading(true);
        setError('');
        setCompleted({});
        try {
            const result = await generateRevisionPlan(currentNotes, days);
            setPlan(result.plan || []);
            if (result.plan?.length) {
                addSession({ title: `Revision Plan (${result.plan.length} days)`, type: 'revision' });
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleDay = (day) => {
        setCompleted((prev) => ({ ...prev, [day]: !prev[day] }));
    };

    const completedCount = Object.values(completed).filter(Boolean).length;

    if (!currentNotes) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto text-center py-20">
                <div className="w-20 h-20 rounded-2xl bg-dark-700/50 flex items-center justify-center mx-auto mb-4">
                    <Calendar size={36} className="text-dark-400" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">No Notes Loaded</h2>
                <p className="text-dark-300 mb-6">Upload your study materials first to create a revision plan.</p>
                <button onClick={() => navigate('/upload')} className="btn-primary">Upload Notes</button>
            </motion.div>
        );
    }

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Revision Plan</h1>
                <p className="text-dark-300 mt-1">AI-generated study schedule from your notes</p>
            </div>

            {plan.length === 0 && !loading && (
                <div className="glass-card p-6">
                    <h3 className="text-sm font-medium text-white mb-3">Plan Duration</h3>
                    <div className="flex gap-3 mb-6">
                        {[3, 5, 7, 14].map((n) => (
                            <button
                                key={n}
                                onClick={() => setDays(n)}
                                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${days === n
                                        ? 'bg-accent-blue text-white shadow-lg shadow-accent-blue/25'
                                        : 'bg-dark-700/50 text-dark-300 hover:text-white hover:bg-dark-600/50'
                                    }`}
                            >
                                {n} Days
                            </button>
                        ))}
                    </div>
                    <button onClick={handleGenerate} className="btn-primary w-full justify-center py-3">
                        <Sparkles size={16} /> Generate Plan
                    </button>
                </div>
            )}

            {error && (
                <div className="glass-card p-4 border-danger/30 flex items-center gap-3">
                    <AlertCircle size={18} className="text-danger" />
                    <p className="text-sm text-danger">{error}</p>
                </div>
            )}

            {loading && (
                <div className="glass-card p-12 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-accent-blue/15 flex items-center justify-center mx-auto mb-4 pulse-glow">
                        <Loader2 size={28} className="text-accent-blue animate-spin" />
                    </div>
                    <p className="text-white font-medium">Creating Revision Plan...</p>
                    <p className="text-dark-400 text-sm mt-1">Scheduling {days} days of study</p>
                </div>
            )}

            {plan.length > 0 && (
                <>
                    {/* Progress */}
                    <div className="glass-card p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Target size={18} className="text-accent-blue" />
                            <span className="text-sm text-dark-200">
                                Progress: <span className="text-white font-semibold">{completedCount}</span> / {plan.length} days
                            </span>
                        </div>
                        <div className="h-2 w-32 bg-dark-600 rounded-full overflow-hidden">
                            <motion.div
                                animate={{ width: `${(completedCount / plan.length) * 100}%` }}
                                className="h-full bg-gradient-to-r from-accent-blue to-accent-green rounded-full"
                            />
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="relative">
                        {/* Timeline line */}
                        <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-dark-600" />

                        <div className="space-y-4">
                            {plan.map((day, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="relative pl-12"
                                >
                                    {/* Timeline dot */}
                                    <button
                                        onClick={() => toggleDay(day.day)}
                                        className={`absolute left-3 top-6 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all z-10
                      ${completed[day.day]
                                                ? 'bg-accent-green border-accent-green text-white'
                                                : 'bg-dark-800 border-dark-500 hover:border-primary-500'
                                            }`}
                                    >
                                        {completed[day.day] && <CheckCircle2 size={12} />}
                                    </button>

                                    <div className={`glass-card p-5 transition-all ${completed[day.day] ? 'opacity-60' : ''}`}>
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="font-semibold text-white flex items-center gap-2">
                                                <Calendar size={14} className="text-accent-blue" />
                                                Day {day.day}: {day.title}
                                            </h3>
                                            {day.duration && (
                                                <span className="text-xs text-dark-400 flex items-center gap-1">
                                                    <Clock size={12} /> {day.duration}
                                                </span>
                                            )}
                                        </div>
                                        {day.focus && (
                                            <p className="text-sm text-primary-400 mb-2 flex items-center gap-1">
                                                <BookOpen size={12} />
                                                Focus: {day.focus}
                                            </p>
                                        )}
                                        <ul className="space-y-1">
                                            {day.activities.map((activity, ai) => (
                                                <li key={ai} className="text-sm text-dark-300 flex items-center gap-2">
                                                    <Circle size={6} className="text-dark-500 flex-shrink-0" />
                                                    {activity}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>

                    <button onClick={() => { setPlan([]); setCompleted({}); }} className="btn-secondary">
                        <Sparkles size={14} /> Generate New Plan
                    </button>
                </>
            )}
        </motion.div>
    );
}
