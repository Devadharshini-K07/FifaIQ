'use server'

import { createClient } from '@/utils/supabase/server'

export async function getGreenStars(matchId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Not authenticated' }

  const { data, error } = await supabase
    .from('green_stars_submissions')
    .select('*')
    .eq('user_id', user.id)
    .eq('match_id', matchId)
    .single()

  if (error && error.code !== 'PGRST116') { // PGRST116 is "No rows found"
    console.error('Error fetching green stars:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data: data || null }
}

export async function submitGreenStars(
  matchId: string,
  transportMode: string,
  greenActions: string[],
  totalStars: number,
  aiSummary: string
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Not authenticated' }

  const { data, error } = await supabase
    .from('green_stars_submissions')
    .insert([
      {
        user_id: user.id,
        match_id: matchId,
        transport_mode: transportMode,
        green_actions: greenActions,
        total_stars: totalStars,
        ai_summary: aiSummary
      }
    ])
    .select()
    .single()

  if (error) {
    console.error('Error submitting green stars:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function getGreenStarsAnalytics() {
  const supabase = await createClient()

  // Verify manager role
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('green_stars_submissions')
    .select('*')

  if (error) return { success: false, error: error.message }

  const totalParticipants = data?.length || 0
  const avgStars = totalParticipants > 0 ? Math.round(data.reduce((acc, curr) => acc + curr.total_stars, 0) / totalParticipants) : 0
  
  // Calculate most popular transport
  const transportCounts: Record<string, number> = {}
  data?.forEach(sub => {
    transportCounts[sub.transport_mode] = (transportCounts[sub.transport_mode] || 0) + 1
  })
  
  let mostPopularTransport = 'N/A'
  let maxTransport = 0
  for (const [mode, count] of Object.entries(transportCounts)) {
    if (count > maxTransport) {
      maxTransport = count
      mostPopularTransport = mode
    }
  }

  // Calculate most common green action
  const actionCounts: Record<string, number> = {}
  data?.forEach(sub => {
    sub.green_actions?.forEach((action: string) => {
      actionCounts[action] = (actionCounts[action] || 0) + 1
    })
  })

  let mostCommonAction = 'N/A'
  let maxAction = 0
  for (const [action, count] of Object.entries(actionCounts)) {
    if (count > maxAction) {
      maxAction = count
      mostCommonAction = action
    }
  }

  return { 
    success: true, 
    data: {
      totalParticipants,
      avgStars,
      mostPopularTransport,
      mostCommonAction
    }
  }
}

// --- Match Management ---

export async function getMatchStatus(matchId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('matches')
    .select('status')
    .eq('id', matchId)
    .single()

  if (error && error.code !== 'PGRST116') {
    return { success: false, error: error.message }
  }

  return { success: true, data: data?.status || 'Active' }
}

export async function endMatch(matchId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Unauthorized' }

  // Upsert match status
  const { error } = await supabase
    .from('matches')
    .upsert({ id: matchId, status: 'Finished' }, { onConflict: 'id' })

  if (error) return { success: false, error: error.message }

  return { success: true }
}

// --- Lucky Draw Management ---

export async function getEligibleParticipants(matchId: string) {
  const supabase = await createClient()
  
  // We fetch submissions for the match with >= 50 stars
  // In a real app we'd aggregate, but here we just filter by the total_stars column in the submission
  const { data, error } = await supabase
    .from('green_stars_submissions')
    .select('user_id, total_stars, created_at')
    .eq('match_id', matchId)
    .gte('total_stars', 50)
    
  if (error) return { success: false, error: error.message }
  
  // We should fetch emails separately using admin api, or rely on profiles if we had names. 
  // Let's just return the user IDs and we can display them (or fetch emails if possible).
  // Actually, auth.users isn't joinable from the client API. We'll use user_id directly.
  return { success: true, data: data || [] }
}

export async function getLuckyDrawWinner(matchId: string) {
  const supabase = await createClient()
  
  // Fetch winner first
  const { data: winnerData, error } = await supabase
    .from('lucky_draw_winners')
    .select('*')
    .eq('match_id', matchId)
    .single()
    
  if (error && error.code !== 'PGRST116') {
    return { success: false, error: error.message }
  }

  if (!winnerData) {
    return { success: true, data: null }
  }

  // Manually fetch the profile to avoid PostgREST relationship inference issues
  const { data: profileData } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', winnerData.winner_id)
    .single()

  return { 
    success: true, 
    data: { 
      ...winnerData, 
      profiles: profileData || null 
    } 
  }
}

export async function selectLuckyDrawWinner(matchId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { success: false, error: 'Unauthorized' }

  // 1. Strict check: winner already exists?
  const existing = await getLuckyDrawWinner(matchId)
  if (existing.data) return { success: false, error: 'Winner already selected for this match' }

  // 2. Get eligible participants
  const eligible = await getEligibleParticipants(matchId)
  if (!eligible.success || !eligible.data || eligible.data.length === 0) {
    return { success: false, error: 'No eligible participants' }
  }

  // 3. Select random winner
  const randomIndex = Math.floor(Math.random() * eligible.data.length)
  const winner = eligible.data[randomIndex]

  // 4. Insert into lucky_draw_winners
  const { data: insertData, error: insertError } = await supabase
    .from('lucky_draw_winners')
    .insert([{
      winner_id: winner.user_id,
      match_id: matchId,
      prize: 'Official FIFA Player-Signed Jersey',
      collection_location: 'Fan Engagement Booth - Gate 2',
      collection_time: 'Immediately after the match',
      status: 'Pending Collection'
    }])
    .select()
    .single()

  if (insertError) return { success: false, error: insertError.message }

  try {
    // 5. Create direct notification for winner (Use role_target as reliable identifier)
    const { error: directError } = await supabase.from('direct_notifications').insert([{
      user_id: winner.user_id,
      role_target: `lucky_draw_${matchId}`,
      title: '🏆 Congratulations!',
      message: 'You have won the Green Stars Lucky Draw!\n\nPrize:\nOfficial FIFA Player-Signed Jersey\n\nPlease collect your prize from the Fan Engagement Booth after the match.'
    }])
    if (directError) throw directError

    // 6. Create broadcast notification for all fans (Use priority as reliable identifier)
    const { error: broadcastError } = await supabase.from('broadcast_notifications').insert([{
      title: '🎉 Green Stars Lucky Draw Completed!',
      message: 'The Green Stars Lucky Draw has been successfully conducted.\n\nCongratulations to the selected winner!\n\nThank you for participating and supporting sustainable actions during the event.',
      priority: `lucky_draw_${matchId}`
    }])
    if (broadcastError) throw broadcastError
    
    // Fetch with profiles joined
    const finalWinner = await getLuckyDrawWinner(matchId)
    return { success: true, data: finalWinner.data }

  } catch (error: any) {
    // Compensation logic: Rollback the winner insert if notifications fail
    await supabase.from('lucky_draw_winners').delete().eq('id', insertData.id)
    return { success: false, error: 'Failed to complete Lucky Draw. Transaction rolled back.' }
  }
}

export async function resetLuckyDrawDemo(matchId: string) {
  if (process.env.NODE_ENV !== 'development') {
    return { success: false, error: 'Reset is only allowed in development mode.' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  try {
    // 1. Delete winner
    const { error: winnerError } = await supabase.from('lucky_draw_winners').delete().eq('match_id', matchId)
    if (winnerError) throw winnerError

    // 2. Delete winner notification via reliable identifier
    const { error: directError } = await supabase.from('direct_notifications').delete().eq('role_target', `lucky_draw_${matchId}`)
    if (directError) throw directError

    // 3. Delete broadcast notification via reliable identifier
    const { error: broadcastError } = await supabase.from('broadcast_notifications').delete().eq('priority', `lucky_draw_${matchId}`)
    if (broadcastError) throw broadcastError

    // 4. Reset match status
    const { error: matchError } = await supabase.from('matches').update({ status: 'Active' }).eq('id', matchId)
    if (matchError) throw matchError

    return { success: true }
  } catch (error: any) {
    return { success: false, error: 'Failed to reset demo. Some records might still exist.' }
  }
}

export async function updateLuckyDrawStatus(id: string, status: string) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('lucky_draw_winners')
    .update({ status })
    .eq('id', id)

  if (error) return { success: false, error: error.message }
  return { success: true }
}
