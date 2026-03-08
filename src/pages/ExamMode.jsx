import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../App';
import { useNavigate } from 'react-router-dom';
import { generateExamQuestions, isGeminiReady } from '../services/gemini';
import { addSession } from '../services/storage';
import {
    GraduationCap, Loader2, Clock, AlertTriangle, AlertCircle,
    CheckCircle2, XCircle, Trophy, Play, Sparkles, Shield,
} from 'lucide-react';

export default function ExamMode() {
    const { currentNotes } = useApp();
    const navigate = useNavigate();
    const [exam, setExam] = useState(null);
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [started, setStarted] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);
    const [score, setScore] = useState(0);
    const [questionCount, setQuestionCount] = useState(10);
    const [timeDuration, setTimeDuration] = useState(30);
    const timerRef = useRef(null);

    useEffect(() => {
        if (started && timeLeft > 0 && !submitted) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current);
                        handleSubmit();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timerRef.current);
        }
    }, [started, submitted]);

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
        try {
            const result = await generateExamQuestions(currentNotes, questionCount, timeDuration);
            setExam(result);
            setTimeLeft(timeDuration * 60);
            setAnswers({});
            setSubmitted(false);
            setStarted(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = () => {
        clearInterval(timerRef.current);
        let totalScore = 0;
        exam.questions.forEach((q, i) => {
            if (answers[i] === q.correctAnswer) totalScore += q.marks || 2;
        });
        setScore(totalScore);
        setSubmitted(true);
        addSession({
            title: `Exam: ${exam.examTitle} (${totalScore}/${exam.totalMarks})`,
            type: 'exam',
        });
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const timePercent = exam ? (timeLeft / (timeDuration * 60)) * 100 : 100;

    if (!currentNotes) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto text-center py-20">
                <div className="w-20 h-20 rounded-2xl bg-dark-700/50 flex items-center justify-center mx-auto mb-4">
                    <GraduationCap size={36} className="text-dark-400" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">No Notes Loaded</h2>
                <p className="text-dark-300 mb-6">Upload your study materials first to start an exam.</p>
                <button onClick={() => navigate('/upload')} className="btn-primary">Upload Notes</button>
            </motion.div>
        );
    }

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
            {/* Header */}
            {!started && !submitted && (
                <>
                    <div className="text-center">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-danger flex items-center justify-center mx-auto mb-4">
                            <GraduationCap size={32} className="text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-white">Exam Mode</h1>
                        <p className="text-dark-300 mt-1">Simulate a real exam environment</p>
                    </div>

                    {!exam && !loading && (
                        <div className="glass-card p-6 space-y-6">
                            <div>
                                <h3 className="text-sm font-medium text-white mb-3">Questions</h3>
                                <div className="flex gap-3">
                                    {[5, 10, 20].map((n) => (
                                        <button
                                            key={n}
                                            onClick={() => setQuestionCount(n)}
                                            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${questionCount === n
                                                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                                                    : 'bg-dark-700/50 text-dark-300 hover:text-white hover:bg-dark-600/50'
                                                }`}
                                        >
                                            {n}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-white mb-3">Time (minutes)</h3>
                                <div className="flex gap-3">
                                    {[15, 30, 45, 60].map((n) => (
                                        <button
                                            key={n}
                                            onClick={() => setTimeDuration(n)}
                                            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${timeDuration === n
                                                    ? 'bg-danger text-white shadow-lg shadow-danger/25'
                                                    : 'bg-dark-700/50 text-dark-300 hover:text-white hover:bg-dark-600/50'
                                                }`}
                                        >
                                            {n} min
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button onClick={handleGenerate} className="btn-primary w-full justify-center py-3">
                                <Sparkles size={16} /> Generate Exam
                            </button>
                        </div>
                    )}

                    {exam && (
                        <div className="glass-card p-6 text-center space-y-4">
                            <h2 className="text-lg font-bold text-white">{exam.examTitle}</h2>
                            <div className="flex justify-center gap-6">
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-primary-400">{exam.questions.length}</p>
                                    <p className="text-xs text-dark-400">Questions</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-danger">{timeDuration} min</p>
                                    <p className="text-xs text-dark-400">Duration</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-bold text-accent-yellow">{exam.totalMarks}</p>
                                    <p className="text-xs text-dark-400">Total Marks</p>
                                </div>
                            </div>
                            <div className="bg-dark-700/30 rounded-xl p-4 text-left">
                                <div className="flex items-center gap-2 text-warning text-sm mb-2">
                                    <AlertTriangle size={14} />
                                    <span className="font-medium">Exam Rules</span>
                                </div>
                                <ul className="text-xs text-dark-300 space-y-1">
                                    <li>• Timer starts when you click "Start Exam"</li>
                                    <li>• You cannot pause or navigate away</li>
                                    <li>• Unanswered questions will be marked as wrong</li>
                                    <li>• Results shown after submission or time expires</li>
                                </ul>
                            </div>
                            <button
                                onClick={() => setStarted(true)}
                                className="btn-primary w-full justify-center py-3 text-base"
                            >
                                <Play size={16} /> Start Exam
                            </button>
                        </div>
                    )}
                </>
            )}

            {error && (
                <div className="glass-card p-4 border-danger/30 flex items-center gap-3">
                    <AlertCircle size={18} className="text-danger" />
                    <p className="text-sm text-danger">{error}</p>
                </div>
            )}

            {loading && (
                <div className="glass-card p-12 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-danger/15 flex items-center justify-center mx-auto mb-4 pulse-glow">
                        <Loader2 size={28} className="text-danger animate-spin" />
                    </div>
                    <p className="text-white font-medium">Preparing Exam...</p>
                    <p className="text-dark-400 text-sm mt-1">Creating {questionCount} exam-level questions</p>
                </div>
            )}

            {/* Active Exam */}
            {started && !submitted && exam && (
                <>
                    {/* Timer Bar */}
                    <div className="sticky top-0 z-30 glass-card p-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Shield size={16} className="text-primary-400" />
                            <span className="text-sm font-medium text-white">{exam.examTitle}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="h-2 w-32 bg-dark-600 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-1000 ${timePercent > 50 ? 'bg-accent-green' :
                                            timePercent > 20 ? 'bg-warning' : 'bg-danger animate-pulse'
                                        }`}
                                    style={{ width: `${timePercent}%` }}
                                />
                            </div>
                            <span className={`text-sm font-mono font-bold ${timePercent <= 20 ? 'text-danger animate-pulse' : 'text-white'}`}>
                                <Clock size={14} className="inline mr-1" />
                                {formatTime(timeLeft)}
                            </span>
                        </div>
                    </div>

                    {/* Questions */}
                    <div className="space-y-4">
                        {exam.questions.map((q, qi) => (
                            <div key={qi} className="glass-card p-6">
                                <div className="flex items-start gap-3 mb-4">
                                    <span className="w-7 h-7 rounded-lg bg-dark-600/50 text-dark-200 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                        {qi + 1}
                                    </span>
                                    <div>
                                        <p className="text-white font-medium">{q.question}</p>
                                        <span className="text-xs text-dark-400 mt-1">{q.marks || 2} marks</span>
                                    </div>
                                </div>
                                <div className="grid gap-2 ml-10">
                                    {q.options.map((option, oi) => (
                                        <button
                                            key={oi}
                                            onClick={() => setAnswers({ ...answers, [qi]: oi })}
                                            className={`text-left p-3 rounded-xl text-sm transition-all border ${answers[qi] === oi
                                                    ? 'bg-primary-500/15 border-primary-500/30 text-primary-400'
                                                    : 'bg-dark-700/30 border-dark-600/30 text-dark-200 hover:bg-dark-700/50'
                                                }`}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={handleSubmit}
                        className="btn-primary w-full justify-center py-3 bg-gradient-to-r from-danger to-accent-pink"
                    >
                        Submit Exam
                    </button>
                </>
            )}

            {/* Results */}
            {submitted && exam && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6"
                >
                    <div className="glass-card p-8 text-center">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-accent-blue flex items-center justify-center mx-auto mb-4">
                            <Trophy size={36} className="text-white" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-1">{score} / {exam.totalMarks}</h2>
                        <p className="text-dark-300 mb-2">
                            {score >= exam.totalMarks * 0.8 ? '🎉 Excellent!' :
                                score >= exam.totalMarks * 0.6 ? '👏 Good job!' :
                                    score >= exam.totalMarks * 0.4 ? '📚 Keep practicing!' :
                                        '💪 More study needed'}
                        </p>
                        <p className="text-sm text-dark-400">
                            {Object.keys(answers).length} of {exam.questions.length} answered •
                            Time used: {formatTime((timeDuration * 60) - timeLeft)}
                        </p>
                    </div>

                    {/* Per-question breakdown */}
                    <div className="space-y-3">
                        <h3 className="text-lg font-semibold text-white">Detailed Results</h3>
                        {exam.questions.map((q, qi) => {
                            const isCorrect = answers[qi] === q.correctAnswer;
                            return (
                                <div key={qi} className={`glass-card p-4 ${isCorrect ? 'border-success/20' : 'border-danger/20'}`}>
                                    <div className="flex items-start gap-3">
                                        {isCorrect
                                            ? <CheckCircle2 size={18} className="text-success flex-shrink-0 mt-0.5" />
                                            : <XCircle size={18} className="text-danger flex-shrink-0 mt-0.5" />
                                        }
                                        <div className="flex-1">
                                            <p className="text-sm text-white font-medium">{q.question}</p>
                                            {!isCorrect && (
                                                <p className="text-xs text-success mt-1">
                                                    Correct: {q.options[q.correctAnswer]}
                                                </p>
                                            )}
                                            {q.explanation && (
                                                <p className="text-xs text-dark-400 mt-1">{q.explanation}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex gap-3">
                        <button onClick={() => { setExam(null); setStarted(false); setSubmitted(false); }} className="btn-secondary">
                            <Sparkles size={14} /> New Exam
                        </button>
                        <button onClick={() => navigate('/revision')} className="btn-primary">
                            Revision Plan →
                        </button>
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}
