import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Type,
    Image as ImageIcon,
    Mic,
    Video,
    Search,
    Upload,
    Globe,
    Zap,
    FileText,
    Sparkles,
    AlertCircle
} from 'lucide-react';
import { newsCheckAPI } from '../../services/api';
import type { InputType } from '../../types';

export default function VerificationForm() {
    const navigate = useNavigate();
    const [inputType, setInputType] = useState<InputType>('text');
    const [newsText, setNewsText] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [includeWebSearch, setIncludeWebSearch] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setSelectedFile(e.dataTransfer.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            const payload: any = {
                include_web_search: includeWebSearch,
            };

            if (inputType === 'text' && newsText) {
                payload.news_text = newsText;
            } else if (selectedFile) {
                payload[inputType] = selectedFile;
            }

            if (!payload.news_text && !selectedFile) {
                throw new Error('Please provide at least one input');
            }

            const result = await newsCheckAPI.checkNews(payload);
            navigate(`/results/${result.id}`);
        } catch (err: any) {
            setError(err.response?.data?.error || err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const inputTypes: { id: InputType; label: string; icon: any }[] = [
        { id: 'text', label: 'Text/URL', icon: Type },
        { id: 'image', label: 'Image', icon: ImageIcon },
        { id: 'audio', label: 'Audio', icon: Mic },
        { id: 'video', label: 'Video', icon: Video },
    ];

    return (
        <div className="card-premium p-1">
            <div className="p-6 md:p-10 bg-brand-darker/60 rounded-2xl">
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Segmented Control */}
                    <div className="flex justify-center">
                        <div className="inline-flex bg-black/40 rounded-2xl p-1.5 border border-white/5 space-x-1">
                            {inputTypes.map((type) => {
                                const Icon = type.icon;
                                const isActive = inputType === type.id;
                                return (
                                    <button
                                        key={type.id}
                                        type="button"
                                        onClick={() => {
                                            setInputType(type.id);
                                            setSelectedFile(null);
                                        }}
                                        className={`relative flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${isActive
                                                ? 'text-white'
                                                : 'text-gray-500 hover:text-gray-300'
                                            }`}
                                    >
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeTab"
                                                className="absolute inset-0 bg-gradient-to-r from-brand-accent-indigo/20 to-brand-accent-cyan/20 border border-brand-accent-indigo/30 rounded-xl"
                                                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                            />
                                        )}
                                        <Icon className={`w-4 h-4 relative z-10 transition-colors ${isActive ? 'text-brand-accent-cyan' : ''}`} />
                                        <span className="relative z-10">{type.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Input Areas with Animation */}
                    <div className="min-h-[220px] relative">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={inputType}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                {inputType === 'text' ? (
                                    <div className="space-y-4">
                                        <div className="flex items-center space-x-2 text-gray-400 mb-2">
                                            <FileText className="w-4 h-4" />
                                            <span className="text-sm font-semibold uppercase tracking-wider">Verification Source</span>
                                        </div>
                                        <div className="relative group">
                                            <textarea
                                                value={newsText}
                                                onChange={(e) => setNewsText(e.target.value)}
                                                className="input-modern h-40 resize-none !bg-black/40 !border-white/10 focus:!border-brand-accent-cyan/50 group-hover:!border-white/20 transition-all"
                                                placeholder="Paste the news text, specific claim, or a social media URL here..."
                                            />
                                            {/* Focus glow effect */}
                                            <div className="absolute inset-0 rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity pointer-events-none">
                                                <div className="absolute inset-0 rounded-xl bg-brand-accent-cyan/5 blur-xl" />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="flex items-center space-x-2 text-gray-400 mb-2">
                                            <Upload className="w-4 h-4" />
                                            <span className="text-sm font-semibold uppercase tracking-wider">Media Upload</span>
                                        </div>
                                        <div
                                            className={`group relative border-2 border-dashed rounded-2xl p-12 text-center bg-black/20 cursor-pointer overflow-hidden transition-all duration-300 ${isDragOver
                                                    ? 'border-brand-accent-cyan/50 bg-brand-accent-cyan/5'
                                                    : selectedFile
                                                        ? 'border-emerald-500/30 bg-emerald-500/5'
                                                        : 'border-white/10 hover:border-brand-accent-cyan/30 hover:bg-black/30'
                                                }`}
                                            onClick={() => document.getElementById('file-input')?.click()}
                                            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                                            onDragLeave={() => setIsDragOver(false)}
                                            onDrop={handleDrop}
                                        >
                                            <div className="relative z-10 flex flex-col items-center space-y-4">
                                                <motion.div
                                                    className={`w-16 h-16 rounded-2xl flex items-center justify-center border transition-all duration-300 ${selectedFile
                                                            ? 'bg-emerald-500/10 border-emerald-500/20'
                                                            : 'bg-brand-dark border-white/5 group-hover:border-brand-accent-cyan/30'
                                                        }`}
                                                    whileHover={{ scale: 1.1 }}
                                                    transition={{ type: 'spring', stiffness: 400 }}
                                                >
                                                    {inputType === 'image' && <ImageIcon className={`w-8 h-8 ${selectedFile ? 'text-emerald-400' : 'text-brand-accent-cyan'}`} />}
                                                    {inputType === 'audio' && <Mic className={`w-8 h-8 ${selectedFile ? 'text-emerald-400' : 'text-brand-accent-cyan'}`} />}
                                                    {inputType === 'video' && <Video className={`w-8 h-8 ${selectedFile ? 'text-emerald-400' : 'text-brand-accent-cyan'}`} />}
                                                </motion.div>
                                                <div>
                                                    <p className={`text-lg font-bold ${selectedFile ? 'text-emerald-400' : 'text-gray-200'}`}>
                                                        {selectedFile ? selectedFile.name : `Drop ${inputType} here`}
                                                    </p>
                                                    <p className="text-sm text-gray-500 mt-1">
                                                        {selectedFile ? 'Click to change file' : 'or click to browse from device'}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Animated Background Glow */}
                                            <motion.div
                                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full pointer-events-none"
                                                style={{
                                                    background: isDragOver
                                                        ? 'radial-gradient(circle, rgba(34, 211, 238, 0.2) 0%, transparent 70%)'
                                                        : 'radial-gradient(circle, rgba(34, 211, 238, 0.05) 0%, transparent 70%)'
                                                }}
                                                animate={{
                                                    scale: isDragOver ? [1, 1.5, 1] : 1,
                                                }}
                                                transition={{ duration: 1, repeat: isDragOver ? Infinity : 0 }}
                                            />
                                        </div>
                                        <input
                                            id="file-input"
                                            type="file"
                                            onChange={handleFileChange}
                                            accept={
                                                inputType === 'image'
                                                    ? 'image/*'
                                                    : inputType === 'audio'
                                                        ? 'audio/*'
                                                        : 'video/*'
                                            }
                                            className="hidden"
                                        />
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Extra Options */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => setIncludeWebSearch(!includeWebSearch)}
                            className={`group flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${includeWebSearch
                                    ? 'bg-brand-accent-indigo/10 border-brand-accent-indigo/30 text-white'
                                    : 'bg-black/20 border-white/5 text-gray-500 hover:border-white/10 hover:text-gray-300'
                                }`}
                        >
                            <div className="flex items-center space-x-3">
                                <Globe className={`w-5 h-5 transition-colors ${includeWebSearch ? 'text-brand-accent-indigo' : ''}`} />
                                <span className="font-bold text-sm">Real-time Web Analysis</span>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${includeWebSearch
                                    ? 'border-brand-accent-indigo bg-brand-accent-indigo'
                                    : 'border-white/20 group-hover:border-white/40'
                                }`}>
                                {includeWebSearch && (
                                    <motion.div
                                        className="w-2 h-2 rounded-full bg-white"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                    />
                                )}
                            </div>
                        </button>

                        <div className="flex items-center p-4 rounded-xl bg-gradient-to-r from-brand-accent-cyan/5 to-transparent border border-brand-accent-cyan/10 text-gray-400">
                            <Zap className="w-5 h-5 mr-3 text-brand-accent-cyan" />
                            <span className="text-sm font-medium">Flash Verification Enabled</span>
                            <Sparkles className="w-4 h-4 ml-auto text-brand-accent-cyan opacity-50" />
                        </div>
                    </div>

                    {/* Error Message */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0, y: -10 }}
                                animate={{ opacity: 1, height: 'auto', y: 0 }}
                                exit={{ opacity: 0, height: 0, y: -10 }}
                                className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400"
                            >
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                <span className="text-sm font-medium">{error}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Submit Button */}
                    <div className="pt-2">
                        <motion.button
                            type="submit"
                            disabled={loading}
                            className="btn-modern w-full py-4 !rounded-2xl flex items-center justify-center space-x-3 group disabled:opacity-70 disabled:cursor-not-allowed"
                            whileTap={{ scale: 0.98 }}
                        >
                            {loading ? (
                                <>
                                    <div className="relative w-5 h-5">
                                        <div className="absolute inset-0 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <div className="absolute inset-1 border-2 border-white/20 border-b-white/60 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
                                    </div>
                                    <span className="font-heading tracking-wide">AI IS VERIFYING...</span>
                                    <motion.div
                                        className="flex space-x-1"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                    >
                                        {[0, 1, 2].map((i) => (
                                            <motion.span
                                                key={i}
                                                className="w-1.5 h-1.5 bg-white rounded-full"
                                                animate={{ y: [0, -5, 0] }}
                                                transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                                            />
                                        ))}
                                    </motion.div>
                                </>
                            ) : (
                                <>
                                    <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    <span className="font-heading tracking-wide">ANALYZE AUTHENTICITY</span>
                                </>
                            )}
                        </motion.button>
                        <p className="text-center text-[10px] text-gray-600 mt-4 uppercase tracking-[0.2em] font-bold">
                            Advanced LLM & Computer Vision Processing
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
}
