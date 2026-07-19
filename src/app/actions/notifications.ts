'use server'

import { createClient } from '@/utils/supabase/server'

export async function getAllFanNotifications() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Unauthorized' }

  const { data: broadcasts, error: bError } = await supabase
    .from('broadcast_notifications')
    .select('*')
    .order('created_at', { ascending: false })

  const { data: directs, error: dError } = await supabase
    .from('direct_notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (bError || dError) {
    return { success: false, error: 'Failed to fetch notifications' }
  }

  // Check if the user is a winner to inject the winner notification
  // This bypasses the RLS issue where managers couldn't insert direct_notifications
  const { data: winner, error: winnerError } = await supabase
    .from('lucky_draw_winners')
    .select('*')
    .eq('winner_id', user.id)
    .single()

  console.log("Checking winner for user:", user.id);
  console.log("Winner data:", winner, "Error:", winnerError);

  // Combine and sort
  const allNotifs = [
    ...(broadcasts || []).map(n => ({ ...n, type: 'broadcast' })),
    ...(directs || []).map(n => ({ ...n, type: 'direct' }))
  ]

  if (winner) {
    allNotifs.push({
      id: 'winner-' + winner.id,
      title: '🎉 Congratulations!',
      message: 'You have been selected as the Green Lucky Draw Winner! 🏆 You have won an Official FIFA Player-Signed Jersey for supporting sustainable practices during the FIFA World Cup. Please visit the Fan Engagement Booth near Gate 2 after the match with your digital ticket to collect your prize.',
      is_read: false,
      created_at: new Date(Date.now() + 100000).toISOString(), // Future timestamp so it always sorts to top
      type: 'direct'
    })
  }

  allNotifs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  return { success: true, data: allNotifs }
}
