import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Trophy, Gift, MapPin, CheckCircle, Clock, Info } from 'lucide-react'
import { getLuckyDrawWinner } from '@/app/actions/sustainability'
import { CURRENT_MATCH_ID } from '@/lib/constants'

export default async function WinnersPage() {
  const supabase = await createClient()

  // Ensure user is logged in
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fetch the winner for the current match
  const winnerResponse = await getLuckyDrawWinner(CURRENT_MATCH_ID)
  const winner = winnerResponse.data

  const isWinner = winner && winner.winner_id === user.id

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Trophy className="text-emerald-400" size={32} />
            Green Lucky Draw Winners
          </h1>
          <p className="text-gray-400 mt-1">See who won the official FIFA sustainability rewards.</p>
        </div>
      </div>

      {!winner ? (
        <div className="bg-white/5 border border-white/10 rounded-3xl p-12 text-center flex flex-col items-center justify-center">
          <Clock size={48} className="text-emerald-500/50 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Winner Selection Pending</h2>
          <p className="text-gray-400 max-w-md">The Green Lucky Draw winner will be announced here shortly after the match ends. Keep earning Green Stars for a chance to win!</p>
        </div>
      ) : isWinner ? (
        <div className="bg-gradient-to-br from-emerald-900/60 to-teal-900/60 border-2 border-emerald-500/50 rounded-3xl p-8 relative overflow-hidden shadow-2xl shadow-emerald-500/20">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-[80px] animate-pulse"></div>
          
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shrink-0 shadow-xl shadow-emerald-500/40 mb-6">
              <Trophy size={48} className="text-white drop-shadow-lg" />
            </div>
            
            <span className="px-4 py-1.5 bg-emerald-500/30 text-emerald-200 rounded-full text-sm font-bold tracking-widest uppercase mb-4 animate-bounce">Winner</span>
            <h2 className="text-4xl font-black text-white mb-4">🏆 Congratulations! 🏆</h2>
            <p className="text-xl text-emerald-100 mb-8 max-w-lg">You are the Green Lucky Draw Winner! Thank you for your outstanding commitment to sustainability.</p>
            
            <div className="grid md:grid-cols-3 gap-4 w-full text-left">
              <div className="bg-black/40 border border-emerald-500/20 p-5 rounded-2xl">
                <Gift className="text-emerald-400 mb-2" size={24} />
                <h4 className="text-emerald-200 text-sm font-medium mb-1">Your Prize</h4>
                <p className="font-bold text-lg">{winner.prize}</p>
              </div>
              
              <div className="bg-black/40 border border-emerald-500/20 p-5 rounded-2xl">
                <MapPin className="text-emerald-400 mb-2" size={24} />
                <h4 className="text-emerald-200 text-sm font-medium mb-1">Collection Location</h4>
                <p className="font-bold text-lg">{winner.collection_location}</p>
                <p className="text-sm text-gray-400 mt-1">{winner.collection_time}</p>
              </div>
              
              <div className="bg-black/40 border border-emerald-500/20 p-5 rounded-2xl flex flex-col justify-center">
                <CheckCircle className="text-emerald-400 mb-2" size={24} />
                <h4 className="text-emerald-200 text-sm font-medium mb-1">Status</h4>
                <p className="font-bold text-lg">{winner.status}</p>
                {winner.status === 'Pending Collection' && (
                  <p className="text-sm text-yellow-400/80 mt-1">Please show your digital ticket to collect.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                <Trophy size={40} className="text-emerald-400" />
              </div>
              
              <div className="flex-1 text-center md:text-left">
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-sm font-bold tracking-wider uppercase mb-3 inline-block">Official Winner</span>
                <h2 className="text-2xl font-bold text-white mb-2">Participant ID: {winner.winner_id.substring(0,8)}...</h2>
                <div className="flex flex-col md:flex-row gap-4 text-gray-400 text-sm mt-4">
                  <div className="flex items-center gap-2 justify-center md:justify-start">
                    <Gift size={16} className="text-emerald-400" />
                    <span>{winner.prize}</span>
                  </div>
                  <div className="flex items-center gap-2 justify-center md:justify-start">
                    <CheckCircle size={16} className="text-emerald-400" />
                    <span>Status: {winner.status}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-900/20 border border-blue-500/20 rounded-2xl p-6 flex gap-4">
            <Info size={24} className="text-blue-400 shrink-0" />
            <div>
              <h4 className="font-bold text-blue-200 mb-1">🌱 Keep Supporting Sustainability!</h4>
              <p className="text-blue-200/70 text-sm">You didn't win this time, but your efforts make a huge difference. Keep earning Green Stars in future matches for another chance to win exciting FIFA rewards!</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
