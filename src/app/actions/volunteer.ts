'use server'

import { createClient } from '@/utils/supabase/server'

export async function getAssignedReports() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('emergency_reports')
    .select('*')
    .eq('assigned_volunteer', user.id)
    .order('created_at', { ascending: false })

  if (error) return { success: false, error: error.message }
  return { success: true, data }
}

export async function updateReportStatusAndNotify(
  reportId: string,
  status: string,
  resolutionNotes?: string,
  fanUserId?: string
) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  const updates: any = { status }
  if (resolutionNotes) {
    updates.resolution_notes = resolutionNotes
  }

  const { error } = await supabase
    .from('emergency_reports')
    .update(updates)
    .eq('id', reportId)
    .eq('assigned_volunteer', user.id) // Security check

  if (error) return { success: false, error: error.message }

  // If resolved, notify manager and fan
  if (status === 'Resolved') {
    const notifications = []
    
    // Notify all managers
    notifications.push({
      role_target: 'manager',
      title: 'Emergency Resolved',
      message: `Report ${reportId.substring(0,8)} has been resolved. Notes: ${resolutionNotes || 'None'}`
    })

    // Notify the fan if we have their ID
    if (fanUserId) {
      notifications.push({
        user_id: fanUserId,
        role_target: 'fan',
        title: 'Emergency Resolved',
        message: `Your emergency report has been resolved by a volunteer. Hope you are safe!`
      })
    }

    if (notifications.length > 0) {
      await supabase.from('direct_notifications').insert(notifications)
    }
  }

  return { success: true }
}
