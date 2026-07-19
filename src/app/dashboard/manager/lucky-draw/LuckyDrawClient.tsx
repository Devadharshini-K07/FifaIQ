'use client'

import { useState, useEffect } from 'react'
import { Trophy, Users, CheckCircle, Clock, AlertTriangle, Gift, MapPin, Calendar, Mail, RefreshCw } from 'lucide-react'
import { selectLuckyDrawWinner, endMatch, updateLuckyDrawStatus, resetLuckyDrawDemo } from '@/app/actions/sustainability'

export default function LuckyDrawClient({ matchId, initialMatchStatus, eligibleParticipants, initialWinner }: any) {
  const [matchStatus, setMatchStatus] = useState(initialMatchStatus)
  const [winner, setWinner] = useState(initialWinner)
  const [isEnding, setIsEnding] = useState(false)
  const [isSelecting, setIsSelecting] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError('')
        setSuccess('')
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [error, success])

  const handleEndMatch = async () => {
    setIsEnding(true)
    setError('')
    setSuccess('')
    const res = await endMatch(matchId)
    if (res.success) {
      setMatchStatus('Finished')
    } else {
      setError(res.error || 'Failed to end match')
    }
    setIsEnding(false)
  }

  const handleSelectWinner = async () => {
    setIsSelecting(true)
    setError('')
    setSuccess('')
    
    // Simulate drumroll
    await new Promise(r => setTimeout(r, 2000))
    
    const res = await selectLuckyDrawWinner(matchId)
    if (res.success && res.data) {
      setWinner(res.data)
    } else {
      setError(res.error || 'Failed to select winner')
    }
    setIsSelecting(false)
  }

  const handleUpdateStatus = async (status: string) => {
    setIsUpdating(true)
    const res = await updateLuckyDrawStatus(winner.id, status)
    if (res.success) {
      setWinner({ ...winner, status })
    }
    setIsUpdating(false)
  }

  const handleResetDemo = async () => {
    const confirmed = window.confirm(
      "Reset this Lucky Draw for demonstration purposes?\n\nThis will remove the selected winner, delete all Lucky Draw notifications, and allow the Lucky Draw to be conducted again for the same match."
    )
    if (!confirmed) return

    setIsResetting(true)
    setError('')
    setSuccess('')
    const res = await resetLuckyDrawDemo(matchId)
    if (res.success) {
      setWinner(null)
      setMatchStatus('Active')
      setSuccess('✅ Demo reset successfully. The Lucky Draw has been restored to its initial state.')
    } else {
      setError(res.error || 'Failed to reset Lucky Draw. Please try again.')
    }
    setIsResetting(false)
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-teal-400 flex items-center gap-3">
            <Trophy className="text-emerald-400" size={32} />
            Lucky Draw Management
          </h1>
          <p className="text-gray-400 mt-1">Manage the Green Lucky Draw for Match {matchId}</p>
        </div>
        
        <div className="flex gap-3">
          {process.env.NODE_ENV === 'development' && (
            <button
              onClick={handleResetDemo}
              disabled={isResetting || isSelecting}
              className="px-4 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-xl font-bold transition-colors disabled:opacity-50 flex items-center gap-2 text-white"
            >
              <RefreshCw size={18} className={isResetting ? "animate-spin" : ""} />
              Reset Demo
            </button>
          )}

          {matchStatus === 'Active' ? (
            <button 
              onClick={handleEndMatch}
              disabled={isEnding || isSelecting}
              className="px-6 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-bold transition-colors disabled:opacity-50 flex items-center gap-2 text-white"
            >
              {isEnding ? <Clock className="animate-spin" size={18} /> : <CheckCircle size={18} />}
              Mark Match as Finished
            </button>
          ) : (
            <div className="px-6 py-3 bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 rounded-xl font-bold flex items-center gap-2">
              <CheckCircle size={18} /> Match Finished
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 flex items-center gap-3">
          <AlertTriangle size={20} /> {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-500/20 border border-emerald-500/50 rounded-xl text-emerald-200 flex items-center gap-3">
          <CheckCircle size={20} /> {success}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column: Stats & Winner */}
        <div className="lg:col-span-2 space-y-6">
          
          {winner ? (
            <div className="bg-gradient-to-br from-yellow-900/40 to-amber-900/40 border border-yellow-500/50 rounded-3xl p-8 relative overflow-hidden shadow-2xl shadow-yellow-900/20 hover:shadow-yellow-900/40 transition-shadow duration-500">
              <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-[80px]"></div>
              
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                <div className="w-32 h-32 bg-gradient-to-br from-yellow-400 to-amber-600 rounded-full flex items-center justify-center shrink-0 shadow-lg shadow-yellow-500/30">
                  <Trophy size={64} className="text-black drop-shadow-lg" />
                </div>
                
                <div className="flex-1 text-center md:text-left">
                  <span className="px-3 py-1 bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 rounded-full text-sm font-bold tracking-wider uppercase mb-4 inline-block shadow-sm">
                    🏆 Official Lucky Draw Winner
                  </span>
                  
                  <h2 className="text-3xl font-black text-white mb-2">
                    {winner.profiles?.full_name || `Fan User ${winner.winner_id.substring(0,8)}`}
                  </h2>
                  
                  <div className="space-y-3 text-amber-100/80 mb-6 bg-black/20 p-4 rounded-xl border border-white/5">
                    <p className="flex items-center justify-center md:justify-start gap-3">
                      <Mail size={16} className="text-yellow-400"/> 
                      <strong>Email:</strong> {winner.profiles?.email || 'Not provided'}
                    </p>
                    <p className="flex items-center justify-center md:justify-start gap-3">
                      <Gift size={16} className="text-yellow-400"/> 
                      <strong>Prize:</strong> <span className="text-white font-medium">{winner.prize}</span>
                    </p>
                    <p className="flex items-center justify-center md:justify-start gap-3">
                      <Calendar size={16} className="text-yellow-400"/> 
                      <strong>Match:</strong> {winner.match_id}
                    </p>
                    <p className="flex items-center justify-center md:justify-start gap-3">
                      <Clock size={16} className="text-yellow-400"/> 
                      <strong>Selection Time:</strong> {new Date(winner.created_at).toISOString().replace('T', ' ').substring(0, 16)} UTC
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-center md:justify-start gap-4">
                    {winner.status === 'Pending Collection' ? (
                      <button 
                        onClick={() => handleUpdateStatus('Collected')}
                        disabled={isUpdating}
                        className="px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg font-bold transition-colors shadow-lg disabled:opacity-50"
                      >
                        {isUpdating ? 'Updating...' : 'Mark Prize as Collected'}
                      </button>
                    ) : (
                      <div className="px-6 py-3 bg-white/10 border border-yellow-500/30 rounded-lg font-bold flex items-center gap-2 text-yellow-400">
                        <CheckCircle size={18} /> Prize Collected
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 border border-white/10 rounded-3xl p-12 text-center flex flex-col items-center justify-center min-h-[400px]">
              <Trophy size={64} className="text-white/10 mb-6" />
              <h2 className="text-2xl font-bold mb-2 text-white">No Winner Selected Yet</h2>
              <p className="text-slate-400 mb-8 max-w-md">The match must be finished before selecting a lucky draw winner from the pool of eligible participants.</p>
              
              <button
                onClick={handleSelectWinner}
                disabled={matchStatus !== 'Finished' || isSelecting || eligibleParticipants.length === 0}
                className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 rounded-xl font-bold text-lg shadow-xl shadow-emerald-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 text-white"
              >
                {isSelecting ? (
                  <>
                    <Clock className="animate-spin" size={24} /> Processing Selection...
                  </>
                ) : (
                  <>
                    <SparklesIcon /> Conduct Lucky Draw
                  </>
                )}
              </button>
              
              {matchStatus !== 'Finished' && (
                <p className="text-sm text-red-400 mt-4">Match must be finished first.</p>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Eligible List */}
        <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 flex flex-col max-h-[600px]">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
            <Users className="text-emerald-400" size={20} />
            Eligible Fans ({eligibleParticipants.length})
          </h3>
          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
            {eligibleParticipants.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No fans have reached 50 Green Stars yet.</p>
            ) : (
              eligibleParticipants.map((p: any, idx: number) => (
                <div key={idx} className="p-3 bg-black/40 border border-white/5 rounded-xl flex justify-between items-center text-slate-200">
                  <div className="truncate pr-4 text-sm font-medium">User: {p.user_id.substring(0,6)}...</div>
                  <div className="shrink-0 bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded font-bold text-xs">
                    {p.total_stars} ⭐
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function SparklesIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
    </svg>
  )
}
