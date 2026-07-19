import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import VolunteerDashboardClient from './VolunteerDashboardClient'
import { getAssignedReports } from '@/app/actions/volunteer'

export default async function VolunteerDashboardPage() {
  const supabase = await createClient()

  // Get authenticated user
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Get user profile to display role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'volunteer') {
    redirect(`/dashboard/${profile?.role || 'fan'}`)
  }

  // Fetch initial assigned reports
  const { data: initialReports } = await getAssignedReports()

  return (
    <VolunteerDashboardClient initialReports={initialReports || []} />
  )
}
