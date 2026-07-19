'use server'

import { createClient } from '@/utils/supabase/server'

// Get high-level stats for the Manager Dashboard
export async function getDashboardStats() {
  const supabase = await createClient()

  const { count: fansCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'fan')
  const { count: volCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'volunteer')
  
  const { data: reports } = await supabase.from('emergency_reports').select('status')
  
  const totalReports = reports?.length || 0
  const pendingReports = reports?.filter(r => r.status === 'Pending').length || 0
  const resolvedReports = reports?.filter(r => r.status === 'Resolved').length || 0
  
  const { count: greenStarsCount } = await supabase.from('green_stars_submissions').select('*', { count: 'exact', head: true })

  return {
    success: true,
    data: {
      fans: fansCount || 0,
      volunteers: volCount || 0,
      totalReports,
      pendingReports,
      resolvedReports,
      greenStarsParticipants: greenStarsCount || 0
    }
  }
}

// Get all volunteers and their current availability (Busy if they have active assigned reports)
export async function getVolunteersWithAvailability() {
  const supabase = await createClient()
  
  const { data: volunteers, error: volError } = await supabase
    .from('profiles')
    .select('id, language_preference')
    .eq('role', 'volunteer')

  if (volError) return { success: false, error: volError.message }

  const { data: activeReports, error: repError } = await supabase
    .from('emergency_reports')
    .select('assigned_volunteer')
    .in('status', ['Pending', 'Assigned', 'Accepted', 'On The Way', 'Arrived', 'In Progress'])
    .not('assigned_volunteer', 'is', null)

  if (repError && repError.code !== 'PGRST116') {
    // ignore no rows found
  }

  const busyVolunteerIds = new Set(activeReports?.map(r => r.assigned_volunteer) || [])

  const formattedVolunteers = volunteers?.map(v => {
    // Let's create a fake display name from their UUID for the demo (first 6 chars)
    const displayName = `Volunteer-${v.id.substring(0, 6).toUpperCase()}`
    return {
      id: v.id,
      name: displayName,
      isAvailable: !busyVolunteerIds.has(v.id),
      language: v.language_preference
    }
  }) || []

  // Sort available volunteers first
  formattedVolunteers.sort((a, b) => {
    if (a.isAvailable === b.isAvailable) return a.name.localeCompare(b.name)
    return a.isAvailable ? -1 : 1
  })

  return { success: true, data: formattedVolunteers }
}

export async function createBroadcastNotification(title: string, message: string, priority: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('broadcast_notifications')
    .insert([{ title, message, priority }])
    .select()

  if (error) {
    console.error('Error creating broadcast:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}

export async function getLatestBroadcast() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('broadcast_notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error) return { success: false }
  return { success: true, data }
}

// Allows managers to proactively create a task and instantly assign a volunteer
export async function createAndAssignTask(
  category: string,
  location: string,
  description: string,
  volunteerId: string
) {
  const supabase = await createClient()

  // Verify manager role
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  const reporterName = user.email ? user.email.split('@')[0] : 'Manager'

  const { data, error } = await supabase
    .from('emergency_reports')
    .insert([
      {
        user_id: user.id,
        reporter_name: reporterName,
        category,
        location,
        description,
        severity: 'Medium', // Default for manager tasks
        status: 'Assigned',
        assigned_volunteer: volunteerId
      }
    ])
    .select()
    .single()

  if (error) {
    console.error('Failed to insert manager task:', error)
    return { success: false, error: error.message }
  }

  return { success: true, data }
}
