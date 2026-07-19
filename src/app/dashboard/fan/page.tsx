import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { t } from '@/utils/translations'
import { AlertTriangle, MapPin, Ticket, Clock, Star, Bell, CheckCircle, Leaf, ArrowRight, Award } from 'lucide-react'
import { getGreenStars } from '@/app/actions/sustainability'
import { getLatestBroadcast } from '@/app/actions/manager'

import { CURRENT_MATCH_ID } from '@/lib/constants'

export default async function FanDashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const lang = profile?.language_preference || 'en'
  const userName = user.email?.split('@')[0] || 'Fan'

  const matchInfo = {
    home: 'Argentina',
    away: 'France',
    venue: 'Estadio Azteca',
    date: 'July 19, 2026',
    kickoff: '18:00 Local Time',
    ticket: { section: '102', row: 'F', seat: '24', gate: 'Gate C' }
  }

  // Fetch Green Stars data
  const { success: starsSuccess, data: starsData } = await getGreenStars(CURRENT_MATCH_ID)
  const isGreenSubmitted = starsSuccess && starsData
  const totalStars = isGreenSubmitted ? starsData.total_stars : 0

  // Fetch Latest Broadcast Notification
  const { success: broadcastSuccess, data: broadcastData } = await getLatestBroadcast()

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t('welcome', lang)}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 capitalize">{userName}</span></h1>
          <p className="text-gray-400 mt-1">Ready for the big match?</p>
        </div>
        
        <Link 
          href="/dashboard/fan/emergency"
          className="flex items-center justify-center gap-2 px-6 py-3 bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30 rounded-xl transition-all font-semibold shadow-[0_0_20px_rgba(239,68,68,0.2)]"
        >
          <AlertTriangle size={20} />
          {t('emergency_assistance', lang)}
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Match Info Card */}
        <div className="md:col-span-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-purple-500/20 transition-all"></div>
          
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <span className="text-purple-400">🏆</span> {t('match_info', lang)}
          </h2>
          
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-6 w-full md:w-auto">
              <div className="text-center">
                <div className="text-3xl font-black">{matchInfo.home}</div>
              </div>
              <div className="text-2xl font-bold text-gray-500">VS</div>
              <div className="text-center">
                <div className="text-3xl font-black">{matchInfo.away}</div>
              </div>
            </div>
            
            <div className="w-full md:w-px md:h-16 bg-white/10"></div>
            
            <div className="space-y-3 w-full md:w-auto">
              <div className="flex items-center gap-3 text-gray-300">
                <MapPin size={18} className="text-pink-400" />
                <span>{matchInfo.venue}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-300">
                <Clock size={18} className="text-pink-400" />
                <span>{matchInfo.date} • {matchInfo.kickoff}</span>
              </div>
            </div>
          </div>
          
          <div className="mt-8 bg-black/40 rounded-xl p-4 flex flex-wrap justify-around items-center gap-4 border border-white/5">
            <div className="flex items-center gap-2">
              <Ticket size={20} className="text-purple-400" />
              <span className="text-gray-400 text-sm">Gate:</span>
              <span className="font-bold">{matchInfo.ticket.gate}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">Section:</span>
              <span className="font-bold">{matchInfo.ticket.section}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">Row:</span>
              <span className="font-bold">{matchInfo.ticket.row}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">Seat:</span>
              <span className="font-bold">{matchInfo.ticket.seat}</span>
            </div>
          </div>
        </div>

        {/* Right Column Stats */}
        <div className="space-y-6">
          {/* Green Stars */}
          <div className="bg-gradient-to-br from-emerald-900/40 to-green-900/40 border border-emerald-500/20 backdrop-blur-md rounded-2xl p-6 relative overflow-hidden group">
            <div className="flex items-center gap-3 mb-2">
              <Leaf className="text-emerald-400" size={24} />
              <h3 className="font-semibold text-emerald-100">Green Stars</h3>
            </div>
            
            <div className="flex items-baseline gap-2 mt-4">
              <div className="text-4xl font-black text-white">{totalStars}</div>
              <div className="text-emerald-400 font-bold">⭐</div>
            </div>

            {isGreenSubmitted ? (
              <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <span className="text-lg">🚲</span> Transport: <span className="text-white font-medium">{starsData.transport_mode}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <CheckCircle size={16} className="text-emerald-400" /> Green Actions: <span className="text-white font-medium">{starsData.green_actions?.length || 0} Completed</span>
                </div>
                
                {totalStars >= 50 && (
                  <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-yellow-500/20 border border-yellow-500/30 rounded-lg text-yellow-400 text-xs font-bold">
                    <Award size={14} /> Eco Fan Badge
                  </div>
                )}
                
                <div className="mt-4 flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                  <CheckCircle size={16} /> Today's Green Impact Submitted
                </div>
                
                <Link href="/dashboard/fan/sustainability" className="mt-4 block w-full text-center py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium transition-colors">
                  View Today's Green Impact →
                </Link>
              </div>
            ) : (
              <div className="mt-6 pt-4 border-t border-white/10">
                <Link href="/dashboard/fan/sustainability" className="flex items-center justify-between p-3 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/50 rounded-xl transition-colors group/btn">
                  <span className="text-sm font-bold text-emerald-100 flex items-center gap-2">
                    <Leaf size={16} className="text-emerald-400" />
                    Complete Today's Assessment
                  </span>
                  <ArrowRight size={16} className="text-emerald-400 group-hover/btn:translate-x-1 transition-transform" />
                </Link>
              </div>
            )}
          </div>

          {/* Notifications */}
          <Link href="/dashboard/fan/notifications" className="block bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 hover:scale-[1.02] transition-transform">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">{t('notifications', lang)}</h3>
              <div className="relative">
                <Bell size={20} className="text-gray-400" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900"></span>
              </div>
            </div>
            
            {broadcastSuccess && broadcastData ? (
              <div className="space-y-3">
                <div className={`p-4 rounded-xl border ${
                  broadcastData.priority === 'High' ? 'bg-red-500/20 border-red-500/30' :
                  broadcastData.priority === 'Medium' ? 'bg-yellow-500/20 border-yellow-500/30' :
                  'bg-blue-500/20 border-blue-500/30'
                }`}>
                  <h4 className="font-bold text-sm mb-1">{broadcastData.title}</h4>
                  <p className="text-xs text-gray-300">{broadcastData.message}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-white/5 rounded-xl">
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-blue-400"></div>
                  <div>
                    <p className="text-sm font-medium">Gate A is currently experiencing high wait times.</p>
                    <span className="text-xs text-gray-400">10 mins ago</span>
                  </div>
                </div>
              </div>
            )}
          </Link>
        </div>
      </div>
    </div>
  )
}
