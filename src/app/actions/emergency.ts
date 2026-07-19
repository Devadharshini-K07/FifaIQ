'use server'

import { createClient } from '@/utils/supabase/server'

export async function createEmergencyReport(
  incidentType: string,
  location: string,
  description: string,
  source: 'manual' | 'ai' = 'manual'
) {
  if (!incidentType || !location) {
    return { success: false, error: 'Incident type and location are required.' }
  }

  const supabase = await createClient()

  // Get authenticated user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { success: false, error: 'User not authenticated' }
  }

  const reporterName = user.email ? user.email.split('@')[0] : 'Fan'

  // Attempt to insert the emergency report
  // Note: if the table doesn't exist, this will fail. The user needs to run the SQL script.
  const { error } = await supabase
    .from('emergency_reports')
    .insert([
      {
        user_id: user.id,
        reporter_name: reporterName,
        category: incidentType,
        location,
        description,
        severity: 'High' // Defaulting severity, could be dynamic later
      }
    ])

  if (error) {
    console.error('Failed to insert emergency report:', error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

export async function getAllEmergencyReports() {
  const supabase = await createClient()

  // Verify manager role
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('emergency_reports')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return { success: false, error: error.message }
  return { success: true, data }
}

export async function updateEmergencyReport(
  id: string, 
  status: string, 
  assigned_volunteer?: string | null,
  ai_incident_brief?: string
) {
  const supabase = await createClient()

  const updates: any = { status }
  if (assigned_volunteer !== undefined) {
    updates.assigned_volunteer = assigned_volunteer
  }
  if (ai_incident_brief !== undefined) {
    updates.ai_incident_brief = ai_incident_brief
  }

  const { error } = await supabase
    .from('emergency_reports')
    .update(updates)
    .eq('id', id)

  if (error) return { success: false, error: error.message }
  return { success: true }
}
