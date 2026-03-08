import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../App';
import { useNavigate } from 'react-router-dom';
import { summarizeNotes, isGeminiReady } from '../services/gemini';
import { addSession } from '../services/storage';
import { FileText, Sparkles, List, FlaskConical, Lightbulb, Loader2, Copy, Check, Download, AlertCircle } from 'lucide-react';
import jsPDF from 'jspdf';

export default function Summary() {
    const { currentNotes } = useApp();
    const navigate = useNavigate();
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (currentNotes && !summary && !loading) {
            generateSummary();
        }
    }, [currentNotes]);

    const generateSummary = async () => {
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
            const result = await summarizeNotes(currentNotes);
            setSummary(result);
            addSession({ title: 'Summary Generated', type: 'summary' });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        if (!summary) return;
        const text = `Summary:\n${summary.shortSummary}\n\nKey Points:\n${summary.keyPoints.map(p => `• ${p}`).join('\n')}\n\nFormulas:\n${summary.importantFormulas.map(f => `• ${f}`).join('\n')}\n\nExam Tips:\n${summary.examTips.map(t => `• ${t}`).join('\n')}`;
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleExportPDF = () => {
        if (!summary) return;
        const doc = new jsPDF();
        const margin = 20;
        let y = margin;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(20);
        doc.text('StudyGenius - Smart Summary', margin, y);
        y += 15;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('Summary', margin, y);
        y += 8;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        const summaryLines = doc.splitTextToSize(summary.shortSummary, 170);
        doc.text(summaryLines, margin, y);
        y += summaryLines.length * 5 + 10;

        if (summary.keyPoints.length > 0) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(14);
            doc.text('Key Points', margin, y);
            y += 8;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            summary.keyPoints.forEach((point) => {
                if (y > 270) { doc.addPage(); y = margin; }
                const lines = doc.splitTextToSize(`• ${point}`, 170);
                doc.text(lines, margin, y);
                y += lines.length * 5 + 3;
            });
            y += 7;
        }

        if (summary.importantFormulas.length > 0) {
            if (y > 250) { doc.addPage(); y = margin; }
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(14);
            doc.text('Important Formulas', margin, y);
            y += 8;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            summary.importantFormulas.forEach((f) => {
                if (y > 270) { doc.addPage(); y = margin; }
                const lines = doc.splitTextToSize(`• ${f}`, 170);
                doc.text(lines, margin, y);
                y += lines.length * 5 + 3;
            });
            y += 7;
        }

        if (summary.examTips.length > 0) {
            if (y > 250) { doc.addPage(); y = margin; }
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(14);
            doc.text('Exam Tips', margin, y);
            y += 8;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            summary.examTips.forEach((t) => {
                if (y > 270) { doc.addPage(); y = margin; }
                const lines = doc.splitTextToSize(`• ${t}`, 170);
                doc.text(lines, margin, y);
                y += lines.length * 5 + 3;
            });
        }

        doc.save('StudyGenius_Summary.pdf');
    };

    if (!currentNotes) {
        return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto text-center py-20">
                <div className="w-20 h-20 rounded-2xl bg-dark-700/50 flex items-center justify-center mx-auto mb-4">
                    <FileText size={36} className="text-dark-400" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">No Notes Loaded</h2>
                <p className="text-dark-300 mb-6">Upload your study materials first to generate a smart summary.</p>
                <button onClick={() => navigate('/upload')} className="btn-primary">Upload Notes</button>
            </motion.div>
        );
    }

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Smart Summary</h1>
                    <p className="text-dark-300 mt-1">AI-generated summary of your study materials</p>
                </div>
                {summary && (
                    <div className="flex gap-2">
                        <button onClick={handleCopy} className="btn-ghost text-sm">
                            {copied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                            {copied ? 'Copied!' : 'Copy'}
                        </button>
                        <button onClick={handleExportPDF} className="btn-secondary text-sm">
                            <Download size={14} /> Export PDF
                        </button>
                    </div>
                )}
            </div>

            {loading && (
                <div className="glass-card p-12 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-primary-500/15 flex items-center justify-center mx-auto mb-4 pulse-glow">
                        <Loader2 size={28} className="text-primary-400 animate-spin" />
                    </div>
                    <p className="text-white font-medium">Generating Summary...</p>
                    <p className="text-dark-400 text-sm mt-1">AI is analyzing your notes</p>
                </div>
            )}

            {error && (
                <div className="glass-card p-4 border-danger/30 flex items-center gap-3">
                    <AlertCircle size={18} className="text-danger flex-shrink-0" />
                    <p className="text-sm text-danger">{error}</p>
                    <button onClick={() => navigate('/settings')} className="btn-ghost text-xs ml-auto">Settings</button>
                </div>
            )}

            {summary && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="space-y-4"
                >
                    {/* Short Summary */}
                    <div className="glass-card p-6">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-primary-500/15 flex items-center justify-center">
                                <Sparkles size={16} className="text-primary-400" />
                            </div>
                            <h3 className="font-semibold text-white">Summary</h3>
                        </div>
                        <p className="text-dark-200 leading-relaxed">{summary.shortSummary}</p>
                    </div>

                    {/* Key Points */}
                    {summary.keyPoints.length > 0 && (
                        <div className="glass-card p-6">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 rounded-lg bg-accent-green/15 flex items-center justify-center">
                                    <List size={16} className="text-accent-green" />
                                </div>
                                <h3 className="font-semibold text-white">Key Points</h3>
                            </div>
                            <ul className="space-y-2">
                                {summary.keyPoints.map((point, i) => (
                                    <motion.li
                                        key={i}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="flex items-start gap-3 text-dark-200 text-sm"
                                    >
                                        <span className="w-5 h-5 rounded-full bg-accent-green/15 text-accent-green flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                                            {i + 1}
                                        </span>
                                        {point}
                                    </motion.li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Important Formulas */}
                    {summary.importantFormulas.length > 0 && (
                        <div className="glass-card p-6">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 rounded-lg bg-accent-yellow/15 flex items-center justify-center">
                                    <FlaskConical size={16} className="text-accent-yellow" />
                                </div>
                                <h3 className="font-semibold text-white">Important Formulas</h3>
                            </div>
                            <div className="space-y-2">
                                {summary.importantFormulas.map((formula, i) => (
                                    <div key={i} className="px-4 py-2.5 bg-dark-700/50 rounded-xl text-sm text-accent-yellow font-mono">
                                        {formula}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Exam Tips */}
                    {summary.examTips.length > 0 && (
                        <div className="glass-card p-6">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-8 h-8 rounded-lg bg-accent-pink/15 flex items-center justify-center">
                                    <Lightbulb size={16} className="text-accent-pink" />
                                </div>
                                <h3 className="font-semibold text-white">Exam Tips</h3>
                            </div>
                            <ul className="space-y-2">
                                {summary.examTips.map((tip, i) => (
                                    <li key={i} className="flex items-start gap-3 text-dark-200 text-sm">
                                        <Lightbulb size={14} className="text-accent-pink flex-shrink-0 mt-0.5" />
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </motion.div>
            )}

            {!loading && summary && (
                <div className="flex gap-3">
                    <button onClick={generateSummary} className="btn-secondary">
                        <Sparkles size={14} /> Regenerate
                    </button>
                    <button onClick={() => navigate('/quiz')} className="btn-primary">
                        Generate Quiz →
                    </button>
                </div>
            )}
        </motion.div>
    );
}
