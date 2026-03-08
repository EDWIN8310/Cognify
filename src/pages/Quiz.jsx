import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../App';
import { useNavigate } from 'react-router-dom';
import { generateQuiz, isGeminiReady } from '../services/gemini';
import { addSession } from '../services/storage';
import {
    HelpCircle, Loader2, CheckCircle2, XCircle, AlertCircle,
    RotateCcw, Sparkles, Trophy, ArrowRight,
} from 'lucide-react';

export default function Quiz() {
    const { currentNotes } = useApp();
    const navigate = useNavigate();
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [questionCount, setQuestionCount] = useState(5);
    const [score, setScore] = useState(0);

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
        setSubmitted(false);
        setAnswers({});
        try {
            const result = await generateQuiz(currentNotes, questionCount);
            setQuestions(result.questions || []);
            if (result.questions?.length) {
                addSession({ title: `Quiz (${result.questions.length} questions)`, type: 'quiz' });
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = () => {
        let correct = 0;
        questions.forEach((q, i) => {
            if (answers[i] === q.correctAnswer) correct++;
        });
        setScore(correct);
        setSubmitted(true);
    };

    const handleRetake = () => {
        setAnswers({});
        setSubmitted(false);
        setScore(0);
    };

    if (!currentNotes) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto text-center py-20">
                <div className="w-20 h-20 rounded-2xl bg-dark-700/50 flex items-center justify-center mx-auto mb-4">
                    <HelpCircle size={36} className="text-dark-400" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">No Notes Loaded</h2>
                <p className="text-dark-300 mb-6">Upload your study materials first to generate quizzes.</p>
                <button onClick={() => navigate('/upload')} className="btn-primary">Upload Notes</button>
            </motion.div>
        );
    }

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Quiz Generator</h1>
                <p className="text-dark-300 mt-1">Test your knowledge with AI-generated MCQs</p>
            </div>

            {/* Controls */}
            {!submitted && questions.length === 0 && !loading && (
                <div className="glass-card p-6">
                    <h3 className="text-sm font-medium text-white mb-3">Number of Questions</h3>
                    <div className="flex gap-3 mb-6">
                        {[5, 10, 20].map((n) => (
                            <button
                                key={n}
                                onClick={() => setQuestionCount(n)}
                                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${questionCount === n
                                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                                        : 'bg-dark-700/50 text-dark-300 hover:text-white hover:bg-dark-600/50'
                                    }`}
                            >
                                {n} Questions
                            </button>
                        ))}
                    </div>
                    <button onClick={handleGenerate} className="btn-primary w-full justify-center py-3">
                        <Sparkles size={16} /> Generate Quiz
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
                    <div className="w-16 h-16 rounded-2xl bg-accent-pink/15 flex items-center justify-center mx-auto mb-4 pulse-glow">
                        <Loader2 size={28} className="text-accent-pink animate-spin" />
                    </div>
                    <p className="text-white font-medium">Creating your quiz...</p>
                    <p className="text-dark-400 text-sm mt-1">Generating {questionCount} questions</p>
                </div>
            )}

            {/* Score Card */}
            <AnimatePresence>
                {submitted && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="glass-card p-8 text-center"
                    >
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-accent-blue flex items-center justify-center mx-auto mb-4">
                            <Trophy size={36} className="text-white" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-1">
                            {score} / {questions.length}
                        </h2>
                        <p className="text-dark-300">
                            {score === questions.length ? '🎉 Perfect Score!' :
                                score >= questions.length * 0.7 ? '👏 Great job!' :
                                    score >= questions.length * 0.5 ? '📚 Keep studying!' :
                                        '💪 You can do better!'}
                        </p>
                        <div className="w-full h-3 bg-dark-600 rounded-full mt-4 overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(score / questions.length) * 100}%` }}
                                transition={{ duration: 1, delay: 0.3 }}
                                className={`h-full rounded-full ${score >= questions.length * 0.7 ? 'bg-gradient-to-r from-success to-accent-green' :
                                        score >= questions.length * 0.5 ? 'bg-gradient-to-r from-warning to-accent-yellow' :
                                            'bg-gradient-to-r from-danger to-accent-pink'
                                    }`}
                            />
                        </div>
                        <div className="flex gap-3 justify-center mt-6">
                            <button onClick={handleRetake} className="btn-secondary">
                                <RotateCcw size={14} /> Retake
                            </button>
                            <button onClick={() => { setQuestions([]); setSubmitted(false); }} className="btn-primary">
                                <Sparkles size={14} /> New Quiz
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Questions */}
            {questions.length > 0 && (
                <div className="space-y-4">
                    {questions.map((q, qi) => (
                        <motion.div
                            key={qi}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: qi * 0.05 }}
                            className="glass-card p-6"
                        >
                            <div className="flex items-start gap-3 mb-4">
                                <span className="w-7 h-7 rounded-lg bg-primary-500/15 text-primary-400 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                    {qi + 1}
                                </span>
                                <p className="text-white font-medium">{q.question}</p>
                            </div>
                            <div className="grid gap-2 ml-10">
                                {q.options.map((option, oi) => {
                                    const isSelected = answers[qi] === oi;
                                    const isCorrect = submitted && oi === q.correctAnswer;
                                    const isWrong = submitted && isSelected && oi !== q.correctAnswer;

                                    return (
                                        <button
                                            key={oi}
                                            onClick={() => !submitted && setAnswers({ ...answers, [qi]: oi })}
                                            disabled={submitted}
                                            className={`
                        text-left p-3 rounded-xl text-sm transition-all border
                        ${isCorrect ? 'bg-success/15 border-success/30 text-success' :
                                                    isWrong ? 'bg-danger/15 border-danger/30 text-danger' :
                                                        isSelected ? 'bg-primary-500/15 border-primary-500/30 text-primary-400' :
                                                            'bg-dark-700/30 border-dark-600/30 text-dark-200 hover:bg-dark-700/50 hover:border-dark-500'}
                      `}
                                        >
                                            <div className="flex items-center gap-2">
                                                {submitted && isCorrect && <CheckCircle2 size={16} className="text-success" />}
                                                {submitted && isWrong && <XCircle size={16} className="text-danger" />}
                                                <span>{option}</span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                            {submitted && q.explanation && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="ml-10 mt-3 p-3 rounded-xl bg-dark-700/30 text-xs text-dark-300"
                                >
                                    <span className="font-medium text-dark-200">Explanation:</span> {q.explanation}
                                </motion.div>
                            )}
                        </motion.div>
                    ))}

                    {!submitted && (
                        <button
                            onClick={handleSubmit}
                            disabled={Object.keys(answers).length < questions.length}
                            className="btn-primary w-full justify-center py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Submit Quiz <ArrowRight size={16} />
                        </button>
                    )}
                </div>
            )}
        </motion.div>
    );
}
