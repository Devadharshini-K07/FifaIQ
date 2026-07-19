'use client'

import { useState } from 'react'
import { Coffee, Pizza, ShoppingBag, Banknote, BatteryCharging, Flame } from 'lucide-react'

const amenities = [
  { id: 1, name: 'Taco Fiesta', category: 'Food', location: 'Section 102', status: 'Open', icon: Pizza, color: 'text-orange-400' },
  { id: 2, name: 'Goal Post Cafe', category: 'Cafe', location: 'Gate A', status: 'Open', icon: Coffee, color: 'text-amber-700' },
  { id: 3, name: 'Official Merchandise', category: 'Shop', location: 'Main Concourse', status: 'Crowded', icon: ShoppingBag, color: 'text-pink-400' },
  { id: 4, name: 'ATM - Bank 1', category: 'Finance', location: 'Gate B', status: 'Available', icon: Banknote, color: 'text-green-400' },
  { id: 5, name: 'Charging Station', category: 'Utility', location: 'Section 205', status: 'Available', icon: BatteryCharging, color: 'text-blue-400' },
  { id: 6, name: 'Halal Grill', category: 'Food', location: 'Gate C', status: 'Open', icon: Flame, color: 'text-orange-500' },
]

const categories = ['All', 'Food', 'Cafe', 'Shop', 'Utility', 'Finance']

export default function AmenitiesPage() {
  const [filter, setFilter] = useState('All')

  const filtered = filter === 'All' ? amenities : amenities.filter(a => a.category === filter)

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Coffee className="text-amber-500" size={32} />
          Amenities
        </h1>
        <p className="text-gray-400 mt-1">Discover food, shops, and services around the stadium.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-5 py-2 rounded-full whitespace-nowrap transition-colors ${
              filter === cat 
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium' 
                : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(amenity => (
          <div key={amenity.id} className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-black/40 rounded-xl flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform">
                <amenity.icon size={24} className={amenity.color} />
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                amenity.status === 'Open' || amenity.status === 'Available' 
                  ? 'bg-green-500/20 text-green-300' 
                  : 'bg-orange-500/20 text-orange-300'
              }`}>
                {amenity.status}
              </span>
            </div>
            <h3 className="text-lg font-bold mb-1">{amenity.name}</h3>
            <p className="text-sm text-gray-400">{amenity.location}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
