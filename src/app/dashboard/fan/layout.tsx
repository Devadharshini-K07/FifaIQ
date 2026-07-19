import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import FanNavigation from '@/components/fan-portal/FanNavigation'

export default async function FanDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  // Get authenticated user
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  // Verify role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, language_preference')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'fan' && profile?.role !== 'volunteer') {
    redirect(`/dashboard/${profile?.role || 'fan'}`)
  }

  return (
    <div className="flex h-screen bg-slate-950 text-white overflow-hidden selection:bg-purple-500/30">
      <FanNavigation lang={profile.language_preference} />
      <main className="flex-1 overflow-y-auto relative">
        {/* Background gradient effects */}
        <div className="fixed inset-0 pointer-events-none opacity-20">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[100px] animate-blob"></div>
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-pink-600 rounded-full mix-blend-screen filter blur-[100px] animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-32 left-1/2 w-96 h-96 bg-blue-600 rounded-full mix-blend-screen filter blur-[100px] animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="relative z-10 w-full h-full max-w-7xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
