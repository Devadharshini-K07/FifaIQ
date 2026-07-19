import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ManagerDashboardClient from './ManagerDashboardClient'
import { getDashboardStats, getVolunteersWithAvailability } from '@/app/actions/manager'
import { getAllEmergencyReports } from '@/app/actions/emergency'
import { getGreenStarsAnalytics } from '@/app/actions/sustainability'

export default async function ManagerDashboardPage() {
  const supabase = await createClient()

  // Get authenticated user
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Get user profile to verify role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'manager') {
    redirect(`/dashboard/${profile?.role || 'fan'}`)
  }

  // Fetch initial data
  const [statsRes, reportsRes, volRes, greenRes] = await Promise.all([
    getDashboardStats(),
    getAllEmergencyReports(),
    getVolunteersWithAvailability(),
    getGreenStarsAnalytics()
  ])

  return (
    <ManagerDashboardClient 
      stats={statsRes.data}
      initialReports={reportsRes.data || []}
      volunteers={volRes.data || []}
      greenStats={greenRes.data}
    />
  )
}
