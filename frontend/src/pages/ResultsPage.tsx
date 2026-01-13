import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    Share2,
    ChevronDown,
    FileText,
    List,
    ExternalLink,
    Search as SearchIcon,
    Globe,
    ShieldCheck,
    Copy,
    Check,
    Sparkles
} from 'lucide-react';
import { newsCheckAPI } from '../services/api';
import type { NewsCheckResult } from '../types';
import PerformanceMeter from '../components/results/PerformanceMeter';

// Helper to normalize API response to expected format
function normalizeResult(data: any): NewsCheckResult {
    // If data already has 'analysis' nested, use as-is
    if (data.analysis && typeof data.analysis === 'object') {
        return data;
    }

    // Otherwise, transform flat structure to nested
    const factCheckDetails = data.fact_check_details || {};
    return {
        id: data.id,
        analysis: {
            is_fake: data.is_fake ?? factCheckDetails.is_fake ?? null,
            confidence_score: data.confidence_score ?? factCheckDetails.confidence_score ?? 0,
            reasons: factCheckDetails.reasons || [],
            fact_check_notes: factCheckDetails.fact_check_notes || factCheckDetails.explanation || '',
            recommendations: factCheckDetails.recommendations || [],
            smart_queries: factCheckDetails.smart_queries || [],
            sources_analyzed: factCheckDetails.sources_analyzed,
            fact_check_sources: factCheckDetails.fact_check_sources,
            search_performed: factCheckDetails.search_performed,
            ai_analysis: factCheckDetails.ai_analysis,
        },
        keywords: data.keywords || factCheckDetails.keywords || [],
        sources_checked: data.sources_checked || [],
        news_preview: data.news_text?.slice(0, 500) || '',
        full_text: data.news_text || '',
    };
}

export default function ResultsPage() {
    const { id } = useParams<{ id: string }>();
    const [result, setResult] = useState<NewsCheckResult | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [expandedSections, setExpandedSections] = useState<string[]>(['analysis']);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const fetchResult = async () => {
            try {
                if (!id) throw new Error('No ID provided');
                const data = await newsCheckAPI.getCheckById(Number(id));
                const normalized = normalizeResult(data);
                setResult(normalized);
            } catch (err: any) {
                setError(err.message || 'Failed to load result');
            } finally {
                setLoading(false);
            }
        };

        fetchResult();
    }, [id]);

    const toggleSection = (section: string) => {
        setExpandedSections(prev =>
            prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
        );
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="relative mb-6">
                {/* Outer glow */}
                <div className="absolute inset-0 w-20 h-20 bg-brand-accent-cyan/20 rounded-full blur-xl animate-pulse" />
                {/* Spinner */}
                <div className="relative w-20 h-20">
                    <div className="absolute inset-0 border-4 border-white/5 rounded-full" />
                    <div className="absolute inset-0 border-4 border-transparent border-t-brand-accent-cyan rounded-full animate-spin" />
                    <div className="absolute inset-2 border-4 border-transparent border-b-brand-accent-indigo rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
                </div>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
                <Sparkles className="w-4 h-4 text-brand-accent-cyan animate-pulse" />
                <span className="font-heading font-bold tracking-widest text-sm uppercase">Loading Report...</span>
            </div>
        </div>
    );

    if (error || !result) {
        return (
            <div className="container mx-auto px-4 py-24 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-md mx-auto"
                >
                    <div className="inline-flex p-5 rounded-2xl bg-red-500/10 border border-red-500/20 mb-6">
                        <SearchIcon className="w-12 h-12 text-red-400" />
                    </div>
                    <h2 className="text-3xl font-heading font-bold mb-4">Verification Not Found</h2>
                    <p className="text-gray-400 mb-8">
                        {error || 'The requested verification report could not be retrieved from the database.'}
                    </p>
                    <Link to="/" className="btn-modern inline-flex items-center gap-2">
                        <ChevronLeft className="w-4 h-4" />
                        Start New Analysis
                    </Link>
                </motion.div>
            </div>
        );
    }

    const { analysis, sources_checked, news_preview } = result;
    const isFake = analysis.is_fake === true;
    const isReal = analysis.is_fake === false;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="container mx-auto px-4 sm:px-6 lg:px-8 py-12"
        >
            <div className="max-w-4xl mx-auto">
                {/* Header Actions */}
                <div className="flex justify-between items-center mb-8">
                    <Link to="/" className="inline-flex items-center text-gray-500 hover:text-white transition-colors group">
                        <div className="p-2 rounded-xl bg-white/5 mr-3 group-hover:bg-brand-accent-indigo/20 transition-colors border border-white/5 group-hover:border-brand-accent-indigo/30">
                            <ChevronLeft className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-sm uppercase tracking-wider">New Verification</span>
                    </Link>

                    <div className="flex space-x-2">
                        <button
                            onClick={handleCopyLink}
                            className="p-2.5 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-white/5 hover:border-white/10"
                        >
                            {copied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
                        </button>
                        <button className="p-2.5 rounded-xl bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all border border-white/5 hover:border-white/10">
                            <Share2 className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="space-y-6">
                    {/* Hero Result Card */}
                    <motion.div
                        className="card-premium overflow-hidden"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <div className="p-8 md:p-12 text-center bg-gradient-to-b from-brand-accent-indigo/5 to-transparent">
                            <div className="mb-6 inline-block">
                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.25em] border ${isReal ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                                        isFake ? 'bg-red-500/10 border-red-500/20 text-red-400' :
                                            'bg-amber-500/10 border-amber-500/20 text-amber-400'
                                    }`}>
                                    Verification Report #{id}
                                </span>
                            </div>

                            <PerformanceMeter
                                score={analysis.confidence_score * 100}
                                verdict={isFake ? 'fake' : isReal ? 'real' : 'uncertain'}
                            />
                        </div>
                    </motion.div>

                    {/* Expandable Sections */}
                    <div className="space-y-4">
                        {/* Section: Analyzed Content */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <Section
                                title="Analyzed Content"
                                icon={FileText}
                                isOpen={expandedSections.includes('content')}
                                onToggle={() => toggleSection('content')}
                            >
                                <div className="p-6 rounded-2xl bg-black/20 border border-white/5">
                                    <p className="text-gray-300 italic leading-relaxed">"{news_preview || result.full_text?.slice(0, 500)}"</p>
                                    {analysis.smart_queries && analysis.smart_queries.length > 0 && (
                                        <div className="mt-6 pt-6 border-t border-white/5">
                                            <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">AI Search Strategy</div>
                                            <div className="flex flex-wrap gap-2">
                                                {analysis.smart_queries.map((query, idx) => (
                                                    <span key={idx} className="px-3 py-1.5 bg-brand-dark border border-white/5 rounded-lg text-xs text-gray-400 flex items-center hover:border-brand-accent-cyan/30 transition-colors">
                                                        <SearchIcon className="w-3 h-3 mr-2 opacity-50" />
                                                        {query}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </Section>
                        </motion.div>

                        {/* Section: AI Core Analysis */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <Section
                                title="AI Verification Insights"
                                icon={List}
                                isOpen={expandedSections.includes('analysis')}
                                onToggle={() => toggleSection('analysis')}
                            >
                                <div className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="p-6 rounded-2xl bg-black/20 border border-white/5 hover:border-brand-accent-cyan/20 transition-colors">
                                            <h5 className="text-sm font-bold text-brand-accent-cyan uppercase tracking-wider mb-4 flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-brand-accent-cyan" />
                                                Key Indicators
                                            </h5>
                                            {analysis.reasons && analysis.reasons.length > 0 ? (
                                                <ul className="space-y-4">
                                                    {analysis.reasons.map((reason, idx) => (
                                                        <li key={idx} className="flex items-start group">
                                                            <div className="w-1.5 h-1.5 rounded-full bg-brand-accent-indigo mt-2 mr-3 shrink-0 group-hover:scale-125 transition-transform" />
                                                            <span className="text-sm text-gray-300 leading-relaxed">{reason}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p className="text-sm text-gray-500 italic">No specific indicators available</p>
                                            )}
                                        </div>
                                        <div className="p-6 rounded-2xl bg-black/20 border border-white/5 hover:border-brand-accent-indigo/20 transition-colors">
                                            <h5 className="text-sm font-bold text-brand-accent-indigo uppercase tracking-wider mb-4 flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-brand-accent-indigo" />
                                                Verification Logic
                                            </h5>
                                            <p className="text-sm text-gray-400 leading-relaxed">
                                                {analysis.fact_check_notes || 'Analysis complete. See confidence score for reliability assessment.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Section>
                        </motion.div>

                        {/* Section: Sources */}
                        {sources_checked && sources_checked.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <Section
                                    title="Platform Data Sources"
                                    icon={Globe}
                                    isOpen={expandedSections.includes('sources')}
                                    onToggle={() => toggleSection('sources')}
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {sources_checked.map((source, idx) => (
                                            <a
                                                key={idx}
                                                href={source.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="group p-5 rounded-2xl bg-black/20 border border-white/5 hover:border-brand-accent-cyan/30 hover:bg-black/30 transition-all block relative overflow-hidden"
                                            >
                                                <div className="relative z-10">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <h6 className="font-bold text-gray-200 line-clamp-1 group-hover:text-white transition-colors">{source.title}</h6>
                                                        <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-brand-accent-cyan shrink-0 ml-2 transition-colors" />
                                                    </div>
                                                    <p className="text-xs text-gray-500 line-clamp-2 group-hover:text-gray-400 transition-colors">{source.snippet}</p>
                                                </div>
                                                <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <div className="w-16 h-16 bg-brand-accent-cyan/10 blur-2xl rounded-full" />
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                </Section>
                            </motion.div>
                        )}
                    </div>

                    {/* Security Badge */}
                    <motion.div
                        className="pt-8 flex justify-center"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                    >
                        <div className="flex items-center space-x-3 px-6 py-3 rounded-full bg-emerald-500/5 border border-emerald-500/10 hover:bg-emerald-500/10 transition-colors cursor-default">
                            <ShieldCheck className="w-5 h-5 text-emerald-400" />
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em]">Verified by TruthVerify Engine v1.0</span>
                        </div>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
}

function Section({ title, icon: Icon, children, isOpen, onToggle }: any) {
    return (
        <div className="card-glass overflow-hidden border-white/5 hover:border-white/10 transition-colors">
            <button
                onClick={onToggle}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
            >
                <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                        <Icon className="w-4 h-4 text-brand-accent-cyan" />
                    </div>
                    <span className="font-heading font-bold text-gray-200 tracking-wide">{title}</span>
                </div>
                <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                </motion.div>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                    >
                        <div className="p-6 pt-0">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
