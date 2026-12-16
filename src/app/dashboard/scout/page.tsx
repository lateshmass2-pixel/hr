'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, MapPin, Briefcase, X, Linkedin, Github, Star, GraduationCap, Sparkles, Shield, AlertTriangle, CheckCircle, Mail, Calendar, CheckCircle2 } from 'lucide-react'
import ScheduleModal from '@/components/modals/ScheduleModal'
import OfferModal from '@/components/modals/OfferModal'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHero } from '@/components/layout/PageHero'
import { Button } from '@/components/ui/button'

type Platform = 'linkedin' | 'github' | 'behance'

interface Experience {
    role: string
    company: string
    years: string
    startYear: string
    endYear: string
    description: string
    isCurrent: boolean
}

interface Candidate {
    id: number
    name: string
    role: string
    company: string
    experience: string
    location: string
    skills: string[]
    matchScore: number
    platform: 'linkedin' | 'github'
    profileUrl: string
    about: string
    experienceHistory: Experience[]
    education: string
}

const MOCK_CANDIDATES: Candidate[] = []

export default function ScoutPage() {
    const [role, setRole] = useState('')
    const [location, setLocation] = useState('')
    const [platform, setPlatform] = useState<Platform>('linkedin')
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)

    function handleSearch() {
        let searchUrl = ''
        const query = encodeURIComponent(`${role} ${location}`.trim())

        switch (platform) {
            case 'linkedin':
                searchUrl = `https://www.linkedin.com/search/results/people/?keywords=${query}`
                break
            case 'github':
                searchUrl = `https://github.com/search?q=${query}&type=users`
                break
            case 'behance':
                searchUrl = `https://www.behance.net/search/users?search=${query}`
                break
        }

        window.open(searchUrl, '_blank')
    }

    function getInitials(name: string) {
        return name.split(' ').map(n => n[0]).join('').toUpperCase()
    }

    return (
        <PageContainer>
            <PageHero
                eyebrow="Recruitment"
                title="Talent Scout"
                subtitle="Discover and source top candidates across LinkedIn, GitHub, and Behance."
            />

            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="notion-card-elevated p-6"
            >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">Role</label>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-faint)]" />
                            <input
                                type="text"
                                value={role}
                                onChange={e => setRole(e.target.value)}
                                placeholder="e.g. Senior React Developer"
                                className="notion-input pl-9"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">Location</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-faint)]" />
                            <input
                                type="text"
                                value={location}
                                onChange={e => setLocation(e.target.value)}
                                placeholder="e.g. New York, Remote"
                                className="notion-input pl-9"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-1.5">Platform</label>
                        <select
                            value={platform}
                            onChange={e => setPlatform(e.target.value as Platform)}
                            className="notion-input"
                        >
                            <option value="linkedin">LinkedIn</option>
                            <option value="github">GitHub</option>
                            <option value="behance">Behance</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <Button onClick={handleSearch} variant="pill" className="w-full">
                            <Search size={16} />
                            Find Talent
                        </Button>
                    </div>
                </div>
            </motion.div>

            {MOCK_CANDIDATES.length === 0 && (
                <div className="notion-card bg-[var(--bg-canvas-soft)] border-dashed p-12 text-center">
                    <Search className="h-10 w-10 text-[var(--ink-faint)] mx-auto mb-3" />
                    <h3 className="text-base font-semibold text-[var(--ink)] mb-1">Start Your Talent Search</h3>
                    <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
                        Enter a role and location above, then click &ldquo;Find Talent&rdquo; to launch a targeted search on LinkedIn, GitHub, or Behance.
                    </p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {MOCK_CANDIDATES.map((candidate, i) => (
                    <motion.div
                        key={candidate.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="notion-card-elevated p-5"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="w-12 h-12 rounded-full bg-[#0075de] flex items-center justify-center text-white text-base font-bold">
                                {getInitials(candidate.name)}
                            </div>
                            <div className="w-8 h-8 rounded-[6px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-secondary)]">
                                {candidate.platform === 'linkedin' ? <Linkedin size={15} /> : <Github size={15} />}
                            </div>
                        </div>

                        <div className="mb-3">
                            <h4 className="font-semibold text-[var(--ink)]">{candidate.name}</h4>
                            <p className="text-xs text-[var(--ink-muted)]">{candidate.role} @ {candidate.company}</p>
                            <p className="text-xs text-[var(--ink-faint)] mt-1 flex items-center gap-3">
                                <span className="flex items-center gap-1"><Briefcase size={11} /> {candidate.experience}</span>
                                <span className="flex items-center gap-1"><MapPin size={11} /> {candidate.location}</span>
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5 mb-4">
                            {candidate.skills.slice(0, 4).map((skill, j) => (
                                <span key={j} className="px-2 py-0.5 bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] text-[var(--ink-secondary)] text-xs rounded-[4px]">
                                    {skill}
                                </span>
                            ))}
                        </div>

                        <div className="mb-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-[var(--hairline)] bg-[#0075de]/10 text-[#0075de]">
                                <Star size={11} />
                                {candidate.matchScore}% Match
                            </span>
                        </div>

                        <div className="pt-3 border-t border-[var(--hairline)]">
                            <Button onClick={() => setSelectedCandidate(candidate)} variant="utility" className="w-full">
                                View Profile
                            </Button>
                        </div>
                    </motion.div>
                ))}
            </div>

            <ProfileDrawer candidate={selectedCandidate} onClose={() => setSelectedCandidate(null)} />
        </PageContainer>
    )
}

function ProfileDrawer({ candidate, onClose }: { candidate: Candidate | null, onClose: () => void }) {
    const [activeTab, setActiveTab] = useState<'about' | 'experience' | 'education'>('about')
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [isScheduleOpen, setIsScheduleOpen] = useState(false)
    const [isOfferOpen, setIsOfferOpen] = useState(false)
    const [analysisResult, setAnalysisResult] = useState<null | {
        riskLevel: 'low' | 'medium' | 'high'
        insights: { type: 'positive' | 'warning', text: string }[]
        recommendation: string
    }>(null)
    const [analysisError, setAnalysisError] = useState<string | null>(null)

    async function handleAnalyzeRisks() {
        if (!candidate) return
        setIsAnalyzing(true)
        setAnalysisResult(null)
        setAnalysisError(null)

        try {
            const res = await fetch('/api/agent/scout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ candidate }),
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                setAnalysisError(
                    res.status === 429
                        ? 'Too many analysis requests. Please wait a moment and try again.'
                        : (body as { error?: string }).error ?? 'Risk analysis failed. Please try again.'
                )
                return
            }

            const data = await res.json()
            setAnalysisResult({
                riskLevel: data.riskLevel,
                insights: data.insights,
                recommendation: data.recommendation,
            })
        } catch {
            setAnalysisError('Could not reach the analysis service. Please try again.')
        } finally {
            setIsAnalyzing(false)
        }
    }

    function getInitials(name: string) {
        return name.split(' ').map(n => n[0]).join('').toUpperCase()
    }

    return (
        <AnimatePresence>
            {candidate && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] z-40"
                    />

                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                        className="fixed right-0 top-0 h-full w-full max-w-md bg-[var(--bg-surface)] shadow-notion-2 z-50 flex flex-col border-l border-[var(--hairline)]"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-10 p-1.5 rounded-[6px] bg-[var(--bg-surface)] border border-[var(--hairline)] text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        >
                            <X size={16} />
                        </button>

                        <div className="h-28 bg-[#213183]" />

                        <div className="px-6 -mt-10 relative">
                            <div className="w-20 h-20 rounded-full bg-[#0075de] flex items-center justify-center text-white text-2xl font-bold border-4 border-[var(--bg-surface)] shadow-notion-1">
                                {getInitials(candidate.name)}
                            </div>

                            <div className="mt-3">
                                <h2 className="text-lg font-bold text-[var(--ink)]">{candidate.name}</h2>
                                <p className="text-sm text-[var(--ink-muted)]">{candidate.role} @ {candidate.company}</p>
                                <div className="flex items-center gap-3 mt-2">
                                    <span className="flex items-center gap-1 text-xs text-[var(--ink-faint)]">
                                        <MapPin size={13} />
                                        {candidate.location}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#0075de]/10 text-[#0075de]">
                                        <Star size={10} />
                                        {candidate.matchScore}% Match
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="px-6 mt-4">
                            <div className="bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-[10px] p-3.5">
                                <div className="flex items-center gap-1.5 mb-1.5">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0075de]/10 text-[#0075de] rounded-full text-[11px] font-semibold">
                                        <Sparkles size={10} />
                                        AI Insight
                                    </span>
                                </div>
                                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                                    {candidate.matchScore >= 80
                                        ? `High potential candidate. Strong match for ${candidate.role} due to extensive ${candidate.skills[0]} experience.`
                                        : `Solid candidate with foundation in ${candidate.skills.slice(0, 2).join(' and ')}.`
                                    }
                                </p>
                            </div>
                        </div>

                        <div className="flex border-b border-[var(--hairline)] mt-5 px-6 gap-4">
                            {(['about', 'experience', 'education'] as const).map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`py-2.5 text-sm font-medium capitalize transition-colors relative ${
                                        activeTab === tab ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                                    }`}
                                >
                                    {tab}
                                    {activeTab === tab && (
                                        <motion.div layoutId="scout-tab-indicator" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0075de]" />
                                    )}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            {activeTab === 'about' && (
                                <div className="space-y-4">
                                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{candidate.about}</p>
                                    <div>
                                        <h4 className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] mb-2">Skills</h4>
                                        <div className="flex flex-wrap gap-1.5">
                                            {candidate.skills.map((skill, i) => (
                                                <span key={i} className="px-2.5 py-1 bg-[var(--bg-canvas-soft)] text-[var(--ink-secondary)] text-xs rounded-[5px] border border-[var(--hairline)]">
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'experience' && (
                                <div className="relative pl-6 space-y-5">
                                    <div className="absolute left-[6px] top-2 bottom-2 w-[1px] bg-[var(--hairline)]" />
                                    {candidate.experienceHistory.map((exp, i) => (
                                        <div key={i} className="relative">
                                            <div className={`absolute -left-6 top-1.5 w-3 h-3 rounded-full border-2 border-[var(--bg-surface)] ${exp.isCurrent ? 'bg-[#0075de]' : 'bg-[var(--ink-faint)]'}`} />
                                            <div className="bg-[var(--bg-canvas-soft)] rounded-[10px] p-3.5 border border-[var(--hairline)]">
                                                <div className="text-[11px] text-[var(--ink-faint)] font-medium mb-0.5">
                                                    {exp.startYear} — {exp.endYear}
                                                </div>
                                                <h4 className="font-semibold text-sm text-[var(--ink)]">{exp.role}</h4>
                                                <p className="text-xs text-[var(--ink-muted)]">at {exp.company}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'education' && (
                                <div className="p-4 bg-[var(--bg-canvas-soft)] rounded-[10px] flex gap-3 border border-[var(--hairline)]">
                                    <div className="w-9 h-9 rounded-[8px] bg-[#0075de]/10 flex items-center justify-center text-[#0075de]">
                                        <GraduationCap size={17} />
                                    </div>
                                    <h4 className="font-semibold text-sm text-[var(--ink)] self-center">{candidate.education}</h4>
                                </div>
                            )}

                            <div className="mt-6 pt-5 border-t border-[var(--hairline)]">
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="text-xs font-semibold uppercase tracking-[0.125px] text-[var(--ink-muted)] flex items-center gap-1.5">
                                        <Shield size={14} className="text-[#0075de]" />
                                        AI Risk Analysis
                                    </h4>
                                    {!analysisResult && !isAnalyzing && (
                                        <Button onClick={handleAnalyzeRisks} variant="utility" size="sm">
                                            <Sparkles size={13} className="text-[#0075de]" />
                                            Analyze Risks
                                        </Button>
                                    )}
                                </div>

                                {isAnalyzing && (
                                    <div className="p-4 bg-[var(--bg-canvas-soft)] rounded-[10px] border border-[var(--hairline)] text-xs text-[var(--ink-muted)] flex items-center gap-2">
                                        <Sparkles size={14} className="animate-spin text-[#0075de]" />
                                        Scanning profile for hiring risks...
                                    </div>
                                )}

                                {analysisError && !isAnalyzing && (
                                    <div role="alert" className="p-3.5 bg-red-500/10 rounded-[10px] border border-red-500/20 flex items-start gap-2.5">
                                        <AlertTriangle size={15} className="text-red-500 mt-0.5 shrink-0" />
                                        <div>
                                            <p className="text-xs font-semibold text-red-600 dark:text-red-400">Analysis unavailable</p>
                                            <p className="text-xs text-red-500/90 mt-0.5">{analysisError}</p>
                                        </div>
                                    </div>
                                )}

                                {analysisResult && (
                                    <div className="p-4 bg-[var(--bg-canvas-soft)] rounded-[10px] border border-[var(--hairline)] space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#0075de]/10 text-[#0075de]">
                                                <Shield size={12} />
                                                {analysisResult.riskLevel.toUpperCase()} RISK
                                            </span>
                                            <button onClick={() => setAnalysisResult(null)} className="text-xs text-[var(--ink-faint)] hover:text-[var(--ink)]">
                                                Clear
                                            </button>
                                        </div>
                                        <div className="space-y-2">
                                            {analysisResult.insights.map((insight, i) => (
                                                <div key={i} className="flex items-start gap-2 text-xs">
                                                    {insight.type === 'positive'
                                                        ? <CheckCircle size={14} className="text-[#1aae39] shrink-0 mt-0.5" />
                                                        : <AlertTriangle size={14} className="text-[#dd5b00] shrink-0 mt-0.5" />}
                                                    <span className="text-[var(--ink-secondary)]">{insight.text}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="pt-2.5 border-t border-[var(--hairline)] text-xs">
                                            <span className="font-semibold text-[var(--ink)]">Recommendation:</span>{' '}
                                            <span className="text-[#0075de] font-medium">{analysisResult.recommendation}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="p-4 border-t border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                            <div className="grid grid-cols-3 gap-2">
                                <Button variant="utility" className="flex-col h-auto py-2.5 text-xs">
                                    <Mail size={15} />
                                    Email
                                </Button>
                                <Button variant="utility" onClick={() => setIsScheduleOpen(true)} className="flex-col h-auto py-2.5 text-xs">
                                    <Calendar size={15} className="text-[#0075de]" />
                                    Schedule
                                </Button>
                                <Button variant="pill" onClick={() => setIsOfferOpen(true)} className="flex-col h-auto py-2.5 text-xs rounded-[8px]">
                                    <CheckCircle2 size={15} />
                                    Offer
                                </Button>
                            </div>
                        </div>

                        <ScheduleModal isOpen={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} candidateName={candidate.name} />
                        <OfferModal isOpen={isOfferOpen} onClose={() => setIsOfferOpen(false)} candidateName={candidate.name} candidateRole={candidate.role} />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
