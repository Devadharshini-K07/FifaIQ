'use client'

import { useState } from 'react'
import { AlertTriangle, ShieldAlert, HeartPulse, Baby, Info } from 'lucide-react'
import { createEmergencyReport } from '@/app/actions/emergency'

export default function EmergencyPage() {
  const [type, setType] = useState('')
  const [location, setLocation] = useState('')
  const [desc, setDesc] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const incidentTypes = [
    { id: 'Medical', label: 'Medical Emergency', icon: HeartPulse, color: 'text-red-400' },
    { id: 'Security', label: 'Security Incident', icon: ShieldAlert, color: 'text-orange-400' },
    { id: 'Lost Child', label: 'Lost Child', icon: Baby, color: 'text-yellow-400' },
    { id: 'Facility', label: 'Facility Issue', icon: Info, color: 'text-blue-400' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!type || !location) return
    setStatus('submitting')
    
    const res = await createEmergencyReport(type, location, desc, 'manual')
    if (res.success) {
      setStatus('success')
      setType('')
      setLocation('')
      setDesc('')
      setErrorMessage('')
    } else {
      setStatus('error')
      setErrorMessage(res.error || 'Unknown error occurred.')
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-20 md:pb-0">
      <div className="text-center">
        <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.3)]">
          <AlertTriangle className="text-red-500" size={40} />
        </div>
        <h1 className="text-3xl font-black mb-2">Emergency Assistance</h1>
        <p className="text-gray-400">If this is a life-threatening emergency, please find the nearest steward immediately.</p>
      </div>

      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 md:p-8">
        {status === 'success' ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/50">
              <span className="text-2xl text-green-400">✓</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">Report Submitted</h2>
            <p className="text-gray-400">Authorities have been notified and help is on the way. Please stay calm and remain at your location if safe.</p>
            <button 
              onClick={() => setStatus('idle')}
              className="mt-8 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
            >
              Submit Another Report
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">Select Incident Type *</label>
              <div className="grid grid-cols-2 gap-3">
                {incidentTypes.map(it => (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => setType(it.id)}
                    className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border transition-all ${
                      type === it.id 
                        ? 'bg-red-500/20 border-red-500' 
                        : 'bg-black/20 border-white/5 hover:bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <it.icon size={24} className={it.color} />
                    <span className="text-sm font-medium">{it.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Your Location *</label>
              <input 
                type="text"
                required
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g. Near Gate B, Section 102 Row F" 
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all text-white placeholder:text-gray-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Additional Description (Optional)</label>
              <textarea 
                rows={3}
                value={desc}
                onChange={e => setDesc(e.target.value)}
                placeholder="Provide any additional details that might help..." 
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all text-white placeholder:text-gray-600 resize-none"
              />
            </div>

            {status === 'error' && (
              <div className="p-4 bg-red-900/50 border border-red-500/50 rounded-xl text-red-200 text-sm">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={!type || !location || status === 'submitting'}
              className="w-full py-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:hover:bg-red-600 text-white font-bold rounded-xl shadow-lg transition-all"
            >
              {status === 'submitting' ? 'Submitting...' : 'Send Emergency Alert'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
