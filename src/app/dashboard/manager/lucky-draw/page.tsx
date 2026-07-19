import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import LuckyDrawClient from './LuckyDrawClient'
import { getEligibleParticipants, getLuckyDrawWinner, getMatchStatus } from '@/app/actions/sustainability'
import { CURRENT_MATCH_ID } from '@/lib/constants'

export default async function LuckyDrawPage() {
  const supabase = await createClient()

  // Verify manager role
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'manager') {
    redirect('/dashboard/fan')
  }

  // Fetch data for the current match
  const matchStatusResponse = await getMatchStatus(CURRENT_MATCH_ID)
  const eligibleResponse = await getEligibleParticipants(CURRENT_MATCH_ID)
  const winnerResponse = await getLuckyDrawWinner(CURRENT_MATCH_ID)

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20">
      <LuckyDrawClient 
        matchId={CURRENT_MATCH_ID}
        initialMatchStatus={matchStatusResponse.data || 'Active'}
        eligibleParticipants={eligibleResponse.data || []}
        initialWinner={winnerResponse.data || null}
      />
    </div>
  )
}
