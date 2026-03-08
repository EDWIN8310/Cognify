import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../App';
import { useNavigate } from 'react-router-dom';
import { generateFlashcards, isGeminiReady } from '../services/gemini';
import { addSession } from '../services/storage';
import {
    Layers, Loader2, ChevronLeft, ChevronRight, RotateCcw,
    Shuffle, Sparkles, AlertCircle, Eye, EyeOff,
} from 'lucide-react';

export default function Flashcards() {
    const { currentNotes } = useApp();
    const navigate = useNavigate();
    const [cards, setCards] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [cardCount, setCardCount] = useState(10);
    const [showAll, setShowAll] = useState(false);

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
            const result = await generateFlashcards(currentNotes, cardCount);
            setCards(result.flashcards || []);
            setCurrentIndex(0);
            setFlipped(false);
            if (result.flashcards?.length) {
                addSession({ title: `Flashcards (${result.flashcards.length} cards)`, type: 'flashcards' });
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleShuffle = () => {
        const shuffled = [...cards].sort(() => Math.random() - 0.5);
        setCards(shuffled);
        setCurrentIndex(0);
        setFlipped(false);
    };

    const goTo = (index) => {
        setCurrentIndex(index);
        setFlipped(false);
    };

    const card = cards[currentIndex];

    if (!currentNotes) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto text-center py-20">
                <div className="w-20 h-20 rounded-2xl bg-dark-700/50 flex items-center justify-center mx-auto mb-4">
                    <Layers size={36} className="text-dark-400" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">No Notes Loaded</h2>
                <p className="text-dark-300 mb-6">Upload your study materials first to generate flashcards.</p>
                <button onClick={() => navigate('/upload')} className="btn-primary">Upload Notes</button>
            </motion.div>
        );
    }

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Flashcards</h1>
                <p className="text-dark-300 mt-1">Learn and review with interactive flip cards</p>
            </div>

            {cards.length === 0 && !loading && (
                <div className="glass-card p-6">
                    <h3 className="text-sm font-medium text-white mb-3">Number of Flashcards</h3>
                    <div className="flex gap-3 mb-6">
                        {[5, 10, 20].map((n) => (
                            <button
                                key={n}
                                onClick={() => setCardCount(n)}
                                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${cardCount === n
                                        ? 'bg-accent-green text-white shadow-lg shadow-accent-green/25'
                                        : 'bg-dark-700/50 text-dark-300 hover:text-white hover:bg-dark-600/50'
                                    }`}
                            >
                                {n} Cards
                            </button>
                        ))}
                    </div>
                    <button onClick={handleGenerate} className="btn-primary w-full justify-center py-3">
                        <Sparkles size={16} /> Generate Flashcards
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
                    <div className="w-16 h-16 rounded-2xl bg-accent-green/15 flex items-center justify-center mx-auto mb-4 pulse-glow">
                        <Loader2 size={28} className="text-accent-green animate-spin" />
                    </div>
                    <p className="text-white font-medium">Creating Flashcards...</p>
                    <p className="text-dark-400 text-sm mt-1">Generating {cardCount} cards</p>
                </div>
            )}

            {/* Flashcard Display */}
            {cards.length > 0 && !showAll && (
                <>
                    {/* Progress */}
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-dark-300">Card {currentIndex + 1} of {cards.length}</span>
                        <div className="flex gap-2">
                            <button onClick={handleShuffle} className="btn-ghost text-xs">
                                <Shuffle size={14} /> Shuffle
                            </button>
                            <button onClick={() => setShowAll(true)} className="btn-ghost text-xs">
                                <Eye size={14} /> Show All
                            </button>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1.5 bg-dark-600 rounded-full overflow-hidden">
                        <motion.div
                            animate={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
                            className="h-full bg-gradient-to-r from-accent-green to-accent-blue rounded-full"
                        />
                    </div>

                    {/* Card */}
                    <div className="flex justify-center">
                        <motion.div
                            className="flip-card w-full max-w-lg cursor-pointer"
                            onClick={() => setFlipped(!flipped)}
                            style={{ minHeight: '280px' }}
                        >
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={`${currentIndex}-${flipped}`}
                                    initial={{ rotateY: flipped ? -90 : 90, opacity: 0 }}
                                    animate={{ rotateY: 0, opacity: 1 }}
                                    exit={{ rotateY: flipped ? 90 : -90, opacity: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className={`glass-card p-8 flex flex-col items-center justify-center text-center min-h-[280px]
                    ${flipped ? 'border-accent-green/30' : 'border-primary-500/30'}`}
                                >
                                    <span className={`text-xs font-medium mb-4 px-3 py-1 rounded-full
                    ${flipped ? 'bg-accent-green/15 text-accent-green' : 'bg-primary-500/15 text-primary-400'}`}>
                                        {flipped ? 'ANSWER' : 'QUESTION'}
                                    </span>
                                    <p className="text-lg text-white font-medium leading-relaxed">
                                        {flipped ? card.back : card.front}
                                    </p>
                                    <p className="text-xs text-dark-400 mt-6">
                                        {flipped ? 'Click to see question' : 'Click to reveal answer'}
                                    </p>
                                </motion.div>
                            </AnimatePresence>
                        </motion.div>
                    </div>

                    {/* Navigation */}
                    <div className="flex justify-center gap-4">
                        <button
                            onClick={() => goTo(Math.max(0, currentIndex - 1))}
                            disabled={currentIndex === 0}
                            className="btn-secondary disabled:opacity-30"
                        >
                            <ChevronLeft size={16} /> Previous
                        </button>
                        <button
                            onClick={() => goTo(Math.min(cards.length - 1, currentIndex + 1))}
                            disabled={currentIndex === cards.length - 1}
                            className="btn-primary"
                        >
                            Next <ChevronRight size={16} />
                        </button>
                    </div>

                    {/* Card Dots */}
                    <div className="flex justify-center gap-1.5 flex-wrap">
                        {cards.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => goTo(i)}
                                className={`w-2.5 h-2.5 rounded-full transition-all ${i === currentIndex ? 'bg-primary-500 scale-125' :
                                        i < currentIndex ? 'bg-accent-green/50' : 'bg-dark-500'
                                    }`}
                            />
                        ))}
                    </div>

                    {/* Controls */}
                    <div className="flex gap-3">
                        <button onClick={() => { setCards([]); setCurrentIndex(0); }} className="btn-secondary">
                            <RotateCcw size={14} /> New Set
                        </button>
                        <button onClick={() => navigate('/quiz')} className="btn-primary">
                            Try Quiz →
                        </button>
                    </div>
                </>
            )}

            {/* Show All View */}
            {showAll && cards.length > 0 && (
                <>
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-dark-300">{cards.length} flashcards</span>
                        <button onClick={() => setShowAll(false)} className="btn-ghost text-xs">
                            <EyeOff size={14} /> Card View
                        </button>
                    </div>
                    <div className="grid gap-3">
                        {cards.map((c, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.03 }}
                                className="glass-card p-4"
                            >
                                <div className="flex gap-4">
                                    <span className="text-xs font-bold text-primary-400 mt-0.5">Q{i + 1}</span>
                                    <div>
                                        <p className="text-sm text-white font-medium">{c.front}</p>
                                        <p className="text-sm text-dark-300 mt-1">{c.back}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </>
            )}
        </motion.div>
    );
}
