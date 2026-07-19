'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { t } from '@/utils/translations'
import { 
  Home, 
  MessageSquare, 
  Map, 
  Leaf, 
  AlertTriangle, 
  Bell, 
  Coffee, 
  User 
} from 'lucide-react'
import { motion } from 'framer-motion'

interface FanNavigationProps {
  lang: string;
}

export default function FanNavigation({ lang }: FanNavigationProps) {
  const pathname = usePathname()

  const navItems = [
    { href: '/dashboard/fan', icon: Home, label: t('dashboard', lang) },
    { href: '/dashboard/fan/assistant', icon: MessageSquare, label: t('ai_assistant', lang) },
    { href: '/dashboard/fan/navigation', icon: Map, label: t('navigation', lang) },
    { href: '/dashboard/fan/sustainability', icon: Leaf, label: t('green_stars', lang) },
    { href: '/dashboard/fan/emergency', icon: AlertTriangle, label: t('emergency', lang) },
    { href: '/dashboard/fan/notifications', icon: Bell, label: t('notifications', lang) },
    { href: '/dashboard/fan/amenities', icon: Coffee, label: t('amenities', lang) },
    { href: '/dashboard/fan/profile', icon: User, label: t('profile', lang) },
  ]

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 bg-black/40 border-r border-white/10 backdrop-blur-xl h-full p-4 relative z-20">
        <div className="mb-8 px-4 py-2">
          <h2 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500 tracking-tighter">
            FIFA<span className="text-white">IQ</span>
          </h2>
        </div>
        
        <nav className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group ${
                  isActive ? 'text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabDesktop"
                    className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <item.icon size={20} className={`relative z-10 ${isActive ? 'text-pink-400' : 'group-hover:text-purple-400 transition-colors'}`} />
                <span className="font-medium relative z-10">{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-black/80 backdrop-blur-xl border-t border-white/10 z-50 flex items-center justify-around px-2">
        {navItems.slice(0, 5).map((item) => { // Show max 5 items on mobile bottom nav
          const isActive = pathname === item.href
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={`flex flex-col items-center justify-center w-16 h-full relative ${
                isActive ? 'text-white' : 'text-gray-400'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabMobile"
                  className="absolute -top-[1px] w-8 h-[2px] bg-gradient-to-r from-purple-400 to-pink-500"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <item.icon size={20} className={isActive ? 'text-pink-400' : ''} />
              <span className="text-[10px] font-medium mt-1 truncate w-full text-center">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </>
  )
}
