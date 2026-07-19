export const dynamic = 'force-dynamic'
export const revalidate = 0

import { Bell, ShieldAlert, CloudRain, MapPin, Calendar, Info, Trophy } from 'lucide-react'
import { getAllFanNotifications } from '@/app/actions/notifications'
import Link from 'next/link'

export default async function NotificationsPage() {
  const { data: notifications } = await getAllFanNotifications()

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Bell className="text-blue-400" size={32} />
          Notifications
        </h1>
        <p className="text-gray-400 mt-1">Stay updated with the latest match day alerts.</p>
      </div>

      <div className="space-y-4">
        {!notifications || notifications.length === 0 ? (
          <div className="text-center p-8 bg-white/5 rounded-2xl border border-white/10">
            <Bell size={32} className="mx-auto text-gray-500 mb-3" />
            <p className="text-gray-400">No new notifications</p>
          </div>
        ) : (
          notifications.map((notif: any) => {
            let Icon = Info
            let color = 'text-blue-400'
            let bgColor = 'bg-blue-400/20'
            let unread = notif.type === 'direct' ? !notif.is_read : false

            if (notif.title.toLowerCase().includes('rain')) {
              Icon = CloudRain
              color = 'text-blue-400'
              bgColor = 'bg-blue-400/20'
            } else if (notif.title.toLowerCase().includes('gate')) {
              Icon = MapPin
              color = 'text-orange-400'
              bgColor = 'bg-orange-400/20'
            } else if (notif.priority === 'High' || notif.title.toLowerCase().includes('security')) {
              Icon = ShieldAlert
              color = 'text-red-400'
              bgColor = 'bg-red-400/20'
            } else if (notif.title.toLowerCase().includes('winner') || notif.title.toLowerCase().includes('congratulations')) {
              Icon = Trophy
              color = 'text-emerald-400'
              bgColor = 'bg-emerald-400/20'
              unread = true
            }

            const content = (
              <div className={`relative p-6 rounded-3xl border transition-all ${unread ? 'bg-white/10 border-white/20 shadow-lg' : 'bg-black/40 border-white/5 opacity-80 hover:opacity-100'}`}>
                {unread && (
                  <span className="absolute top-6 right-6 w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></span>
                )}
                <div className="flex gap-4">
                  <div className={`w-12 h-12 ${bgColor} rounded-full flex items-center justify-center shrink-0`}>
                    <Icon className={color} size={24} />
                  </div>
                  <div>
                    <h3 className={`text-lg font-bold ${unread ? 'text-white' : 'text-gray-300'}`}>{notif.title}</h3>
                    <p className="text-gray-400 mt-1 leading-relaxed">{notif.message}</p>
                    <p className="text-xs text-gray-500 mt-3 font-medium">
                      {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </div>
            )

            // If it's a winner notification, link it to the winners page
            if (notif.title.toLowerCase().includes('congratulations')) {
              return (
                <Link href="/dashboard/fan/winners" key={notif.id} className="block hover:scale-[1.01] transition-transform">
                  {content}
                </Link>
              )
            }

            return <div key={notif.id}>{content}</div>
          })
        )}
      </div>
    </div>
  )
}
