'use client'

import { useState, useEffect } from 'react'
import { logout } from '@/app/actions/auth'
import { updateEmergencyReport } from '@/app/actions/emergency'
import { createBroadcastNotification, createAndAssignTask } from '@/app/actions/manager'
import { generateOperationsInsights, generateBroadcastMessage } from '@/app/actions/ai'
import { AlertTriangle, Users, HeartHandshake, Zap, Target, Star, Bell, ShieldAlert, CheckCircle, Activity, Send, Sparkles, RefreshCw, ChevronDown, ChevronUp, Radio, X, Trophy, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'

export default function ManagerDashboardClient({
  stats,
  initialReports,
  volunteers,
  greenStats
}: any) {
  const [reports, setReports] = useState(initialReports)
  const [isUpdating, setIsUpdating] = useState<string | null>(null)
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({})
  
  const [broadcastTitle, setBroadcastTitle] = useState('')
  const [broadcastMsg, setBroadcastMsg] = useState('')
  const [broadcastPriority, setBroadcastPriority] = useState('Medium')
  const [broadcastStatus, setBroadcastStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [broadcastError, setBroadcastError] = useState('')

  const [aiBroadcastType, setAiBroadcastType] = useState('Crowd Management')
  const [aiBroadcastContext, setAiBroadcastContext] = useState('')
  const [isGeneratingBroadcast, setIsGeneratingBroadcast] = useState(false)

  // AI Insights State
  const [aiSummary, setAiSummary] = useState<string | null>(null)
  const [aiRecommendations, setAiRecommendations] = useState<any[]>([])
  const [isAiInsightsLoading, setIsAiInsightsLoading] = useState(false)
  const [lastDataHash, setLastDataHash] = useState<string>('')
  
  // Cooldown State
  const [aiCooldown, setAiCooldown] = useState(0)

  // Initialize from cache on mount
  useEffect(() => {
    try {
      const cachedSummary = sessionStorage.getItem('manager_ai_summary')
      const cachedRecs = sessionStorage.getItem('manager_ai_recs')
      const cachedHash = sessionStorage.getItem('manager_ai_hash')
      const lastGenTime = sessionStorage.getItem('manager_ai_time')

      if (cachedSummary) setAiSummary(cachedSummary)
      if (cachedRecs) setAiRecommendations(JSON.parse(cachedRecs))
      if (cachedHash) setLastDataHash(cachedHash)

      if (lastGenTime) {
        const timePassed = Math.floor((Date.now() - parseInt(lastGenTime)) / 1000)
        if (timePassed < 30) {
          setAiCooldown(30 - timePassed)
        }
      }
    } catch (e) {}
  }, [])

  // Handle Cooldown countdown
  useEffect(() => {
    if (aiCooldown > 0) {
      const timer = setTimeout(() => setAiCooldown(aiCooldown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [aiCooldown])

  // Task Creation Modal State
  const [taskModalOpen, setTaskModalOpen] = useState(false)
  const [taskDesc, setTaskDesc] = useState('')
  const [taskLocation, setTaskLocation] = useState('')
  const [taskVolunteer, setTaskVolunteer] = useState('')
  const [isCreatingTask, setIsCreatingTask] = useState(false)

  // Generate Hash based on active operational state
  const getCurrentDataHash = () => {
    return JSON.stringify({
      reportsHash: reports.map((r: any) => `${r.id}-${r.status}-${r.assigned_volunteer}`).join('|'),
      stats,
      greenStats
    })
  }

  const fetchAiInsights = async () => {
    if (aiCooldown > 0) return

    const currentHash = getCurrentDataHash()
    if (currentHash === lastDataHash && aiSummary) {
      // Data hasn't changed meaningfully; don't hit Gemini
      setAiCooldown(30)
      sessionStorage.setItem('manager_ai_time', Date.now().toString())
      return 
    }

    setIsAiInsightsLoading(true)
    
    const activeReportsStr = reports.filter((r: any) => r.status !== 'Resolved').map((r: any) => `[${r.category}] ${r.severity} at ${r.location} (Status: ${r.status})`).join('\n')
    const dataStr = `
Total Fans: ${stats?.fans || 0}
Active Volunteers: ${stats?.volunteers || 0}
Pending Emergencies: ${stats?.pendingReports || 0}
Resolved Emergencies: ${stats?.resolvedReports || 0}
Green Participation: ${greenStats?.totalParticipants || 0} fans (Avg ${greenStats?.avgStars || 0} stars)
Active Reports Details:
${activeReportsStr || 'None'}
    `.trim()

    const res = await generateOperationsInsights(dataStr)
    if (res.success && res.data) {
      setAiSummary(res.data.summary)
      setAiRecommendations(res.data.recommendations || [])
      setLastDataHash(currentHash)
      
      // Save to cache
      sessionStorage.setItem('manager_ai_summary', res.data.summary)
      sessionStorage.setItem('manager_ai_recs', JSON.stringify(res.data.recommendations || []))
      sessionStorage.setItem('manager_ai_hash', currentHash)
      sessionStorage.setItem('manager_ai_time', Date.now().toString())
      setAiCooldown(30)
    } else {
      setAiSummary(`<span class="text-red-400">Error: ${res.error || 'Failed to load AI Insights (Rate limit or API error).'}</span>`)
    }
    setIsAiInsightsLoading(false)
  }

  const handleGenerateBroadcast = async () => {
    setIsGeneratingBroadcast(true)
    const res = await generateBroadcastMessage(aiBroadcastType, broadcastPriority, aiBroadcastContext)
    if (res.success && res.text) {
      setBroadcastMsg(res.text)
      if (!broadcastTitle) setBroadcastTitle(`${aiBroadcastType} Alert`)
    } else {
      setBroadcastError(res.error || 'Failed to generate message. Please check API rate limits.')
      setBroadcastStatus('error')
    }
    setIsGeneratingBroadcast(false)
  }

  const handleUpdateStatus = async (reportId: string, newStatus: string) => {
    setIsUpdating(reportId)
    const res = await updateEmergencyReport(reportId, newStatus, undefined as any)
    if (res.success) {
      setReports(reports.map((r: any) => r.id === reportId ? { ...r, status: newStatus } : r))
    }
    setIsUpdating(null)
  }

  const handleAssignVolunteer = async (reportId: string, volunteerId: string) => {
    setIsUpdating(reportId)
    const newStatus = 'Assigned'
    const res = await updateEmergencyReport(reportId, newStatus, volunteerId)
    if (res.success) {
      setReports(reports.map((r: any) => r.id === reportId ? { ...r, status: newStatus, assigned_volunteer: volunteerId } : r))
    }
    setIsUpdating(null)
  }

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskVolunteer) return

    setIsCreatingTask(true)
    const res = await createAndAssignTask('Task', taskLocation || 'General Area', taskDesc, taskVolunteer)
    if (res.success && res.data) {
      // Add to top of reports
      setReports([res.data, ...reports])
      setTaskModalOpen(false)
      setTaskDesc('')
      setTaskLocation('')
      setTaskVolunteer('')
    }
    setIsCreatingTask(false)
  }

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault()
    setBroadcastStatus('submitting')
    const res = await createBroadcastNotification(broadcastTitle, broadcastMsg, broadcastPriority)
    if (res.success) {
      setBroadcastStatus('success')
      setBroadcastTitle('')
      setBroadcastMsg('')
      setBroadcastError('')
      setTimeout(() => setBroadcastStatus('idle'), 3000)
    } else {
      setBroadcastStatus('error')
      setBroadcastError(res.error || 'Failed to send broadcast.')
    }
  }

  const toggleNotes = (id: string) => {
    setExpandedNotes(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20">
      {/* Header */}
      <header className="bg-slate-900 border-b border-white/10 sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <ShieldAlert className="text-purple-400" size={28} />
            <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
              Manager Command Center
            </h1>
          </div>
          <form action={logout} suppressHydrationWarning>
            <button suppressHydrationWarning className="px-5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors text-sm font-bold">
              Logout
            </button>
          </form>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        
        {/* AI Command Center Module */}
        <section className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-purple-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Zap size={150} />
          </div>
          
          <div className="flex justify-between items-center mb-6 relative z-10">
            <h2 className="text-2xl font-black flex items-center gap-2 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              <Sparkles className="text-purple-400" size={24} />
              AI Command Center
            </h2>
            <button 
              onClick={() => fetchAiInsights()}
              disabled={isAiInsightsLoading || aiCooldown > 0}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              <RefreshCw size={16} className={isAiInsightsLoading ? 'animate-spin' : ''} />
              {isAiInsightsLoading ? 'Generating...' : aiCooldown > 0 ? `Generate Again in ${aiCooldown}s...` : 'Generate AI Insights'}
            </button>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 relative z-10">
            {/* AI Operations Summary */}
            <div className="lg:col-span-1 bg-black/40 border border-purple-500/20 rounded-2xl p-5">
              <h3 className="font-bold text-purple-300 mb-3 text-sm uppercase tracking-wider flex items-center gap-2">
                <Activity size={16} /> Operations Summary
              </h3>
              {isAiInsightsLoading && !aiSummary ? (
                <div className="animate-pulse space-y-3">
                  <div className="h-3 bg-purple-500/20 rounded w-full"></div>
                  <div className="h-3 bg-purple-500/20 rounded w-5/6"></div>
                  <div className="h-3 bg-purple-500/20 rounded w-4/5"></div>
                </div>
              ) : (
                <ul 
                  className="space-y-2 text-sm text-purple-100/90 leading-relaxed list-disc pl-4"
                  dangerouslySetInnerHTML={{ __html: aiSummary || '<li>No summary generated yet.</li>' }} 
                />
              )}
            </div>

            {/* AI Recommendations */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-bold text-pink-300 mb-3 text-sm uppercase tracking-wider flex items-center gap-2">
                <Target size={16} /> AI Recommendations
              </h3>
              {isAiInsightsLoading && aiRecommendations.length === 0 ? (
                <div className="animate-pulse flex gap-4">
                  <div className="h-24 bg-pink-500/10 rounded-xl flex-1 border border-pink-500/20"></div>
                  <div className="h-24 bg-pink-500/10 rounded-xl flex-1 border border-pink-500/20"></div>
                </div>
              ) : aiRecommendations.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {aiRecommendations.map((rec) => (
                    <div key={rec.id} className="bg-black/40 border border-pink-500/20 rounded-2xl p-5 flex flex-col">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-white text-sm">{rec.title}</h4>
                        <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${
                          rec.priority === 'High' ? 'bg-red-500/20 text-red-400' :
                          rec.priority === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {rec.priority}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mb-3">{rec.context}</p>
                      
                      <div className="mt-auto pt-3 border-t border-white/5">
                        <p className="text-sm font-medium text-pink-300 flex items-center gap-2">
                          <CheckCircle size={14} /> {rec.actionText}
                        </p>
                        
                        {rec.actionType === 'broadcast' && (
                          <button 
                            onClick={() => {
                              setAiBroadcastType('Emergency')
                              setBroadcastPriority(rec.priority)
                              setAiBroadcastContext(rec.actionPayload || rec.context)
                              document.getElementById('broadcast-section')?.scrollIntoView({ behavior: 'smooth' })
                            }}
                            className="mt-3 w-full py-2 bg-pink-600/20 hover:bg-pink-600/40 text-pink-300 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"
                          >
                            <Radio size={14} /> Draft Broadcast
                          </button>
                        )}
                        {rec.actionType === 'assign_volunteer' && (
                          <button 
                            onClick={() => {
                              setTaskDesc(rec.actionText)
                              setTaskLocation(rec.actionPayload || '')
                              setTaskModalOpen(true)
                            }}
                            className="mt-3 w-full py-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1"
                          >
                            <Users size={14} /> Assign Volunteer
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-black/40 border border-white/10 rounded-2xl p-5 text-gray-500 text-sm text-center">
                  Operations are stable. No immediate recommendations.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Task Assignment Modal */}
        <AnimatePresence>
          {taskModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            >
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                className="bg-slate-900 border border-blue-500/30 p-6 rounded-3xl shadow-2xl w-full max-w-md"
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold flex items-center gap-2 text-blue-400">
                    <Users size={20} /> Deploy Volunteer
                  </h3>
                  <button onClick={() => setTaskModalOpen(false)} className="text-gray-400 hover:text-white">
                    <X size={20} />
                  </button>
                </div>
                
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Task Description</label>
                    <textarea 
                      required rows={2}
                      value={taskDesc} onChange={e => setTaskDesc(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 text-white text-sm resize-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Location</label>
                    <input 
                      type="text" required
                      value={taskLocation} onChange={e => setTaskLocation(e.target.value)}
                      placeholder="e.g. Info Desk, Gate A"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Select Volunteer</label>
                    <select 
                      required
                      value={taskVolunteer} onChange={e => setTaskVolunteer(e.target.value)}
                      className="w-full bg-black border border-white/20 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 text-white text-sm"
                    >
                      <option value="" disabled>Select an available volunteer...</option>
                      {volunteers?.map((v: any) => (
                        <option key={v.id} value={v.id} disabled={!v.isAvailable}>
                          {v.name} {!v.isAvailable && '(Busy)'}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="pt-4 flex gap-3">
                    <button 
                      type="button" onClick={() => setTaskModalOpen(false)}
                      className="flex-1 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-bold transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" disabled={isCreatingTask || !taskVolunteer}
                      className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold transition-colors"
                    >
                      Deploy Now
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Module 1: Dashboard Overview */}
        <section>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Activity className="text-purple-400" size={20} />
            Live Overview
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-5 flex flex-col">
              <span className="text-gray-400 text-sm font-medium mb-1">Total Fans</span>
              <div className="text-3xl font-black text-white flex items-center gap-2">
                {stats?.fans || 0} <Users size={20} className="text-blue-400" />
              </div>
            </div>
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-5 flex flex-col">
              <span className="text-gray-400 text-sm font-medium mb-1">Active Volunteers</span>
              <div className="text-3xl font-black text-white flex items-center gap-2">
                {stats?.volunteers || 0} <HeartHandshake size={20} className="text-pink-400" />
              </div>
            </div>
            <div className="bg-slate-900 border border-red-500/20 rounded-2xl p-5 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <AlertTriangle size={64} className="text-red-500" />
              </div>
              <span className="text-red-300 text-sm font-medium mb-1">Pending Emergencies</span>
              <div className="text-3xl font-black text-red-500 flex items-center gap-2">
                {stats?.pendingReports || 0}
              </div>
            </div>
            <div className="bg-slate-900 border border-emerald-500/20 rounded-2xl p-5 flex flex-col">
              <span className="text-emerald-300 text-sm font-medium mb-1">Resolved Emergencies</span>
              <div className="text-3xl font-black text-emerald-400 flex items-center gap-2">
                {stats?.resolvedReports || 0} <CheckCircle size={20} className="text-emerald-400" />
              </div>
            </div>

            {/* Lucky Draw Overview Card */}
            <div className="bg-gradient-to-br from-emerald-900/40 to-teal-900/40 border border-emerald-500/30 rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute -bottom-12 -right-12 text-emerald-500/10">
                <Trophy size={160} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-emerald-500/20 rounded-2xl text-emerald-400">
                    <Trophy size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-emerald-50">Green Lucky Draw</h3>
                    <p className="text-emerald-200/60 text-sm">Manage sustainability rewards</p>
                  </div>
                </div>
                
                <div className="mt-6 flex gap-3">
                  <Link 
                    href="/dashboard/manager/lucky-draw"
                    className="w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    Manage Lucky Draw <ExternalLink size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Module 2: Emergency Management */}
        <section id="emergency-section">
          <div className="bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/10 bg-black/20 flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <AlertTriangle className="text-red-500" size={20} />
                Emergency Management
              </h2>
              <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded-full">
                {reports.length} Total Reports
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 text-sm text-gray-400">
                    <th className="p-4 font-medium">Time</th>
                    <th className="p-4 font-medium">Reporter</th>
                    <th className="p-4 font-medium">Category</th>
                    <th className="p-4 font-medium">Location</th>
                    <th className="p-4 font-medium">Status</th>
                    <th className="p-4 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {reports.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-500">
                        No emergency reports found.
                      </td>
                    </tr>
                  ) : reports.map((r: any) => (
                    <tr key={r.id} className="hover:bg-white/5 transition-colors group">
                      <td className="p-4 text-gray-400" suppressHydrationWarning>
                        {new Date(r.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </td>
                      <td className="p-4 font-medium">{r.reporter_name}</td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded bg-white/10 text-xs font-bold">
                          {r.category}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="text-gray-300">{r.location}</div>
                        {/* Resolution Notes Expansion */}
                        {r.status === 'Resolved' && r.resolution_notes && (
                          <div className="mt-2">
                            <button 
                              onClick={() => toggleNotes(r.id)}
                              className="text-xs text-emerald-400 flex items-center gap-1 hover:text-emerald-300 transition-colors"
                            >
                              {expandedNotes[r.id] ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              Resolution Notes
                            </button>
                            <AnimatePresence>
                              {expandedNotes[r.id] && (
                                <motion.div 
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="text-xs text-gray-400 mt-1 bg-black/30 p-2 rounded border border-white/5"
                                >
                                  {r.resolution_notes}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                          r.status === 'Pending' ? 'bg-red-500/20 text-red-400' :
                          (r.status === 'Assigned' || r.status === 'Accepted') ? 'bg-yellow-500/20 text-yellow-400' :
                          (r.status === 'In Progress' || r.status === 'On The Way' || r.status === 'Arrived') ? 'bg-blue-500/20 text-blue-400' :
                          'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {r.status === 'Pending' && (
                            <select 
                              disabled={isUpdating === r.id}
                              onChange={(e) => handleAssignVolunteer(r.id, e.target.value)}
                              className="bg-black border border-white/20 text-white text-xs rounded px-2 py-1 focus:ring-purple-500 min-w-[140px]"
                              defaultValue=""
                            >
                              <option value="" disabled>Assign Volunteer</option>
                              {volunteers?.map((v: any) => (
                                <option key={v.id} value={v.id} disabled={!v.isAvailable}>
                                  {v.name} {!v.isAvailable && '(Busy)'}
                                </option>
                              ))}
                            </select>
                          )}
                          {r.status === 'Assigned' && (
                            <button 
                              disabled={isUpdating === r.id}
                              onClick={() => handleUpdateStatus(r.id, 'In Progress')}
                              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded transition-colors disabled:opacity-50 whitespace-nowrap"
                            >
                              Mark In Progress
                            </button>
                          )}
                          {(r.status === 'In Progress' || r.status === 'Arrived' || r.status === 'Accepted' || r.status === 'On The Way') && (
                            <button 
                              disabled={isUpdating === r.id}
                              onClick={() => handleUpdateStatus(r.id, 'Resolved')}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded transition-colors disabled:opacity-50 whitespace-nowrap"
                            >
                              Mark Resolved
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Module 3: Broadcast Notification with AI */}
          <section id="broadcast-section">
            <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-purple-500/30 rounded-3xl p-6 shadow-2xl h-full flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2 text-purple-300">
                  <Bell size={20} />
                  Broadcast Notification
                </h2>
              </div>
              
              <div className="mb-6 p-4 bg-black/30 border border-purple-500/20 rounded-2xl">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={16} className="text-pink-400" />
                  <h3 className="text-sm font-bold text-pink-300">AI Broadcast Generator</h3>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Type</label>
                    <select 
                      value={aiBroadcastType} onChange={e => setAiBroadcastType(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:ring-1 focus:ring-purple-500"
                    >
                      <option>Crowd Management</option>
                      <option>Emergency</option>
                      <option>Weather</option>
                      <option>Transport</option>
                      <option>General Announcement</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Context (Optional)</label>
                    <input 
                      type="text"
                      value={aiBroadcastContext} onChange={e => setAiBroadcastContext(e.target.value)}
                      placeholder="e.g. Heavy crowd near Gate 4"
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-sm focus:ring-1 focus:ring-purple-500"
                    />
                  </div>
                </div>
                <button
                  onClick={handleGenerateBroadcast}
                  disabled={isGeneratingBroadcast}
                  className="w-full py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 text-white rounded-lg text-sm font-bold transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {isGeneratingBroadcast ? <RefreshCw className="animate-spin" size={16} /> : <Sparkles size={16} />}
                  Generate Message
                </button>
              </div>

              <form onSubmit={handleBroadcast} className="space-y-4 mt-auto">
                <div>
                  <label className="block text-xs font-medium text-purple-200 mb-1">Notification Title</label>
                  <input 
                    type="text" required
                    value={broadcastTitle} onChange={e => setBroadcastTitle(e.target.value)}
                    className="w-full bg-black/40 border border-purple-500/30 rounded-xl px-4 py-2 focus:ring-2 focus:ring-purple-500 text-white text-sm placeholder:text-gray-500"
                    placeholder="e.g. Weather Alert"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-200 mb-1">Message</label>
                  <textarea 
                    required rows={4}
                    value={broadcastMsg} onChange={e => setBroadcastMsg(e.target.value)}
                    className="w-full bg-black/40 border border-purple-500/30 rounded-xl px-4 py-2 focus:ring-2 focus:ring-purple-500 text-white text-sm resize-none placeholder:text-gray-500"
                    placeholder="Type your message to all fans..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-purple-200 mb-1">Priority</label>
                  <select 
                    value={broadcastPriority} onChange={e => setBroadcastPriority(e.target.value)}
                    className="w-full bg-black/40 border border-purple-500/30 rounded-xl px-4 py-2 focus:ring-2 focus:ring-purple-500 text-white text-sm"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High (Red Alert)</option>
                  </select>
                </div>
                
                {broadcastStatus === 'success' && <div className="text-emerald-400 text-sm font-bold p-2 bg-emerald-500/10 rounded-lg">Broadcast sent successfully!</div>}
                {broadcastStatus === 'error' && <div className="text-red-400 text-sm font-bold p-2 bg-red-500/10 rounded-lg border border-red-500/20">{broadcastError}</div>}

                <button 
                  disabled={broadcastStatus === 'submitting'}
                  type="submit"
                  className="w-full py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Send size={18} />
                  Send to All Fans
                </button>
              </form>
            </div>
          </section>

          {/* Module 4: Green Stars Analytics */}
          <section>
            <div className="bg-gradient-to-br from-emerald-900/40 to-green-900/40 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl h-full relative overflow-hidden group flex flex-col justify-center">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform duration-500 pointer-events-none">
                <Star size={120} />
              </div>
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-emerald-300">
                <Target size={20} />
                Green Stars Analytics
              </h2>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/30 rounded-2xl p-4 border border-white/5">
                  <span className="text-xs text-emerald-400/70 font-bold uppercase tracking-wider">Total Participants</span>
                  <div className="text-3xl font-black text-white mt-1">{greenStats?.totalParticipants || 0}</div>
                </div>
                <div className="bg-black/30 rounded-2xl p-4 border border-white/5">
                  <span className="text-xs text-emerald-400/70 font-bold uppercase tracking-wider">Avg Stars/Fan</span>
                  <div className="text-3xl font-black text-emerald-400 mt-1 flex items-baseline gap-1">
                    {greenStats?.avgStars || 0} <span className="text-sm">⭐</span>
                  </div>
                </div>
                <div className="bg-black/30 rounded-2xl p-4 border border-white/5">
                  <span className="text-xs text-emerald-400/70 font-bold uppercase tracking-wider">Top Transport</span>
                  <div className="text-xl font-bold text-white mt-2 capitalize">{greenStats?.mostPopularTransport || 'N/A'}</div>
                </div>
                <div className="bg-black/30 rounded-2xl p-4 border border-white/5">
                  <span className="text-xs text-emerald-400/70 font-bold uppercase tracking-wider">Top Action</span>
                  <div className="text-xl font-bold text-white mt-2 truncate" title={greenStats?.mostCommonAction || ''}>
                    {greenStats?.mostCommonAction || 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

      </main>
    </div>
  )
}
