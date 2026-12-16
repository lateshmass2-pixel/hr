'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    MessageCircle, X, Send, Sparkles, Loader2,
    ChevronDown, Database, Mail, BarChart3, Lightbulb
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChatMessage {
    id: string
    role: 'user' | 'assistant'
    content: string
    toolCalls?: { toolName: string; args: Record<string, unknown>; resultPreview: string }[]
    timestamp: Date
}

interface AgentChatPanelProps {
    module?: string
}

function ToolCallBadge({ toolName }: { toolName: string }) {
    const iconMap: Record<string, typeof Database> = {
        queryEmployees: Database,
        queryLeaveRequests: Database,
        queryApplications: Database,
        queryTasks: Database,
        queryProjects: Database,
        queryPerformanceReviews: Database,
        queryJobPostings: Database,
        getHiringPipelineStats: BarChart3,
        getWorkforceOverview: BarChart3,
        getTeamWorkload: BarChart3,
        getLeaveOverlaps: BarChart3,
        sendEmail: Mail,
        updateLeaveStatus: Database,
        updateApplicationStatus: Database,
        createAnnouncement: Database,
    }

    const Icon = iconMap[toolName] || Database
    const label = toolName.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).trim()

    return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#0075de]/10 text-[#0075de] text-[10px] font-semibold rounded-full">
            <Icon size={10} />
            {label}
        </span>
    )
}

const QUICK_QUESTIONS = [
    { icon: '👥', text: 'How many employees do we have?' },
    { icon: '📋', text: "Who's on leave this week?" },
    { icon: '📊', text: 'Show hiring pipeline status' },
    { icon: '📁', text: 'What are the active projects?' },
]

export default function AgentChatPanel({ module }: AgentChatPanelProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showScrollDown, setShowScrollDown] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const messagesContainerRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [])

    useEffect(() => {
        if (messages.length > 0) scrollToBottom()
    }, [messages, scrollToBottom])

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 200)
        }
    }, [isOpen])

    const handleScroll = useCallback(() => {
        const container = messagesContainerRef.current
        if (!container) return
        const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100
        setShowScrollDown(!isNearBottom && messages.length > 3)
    }, [messages.length])

    const sendMessage = async (text: string) => {
        if (!text.trim() || isLoading) return

        const userMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'user',
            content: text.trim(),
            timestamp: new Date(),
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsLoading(true)

        try {
            const apiMessages = [...messages, userMessage].map(m => ({
                role: m.role as 'user' | 'assistant',
                content: m.content,
            }))

            const res = await fetch('/api/agent/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: apiMessages, module }),
            })

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}))
                throw new Error(errData.error || `Request failed (${res.status})`)
            }

            const data = await res.json()

            const assistantMessage: ChatMessage = {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: data.message,
                toolCalls: data.toolCalls,
                timestamp: new Date(),
            }

            setMessages(prev => [...prev, assistantMessage])
        } catch (err: any) {
            const errorMessage: ChatMessage = {
                id: crypto.randomUUID(),
                role: 'assistant',
                content: `Sorry, I encountered an error: ${err.message}. Please try again.`,
                timestamp: new Date(),
            }
            setMessages(prev => [...prev, errorMessage])
        } finally {
            setIsLoading(false)
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        sendMessage(input)
    }

    return (
        <>
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        initial={{ scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.85, opacity: 0 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsOpen(true)}
                        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-[#0075de] hover:bg-[#005bab] text-white shadow-notion-2 flex items-center justify-center transition-colors"
                        id="agent-chat-fab"
                        title="Open HEMS AI"
                    >
                        <Sparkles size={20} />
                    </motion.button>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 16, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 16, scale: 0.97 }}
                        transition={{ duration: 0.2 }}
                        className="fixed bottom-6 right-6 z-50 w-[390px] sm:w-[410px] h-[560px] bg-[var(--bg-surface)] rounded-[16px] shadow-notion-2 border border-[var(--hairline)] flex flex-col overflow-hidden"
                        id="agent-chat-panel"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--hairline)] bg-[var(--bg-canvas-soft)]">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-[8px] bg-[#0075de] text-white flex items-center justify-center">
                                    <Sparkles size={16} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-sm text-[var(--ink)]">HEMS AI</h3>
                                    <p className="text-[11px] text-[var(--ink-muted)]">Ask anything about your workspace</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="w-7 h-7 rounded-[6px] text-[var(--ink-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink)] flex items-center justify-center transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div
                            ref={messagesContainerRef}
                            onScroll={handleScroll}
                            className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 relative"
                        >
                            {messages.length === 0 && (
                                <div className="flex flex-col items-center justify-center h-full text-center px-3">
                                    <div className="w-12 h-12 rounded-[12px] bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] flex items-center justify-center mb-3 text-[#0075de]">
                                        <Lightbulb size={22} />
                                    </div>
                                    <h4 className="font-semibold text-[var(--ink)] text-sm mb-1">
                                        Hi! I&apos;m HEMS AI
                                    </h4>
                                    <p className="text-xs text-[var(--ink-muted)] mb-5 max-w-[270px]">
                                        Query employee directories, leave schedules, hiring pipeline, and project updates.
                                    </p>

                                    <div className="grid grid-cols-2 gap-2 w-full">
                                        {QUICK_QUESTIONS.map((q, i) => (
                                            <button
                                                key={i}
                                                onClick={() => sendMessage(q.text)}
                                                className="flex items-center gap-2 p-2.5 bg-[var(--bg-canvas-soft)] hover:bg-[var(--bg-surface-hover)] border border-[var(--hairline)] rounded-[8px] text-left text-xs text-[var(--ink-secondary)] font-medium transition-colors"
                                            >
                                                <span className="text-sm">{q.icon}</span>
                                                <span>{q.text}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {messages.map(msg => (
                                <div
                                    key={msg.id}
                                    className={cn(
                                        'flex',
                                        msg.role === 'user' ? 'justify-end' : 'justify-start'
                                    )}
                                >
                                    <div className={cn(
                                        'max-w-[85%] rounded-[12px] px-3.5 py-2.5 text-sm leading-relaxed',
                                        msg.role === 'user'
                                            ? 'bg-[#0075de] text-white'
                                            : 'bg-[var(--bg-canvas-soft)] text-[var(--ink)] border border-[var(--hairline)]'
                                    )}>
                                        {msg.toolCalls && msg.toolCalls.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mb-2 pb-2 border-b border-[var(--hairline)]">
                                                {msg.toolCalls.map((tc, i) => (
                                                    <ToolCallBadge key={i} toolName={tc.toolName} />
                                                ))}
                                            </div>
                                        )}

                                        <div
                                            className="whitespace-pre-wrap [&_strong]:font-semibold [&_em]:italic"
                                            dangerouslySetInnerHTML={{
                                                __html: formatMarkdown(msg.content)
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}

                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-[var(--bg-canvas-soft)] border border-[var(--hairline)] rounded-[12px] px-3.5 py-2.5 flex items-center gap-2">
                                        <Loader2 size={14} className="animate-spin text-[#0075de]" />
                                        <span className="text-xs text-[var(--ink-muted)]">Thinking...</span>
                                    </div>
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        <AnimatePresence>
                            {showScrollDown && (
                                <motion.button
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 8 }}
                                    onClick={scrollToBottom}
                                    className="absolute bottom-20 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--hairline)] shadow-notion-1 flex items-center justify-center text-[#0075de] z-10"
                                >
                                    <ChevronDown size={15} />
                                </motion.button>
                            )}
                        </AnimatePresence>

                        <form
                            onSubmit={handleSubmit}
                            className="p-3 border-t border-[var(--hairline)] bg-[var(--bg-surface)]"
                        >
                            <div className="flex items-center gap-2 bg-[var(--bg-canvas-soft)] rounded-[8px] border border-[var(--input-border)] px-3 py-1.5 focus-within:border-[#0075de] transition-colors">
                                <MessageCircle size={15} className="text-[var(--ink-faint)] shrink-0" />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    placeholder="Ask anything..."
                                    disabled={isLoading}
                                    className="flex-1 bg-transparent text-sm text-[var(--ink)] placeholder-[var(--ink-faint)] outline-none disabled:opacity-50"
                                    id="agent-chat-input"
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim() || isLoading}
                                    className="w-7 h-7 rounded-[6px] bg-[#0075de] text-white flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#005bab] transition-colors shrink-0"
                                >
                                    <Send size={13} />
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}

function formatMarkdown(text: string): string {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code class="px-1 py-0.5 bg-[var(--bg-surface)] border border-[var(--hairline)] rounded text-xs font-mono">$1</code>')
        .replace(/\n/g, '<br/>')
}
