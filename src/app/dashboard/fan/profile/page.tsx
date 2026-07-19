import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { logout } from '@/app/actions/auth'
import { User as UserIcon, Globe, Trophy, BellRing, CalendarDays } from 'lucide-react'
import { t } from '@/utils/translations'

export default async function ProfilePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const lang = profile?.language_preference || 'en'
  const userName = user.email?.split('@')[0] || 'Fan'

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-20 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <UserIcon className="text-purple-400" size={32} />
          {t('profile', lang)}
        </h1>
      </div>

      <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-purple-600/20 to-transparent rounded-full blur-3xl -mr-20 -mt-20"></div>
        
        <div className="flex flex-col md:flex-row gap-8 relative z-10">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-3xl font-black text-white shadow-lg shadow-purple-500/20 shrink-0 capitalize">
            {userName.charAt(0)}
          </div>
          <div className="flex-1 space-y-6">
            <div>
              <h2 className="text-2xl font-bold capitalize">{userName}</h2>
              <p className="text-gray-400">{user.email}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex items-center gap-3">
                <Globe className="text-blue-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Language</p>
                  <p className="font-medium uppercase">{lang}</p>
                </div>
              </div>
              <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex items-center gap-3">
                <Trophy className="text-yellow-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Favorite Team</p>
                  <p className="font-medium">Argentina (Demo)</p>
                </div>
              </div>
              <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex items-center gap-3">
                <BellRing className="text-pink-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Notifications</p>
                  <p className="font-medium">Enabled (Demo)</p>
                </div>
              </div>
              <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex items-center gap-3">
                <CalendarDays className="text-emerald-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Match History</p>
                  <p className="font-medium">2 Matches Attended</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <form action={logout}>
                <button className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-colors font-medium text-red-300 hover:text-red-200 flex items-center gap-2">
                  {t('logout', lang)}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
