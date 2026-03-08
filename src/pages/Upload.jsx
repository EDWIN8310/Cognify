import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App';
import { Upload as UploadIcon, FileText, Image, File, X, Sparkles, Loader2, Type } from 'lucide-react';
import { processFile } from '../services/fileParser';
import { extractTextFromImage } from '../services/gemini';
import { saveCurrentNotes } from '../services/storage';

export default function Upload() {
    const navigate = useNavigate();
    const { setCurrentNotes } = useApp();
    const [dragOver, setDragOver] = useState(false);
    const [files, setFiles] = useState([]);
    const [textInput, setTextInput] = useState('');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [mode, setMode] = useState('file'); // 'file' or 'text'

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setDragOver(false);
        const droppedFiles = Array.from(e.dataTransfer.files);
        setFiles((prev) => [...prev, ...droppedFiles]);
    }, []);

    const handleFileSelect = (e) => {
        const selectedFiles = Array.from(e.target.files);
        setFiles((prev) => [...prev, ...selectedFiles]);
    };

    const removeFile = (index) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const getFileIcon = (file) => {
        const ext = file.name.split('.').pop().toLowerCase();
        if (ext === 'pdf') return <File size={18} className="text-danger" />;
        if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return <Image size={18} className="text-accent-blue" />;
        return <FileText size={18} className="text-accent-green" />;
    };

    const handleProcess = async () => {
        setError('');
        setProcessing(true);

        try {
            let allText = '';

            if (mode === 'text') {
                if (!textInput.trim()) {
                    setError('Please enter some text');
                    setProcessing(false);
                    return;
                }
                allText = textInput;
            } else {
                if (files.length === 0) {
                    setError('Please upload at least one file');
                    setProcessing(false);
                    return;
                }

                for (const file of files) {
                    try {
                        const text = await processFile(file, extractTextFromImage);
                        allText += text + '\n\n';
                    } catch (err) {
                        setError(`Error processing ${file.name}: ${err.message}`);
                        setProcessing(false);
                        return;
                    }
                }
            }

            setCurrentNotes(allText.trim());
            saveCurrentNotes(allText.trim());
            navigate('/summary');
        } catch (err) {
            setError(err.message);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto space-y-6"
        >
            <div>
                <h1 className="text-2xl font-bold text-white">Upload Study Materials</h1>
                <p className="text-dark-300 mt-1">Upload your notes and let AI process them for you</p>
            </div>

            {/* Mode Tabs */}
            <div className="flex gap-2">
                <button
                    onClick={() => setMode('file')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${mode === 'file'
                            ? 'bg-primary-500/15 text-primary-400 border border-primary-500/30'
                            : 'text-dark-300 hover:text-dark-100 hover:bg-dark-700/50'
                        }`}
                >
                    <UploadIcon size={14} className="inline mr-2" />
                    Upload File
                </button>
                <button
                    onClick={() => setMode('text')}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${mode === 'text'
                            ? 'bg-primary-500/15 text-primary-400 border border-primary-500/30'
                            : 'text-dark-300 hover:text-dark-100 hover:bg-dark-700/50'
                        }`}
                >
                    <Type size={14} className="inline mr-2" />
                    Paste Text
                </button>
            </div>

            {mode === 'file' ? (
                <>
                    {/* Drop Zone */}
                    <div
                        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                        onDragLeave={() => setDragOver(false)}
                        onDrop={handleDrop}
                        className={`
              glass-card p-12 border-2 border-dashed transition-all text-center cursor-pointer
              ${dragOver ? 'border-primary-500 bg-primary-500/5' : 'border-dark-500 hover:border-dark-400'}
            `}
                        onClick={() => document.getElementById('file-input').click()}
                    >
                        <input
                            id="file-input"
                            type="file"
                            multiple
                            accept=".pdf,.txt,.md,.text,.png,.jpg,.jpeg,.webp"
                            onChange={handleFileSelect}
                            className="hidden"
                        />
                        <div className={`w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center
              ${dragOver ? 'bg-primary-500/20' : 'bg-dark-700/50'} transition-colors`}>
                            <UploadIcon size={28} className={dragOver ? 'text-primary-400' : 'text-dark-400'} />
                        </div>
                        <p className="text-white font-medium">
                            {dragOver ? 'Drop files here' : 'Drag & drop files here'}
                        </p>
                        <p className="text-dark-400 text-sm mt-1">or click to browse</p>
                        <div className="flex justify-center gap-3 mt-4">
                            <span className="px-2.5 py-1 rounded-lg bg-dark-700/50 text-xs text-dark-300">PDF</span>
                            <span className="px-2.5 py-1 rounded-lg bg-dark-700/50 text-xs text-dark-300">TXT</span>
                            <span className="px-2.5 py-1 rounded-lg bg-dark-700/50 text-xs text-dark-300">Images</span>
                        </div>
                    </div>

                    {/* File List */}
                    {files.length > 0 && (
                        <div className="space-y-2">
                            {files.map((file, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="glass-card p-3 flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-3">
                                        {getFileIcon(file)}
                                        <div>
                                            <p className="text-sm text-white font-medium">{file.name}</p>
                                            <p className="text-xs text-dark-400">{(file.size / 1024).toFixed(1)} KB</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => removeFile(index)}
                                        className="p-1.5 rounded-lg text-dark-400 hover:text-danger hover:bg-danger/10 transition-all"
                                    >
                                        <X size={16} />
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </>
            ) : (
                /* Text Input */
                <div className="glass-card p-1">
                    <textarea
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder="Paste your study notes here...&#10;&#10;You can paste from textbooks, lecture notes, or any study material."
                        className="w-full h-64 bg-transparent border-none outline-none resize-none p-4 text-dark-100 text-sm placeholder:text-dark-400"
                    />
                    <div className="px-4 py-2 border-t border-dark-600/50 flex justify-between items-center">
                        <span className="text-xs text-dark-400">{textInput.length} characters</span>
                    </div>
                </div>
            )}

            {error && (
                <div className="p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm">
                    {error}
                </div>
            )}

            {/* Process Button */}
            <button
                onClick={handleProcess}
                disabled={processing}
                className="btn-primary w-full justify-center py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {processing ? (
                    <>
                        <Loader2 size={18} className="animate-spin" />
                        Processing with AI...
                    </>
                ) : (
                    <>
                        <Sparkles size={18} />
                        Process with AI
                    </>
                )}
            </button>
        </motion.div>
    );
}
