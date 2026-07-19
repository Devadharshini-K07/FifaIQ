'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { logout } from '@/app/actions/auth'
import { updateReportStatusAndNotify } from '@/app/actions/volunteer'
import { generateIncidentBrief, processVolunteerMessage } from '@/app/actions/ai'
import { updateEmergencyReport } from '@/app/actions/emergency'
import { AlertTriangle, MapPin, Clock, CheckCircle, Navigation, ShieldAlert, Sparkles, MessageSquare, X, Send } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function VolunteerDashboardClient({ initialReports }: { initialReports: any[] }) {
  const router = useRouter()
  const [reports, setReports] = useState(initialReports)
  const [isUpdating, setIsUpdating] = useState<string | null>(null)
  const [resolveModalId, setResolveModalId] = useState<string | null>(null)
  const [resolutionNotes, setResolutionNotes] = useState('')

  // AI Assistant State
  const [isAiOpen, setIsAiOpen] = useState(false)
  const [aiHistory, setAiHistory] = useState<{role: string, text: string}[]>([])
  const [aiInput, setAiInput] = useState('')
  const [isAiTyping, setIsAiTyping] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const [isGeneratingBrief, setIsGeneratingBrief] = useState<Record<string, boolean>>({})
  const [briefError, setBriefError] = useState<Record<string, string>>({})

  // Load chat history from cache
  useEffect(() => {
    try {
      const cached = sessionStorage.getItem('volunteer_ai_history')
      if (cached) {
        setAiHistory(JSON.parse(cached))
      }
    } catch (e) {}
  }, [])

  // Save chat history to cache
  useEffect(() => {
    if (aiHistory.length > 0) {
      sessionStorage.setItem('volunteer_ai_history', JSON.stringify(aiHistory))
    }
  }, [aiHistory])

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [aiHistory, isAiTyping])

  const handleGenerateBrief = async (r: any) => {
    setIsGeneratingBrief(prev => ({ ...prev, [r.id]: true }))
    setBriefError(prev => ({ ...prev, [r.id]: '' }))
    
    const res = await generateIncidentBrief(r.category, r.severity, r.description)
    if (res.success && res.text) {
      // Save to DB to cache
      await updateEmergencyReport(r.id, r.status, undefined, res.text)
      setReports(reports.map(report => report.id === r.id ? { ...report, ai_incident_brief: res.text } : report))
    } else {
      setBriefError(prev => ({ ...prev, [r.id]: res.error || 'Failed to generate brief.' }))
    }
    
    setIsGeneratingBrief(prev => ({ ...prev, [r.id]: false }))
  }

  const handleUpdateStatus = async (reportId: string, newStatus: string, fanUserId?: string) => {
    setIsUpdating(reportId)
    const res = await updateReportStatusAndNotify(reportId, newStatus, undefined, fanUserId)
    if (res.success) {
      setReports(reports.map(r => r.id === reportId ? { ...r, status: newStatus } : r))
    }
    setIsUpdating(null)
  }

  const handleResolve = async (reportId: string, fanUserId?: string) => {
    if (!resolutionNotes.trim()) return
    setIsUpdating(reportId)
    const res = await updateReportStatusAndNotify(reportId, 'Resolved', resolutionNotes, fanUserId)
    if (res.success) {
      setReports(reports.map(r => r.id === reportId ? { ...r, status: 'Resolved', resolution_notes: resolutionNotes } : r))
    }
    setIsUpdating(null)
    setResolveModalId(null)
    setResolutionNotes('')
  }

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!aiInput.trim()) return

    const userText = aiInput
    setAiInput('')
    setAiHistory(prev => [...prev, { role: 'user', text: userText }])
    setIsAiTyping(true)

    const res = await processVolunteerMessage(userText, aiHistory)
    setIsAiTyping(false)
    if (res.success && res.text) {
      setAiHistory(prev => [...prev, { role: 'ai', text: res.text }])
    } else {
      setAiHistory(prev => [...prev, { role: 'ai', text: 'Sorry, I am having trouble connecting to the emergency response module.' }])
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white pb-24">
      {/* Header */}
      <header className="bg-slate-900 border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <ShieldAlert className="text-purple-400" size={28} />
            <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
              Volunteer Portal
            </h1>
          </div>
          <form action={logout}>
            <button className="px-5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors text-sm font-bold">
              Logout
            </button>
          </form>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <AlertTriangle className="text-purple-400" size={20} />
          Assigned Emergencies
        </h2>

        {reports.length === 0 ? (
          <div className="p-8 bg-white/5 border border-white/10 rounded-2xl text-center text-gray-400">
            No emergencies currently assigned to you. Stand by.
          </div>
        ) : (
          <div className="space-y-6">
            {reports.map(report => (
              <div key={report.id} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                <div className={`p-4 border-b border-white/10 flex justify-between items-center ${
                  report.status === 'Resolved' ? 'bg-emerald-500/10' :
                  report.status === 'Pending' || report.status === 'Assigned' ? 'bg-red-500/10' :
                  'bg-blue-500/10'
                }`}>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm uppercase tracking-wider">{report.category}</span>
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-white/10">
                      {report.severity || 'High'}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10">
                    Status: {report.status}
                  </span>
                </div>

                <div className="p-6">
                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Location</p>
                      <p className="text-lg font-medium flex items-center gap-2">
                        <MapPin size={18} className="text-purple-400" />
                        {report.location}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Time Assigned</p>
                      <p className="text-lg font-medium flex items-center gap-2" suppressHydrationWarning>
                        <Clock size={18} className="text-purple-400" />
                        {new Date(report.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Description</p>
                    <p className="text-sm bg-black/30 p-4 rounded-xl border border-white/5 text-gray-300">
                      {report.description || 'No additional details provided.'}
                    </p>
                  </div>

                  {/* AI Incident Brief */}
                  {report.status !== 'Resolved' && (
                    <div className="mb-6 bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-purple-500/30 rounded-2xl p-5">
                      <h3 className="flex items-center gap-2 font-bold text-purple-300 mb-3 text-sm">
                        <Sparkles size={16} />
                        AI Incident Brief
                      </h3>
                      {report.ai_incident_brief ? (
                        <div className="text-sm text-purple-100/90 prose prose-invert prose-sm leading-relaxed" 
                             dangerouslySetInnerHTML={{ __html: report.ai_incident_brief.replace(/\n/g, '<br/>') }} />
                      ) : (
                        <div>
                          <button 
                            onClick={() => handleGenerateBrief(report)}
                            disabled={isGeneratingBrief[report.id]}
                            className="px-4 py-2 bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 rounded-lg text-sm font-bold transition-colors disabled:opacity-50 flex items-center gap-2"
                          >
                            <Sparkles size={14} className={isGeneratingBrief[report.id] ? 'animate-spin' : ''} />
                            {isGeneratingBrief[report.id] ? 'Generating Action Plan...' : 'Generate AI Incident Brief'}
                          </button>
                          {briefError[report.id] && (
                            <p className="text-red-400 text-xs mt-2">{briefError[report.id]}</p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Resolution Notes Display */}
                  {report.status === 'Resolved' && report.resolution_notes && (
                    <div className="mb-6 bg-emerald-900/20 border border-emerald-500/20 rounded-2xl p-5">
                      <h3 className="flex items-center gap-2 font-bold text-emerald-400 mb-2 text-sm">
                        <CheckCircle size={16} />
                        Resolution Notes
                      </h3>
                      <p className="text-sm text-emerald-100/80">{report.resolution_notes}</p>
                    </div>
                  )}

                  {/* Actions Workflow */}
                  {report.status !== 'Resolved' && (
                    <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                      <Link 
                        href={`/dashboard/fan/navigation?q=${encodeURIComponent(report.location)}`}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                      >
                        <Navigation size={16} /> Navigate to Scene
                      </Link>

                      <div className="flex-1"></div>

                      {(report.status === 'Assigned' || report.status === 'Pending') && (
                        <button 
                          disabled={isUpdating === report.id}
                          onClick={() => handleUpdateStatus(report.id, 'Accepted', report.user_id)}
                          className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
                        >
                          Accept Task
                        </button>
                      )}
                      
                      {report.status === 'Accepted' && (
                        <button 
                          disabled={isUpdating === report.id}
                          onClick={() => handleUpdateStatus(report.id, 'On The Way', report.user_id)}
                          className="px-6 py-2 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
                        >
                          On The Way
                        </button>
                      )}

                      {report.status === 'On The Way' && (
                        <button 
                          disabled={isUpdating === report.id}
                          onClick={() => handleUpdateStatus(report.id, 'Arrived', report.user_id)}
                          className="px-6 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
                        >
                          Arrived
                        </button>
                      )}

                      {(report.status === 'Arrived' || report.status === 'In Progress') && (
                        <button 
                          onClick={() => setResolveModalId(report.id)}
                          className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
                        >
                          <CheckCircle size={16} /> Resolve Issue
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Resolve Modal */}
                <AnimatePresence>
                  {resolveModalId === report.id && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-black/40 border-t border-white/10 p-6"
                    >
                      <h3 className="font-bold mb-2">Final Resolution Notes</h3>
                      <p className="text-xs text-gray-400 mb-4">Provide details on how the situation was handled. This will be visible to managers.</p>
                      <textarea
                        value={resolutionNotes}
                        onChange={e => setResolutionNotes(e.target.value)}
                        placeholder="E.g. Medical team arrived and treated the fan."
                        rows={3}
                        className="w-full bg-black/50 border border-white/20 rounded-xl p-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none mb-4"
                      />
                      <div className="flex justify-end gap-3">
                        <button 
                          onClick={() => { setResolveModalId(null); setResolutionNotes('') }}
                          className="px-4 py-2 hover:bg-white/10 rounded-lg text-sm font-medium transition-colors"
                        >
                          Cancel
                        </button>
                        <button 
                          disabled={isUpdating === report.id || !resolutionNotes.trim()}
                          onClick={() => handleResolve(report.id, report.user_id)}
                          className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
                        >
                          Submit & Resolve
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* AI Volunteer Assistant Widget */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {isAiOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="absolute bottom-16 right-0 w-[350px] sm:w-[400px] bg-slate-900 border border-purple-500/30 shadow-2xl rounded-2xl overflow-hidden flex flex-col h-[500px]"
            >
              <div className="bg-gradient-to-r from-indigo-900 to-purple-900 p-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-purple-300" size={18} />
                  <span className="font-bold text-white">AI Volunteer Assistant</span>
                </div>
                <button onClick={() => setIsAiOpen(false)} className="text-purple-300 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/40">
                {aiHistory.length === 0 && (
                  <div className="text-center p-6 text-gray-400 text-sm">
                    <Sparkles className="mx-auto mb-2 text-purple-500/50" size={24} />
                    Hello! I can help you translate languages, understand emergency procedures, or guide you through handling crowds. How can I assist you right now?
                  </div>
                )}
                {aiHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                      msg.role === 'user' 
                        ? 'bg-purple-600 text-white rounded-tr-sm' 
                        : 'bg-white/10 text-gray-200 rounded-tl-sm border border-white/5'
                    }`}>
                      <div dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br/>') }} />
                    </div>
                  </div>
                ))}
                {isAiTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white/10 p-4 rounded-2xl rounded-tl-sm border border-white/5 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="p-3 bg-slate-900 border-t border-white/10">
                <form onSubmit={handleAiSubmit} className="flex gap-2">
                  <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                disabled={isAiTyping}
                placeholder="Ask for guidance or translation..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!aiInput.trim() || isAiTyping}
                className="px-4 py-3 bg-gradient-to-br from-purple-600 to-pink-600 rounded-xl font-bold hover:from-purple-500 hover:to-pink-500 transition-colors disabled:opacity-50"
              >
                <Send size={20} />
              </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => setIsAiOpen(!isAiOpen)}
          className="w-14 h-14 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-full flex items-center justify-center shadow-lg shadow-purple-500/30 transition-transform hover:scale-105 active:scale-95"
        >
          {isAiOpen ? <X size={24} /> : <MessageSquare size={24} />}
        </button>
      </div>

    </div>
  )
}
