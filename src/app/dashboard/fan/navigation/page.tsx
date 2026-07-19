'use client'

import { useState, useEffect, Suspense } from 'react'
import { Search, MapPin, Compass, Navigation2, ArrowRight, X, ChevronRight, CornerUpRight, CornerUpLeft } from 'lucide-react'

import { useSearchParams } from 'next/navigation'
import { searchDestinations, calculateRoute, Destination, RouteResult } from '@/utils/navigation'

function NavigationContent() {
  const [search, setSearch] = useState('')
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null)
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null)
  const [isRouting, setIsRouting] = useState(false)
  const [showDirections, setShowDirections] = useState(false)
  
  const searchParams = useSearchParams()

  const filtered = searchDestinations(search)

  const handleRoute = (dest: Destination) => {
    setSelectedDest(dest)
    setIsRouting(true)
    setShowDirections(false)
    
    // Simulate API call for routing
    setTimeout(() => {
      const result = calculateRoute(dest.id)
      setRouteResult(result)
      setIsRouting(false)
      setShowDirections(true)
    }, 1000)
  }

  // Handle URL deep linking (e.g. from AI assistant or Volunteer Portal)
  useEffect(() => {
    const destId = searchParams.get('destId')
    const query = searchParams.get('q')

    if (destId) {
      const id = parseInt(destId, 10)
      const dest = searchDestinations('').find(d => d.id === id)
      if (dest) {
        handleRoute(dest)
      }
    } else if (query) {
      setSearch(query)
      const results = searchDestinations(query)
      if (results.length > 0) {
        handleRoute(results[0])
      }
    }
  }, [searchParams])

  const clearRoute = () => {
    setSelectedDest(null)
    setRouteResult(null)
    setShowDirections(false)
    setIsRouting(false)
  }

  return (
    <div className="space-y-6 pb-20 md:pb-0 relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Compass className="text-pink-400" size={32} />
            Stadium Navigation
          </h1>
          <p className="text-gray-400 mt-1">Find your way around the stadium easily.</p>
        </div>
      </div>

      {/* Interactive Map */}
      <div className="w-full h-72 md:h-[400px] bg-black/40 border border-white/10 rounded-3xl overflow-hidden relative group">
        {/* Map Background */}
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518091043644-c1d4457512c6?q=80&w=1200&auto=format&fit=crop')] bg-cover bg-center opacity-30 mix-blend-luminosity"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
        
        {/* User Current Location (Mocked at 50,50) */}
        <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white transform -translate-x-1/2 -translate-y-1/2 z-20 shadow-[0_0_15px_rgba(59,130,246,0.8)]">
          <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-75"></div>
        </div>

        {/* Selected Destination Pin */}
        {selectedDest && (
          <div 
            className="absolute w-6 h-6 text-pink-500 transform -translate-x-1/2 -translate-y-full z-20 transition-all duration-1000 ease-in-out"
            style={{ left: `${selectedDest.x}%`, top: `${selectedDest.y}%` }}
          >
            <MapPin size={24} className="drop-shadow-lg animate-bounce" fill="currentColor" />
          </div>
        )}

        {/* Simulated Route Line (SVG) */}
        {showDirections && selectedDest && (
          <svg className="absolute inset-0 w-full h-full z-10 pointer-events-none">
            <path 
              d={`M 50% 50% Q ${selectedDest.x}% 50% ${selectedDest.x}% ${selectedDest.y}%`} 
              fill="none" 
              stroke="url(#routeGradient)" 
              strokeWidth="4" 
              strokeDasharray="8 8"
              className="animate-[dash_1s_linear_infinite]"
            />
            <defs>
              <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
          </svg>
        )}

        <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between z-30">
          <div>
            <h3 className="font-bold text-xl">{selectedDest ? selectedDest.name : 'Estadio Azteca'}</h3>
            <p className="text-gray-300">{selectedDest && routeResult ? `${routeResult.distanceMeters}m • ${routeResult.timeMinutes} min walk` : 'Level 1 - Concourse'}</p>
          </div>
          <button className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg">
            <Navigation2 size={20} className="ml-1" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Search and List */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 h-[400px] flex flex-col">
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search destinations..." 
              className="w-full bg-black/40 border border-white/10 rounded-2xl pl-12 pr-4 py-4 focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
            {filtered.map((dest) => (
              <div 
                key={dest.id} 
                onClick={() => handleRoute(dest)}
                className={`flex items-center justify-between p-4 border rounded-xl transition-all cursor-pointer group ${
                  selectedDest?.id === dest.id 
                    ? 'bg-purple-500/20 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.2)]' 
                    : 'bg-white/5 border-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    selectedDest?.id === dest.id ? 'bg-purple-500 text-white' : 'bg-purple-500/20 text-purple-400'
                  }`}>
                    <MapPin size={18} />
                  </div>
                  <div>
                    <h4 className="font-semibold">{dest.name}</h4>
                    <p className="text-xs text-gray-400">{dest.type}</p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-2">
                  <ChevronRight size={20} className="text-gray-500 group-hover:text-white transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Turn-by-Turn Directions */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 h-[400px] flex flex-col relative overflow-hidden">
          {!selectedDest ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50">
              <Navigation2 size={48} className="mb-4 text-purple-400" />
              <h3 className="text-xl font-bold">Select a Destination</h3>
              <p className="text-gray-400">Choose a location from the list to get directions.</p>
            </div>
          ) : isRouting ? (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4"></div>
              <h3 className="text-xl font-bold animate-pulse">Calculating Route...</h3>
            </div>
          ) : showDirections && routeResult ? (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                <div>
                  <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">Route to {selectedDest.name}</h3>
                  <p className="text-sm text-gray-400">{routeResult.distanceMeters}m • {routeResult.timeMinutes} min walk</p>
                </div>
                <button onClick={clearRoute} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-6 custom-scrollbar pr-2 relative">
                <div className="absolute left-6 top-6 bottom-6 w-px bg-white/10"></div>
                
                {routeResult.directions.map((step, idx) => (
                  <div key={idx} className="relative flex gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 z-10 border ${
                      idx === 0 ? 'bg-blue-500/20 border-blue-500 text-blue-400' :
                      idx === routeResult.directions.length - 1 ? 'bg-pink-500/20 border-pink-500 text-pink-400' :
                      'bg-white/10 border-white/20'
                    }`}>
                      {idx === 0 ? <Navigation2 size={20} /> :
                       idx === routeResult.directions.length - 1 ? <MapPin size={20} /> :
                       step.toLowerCase().includes('left') ? <CornerUpLeft size={20} /> :
                       step.toLowerCase().includes('right') ? <CornerUpRight size={20} /> :
                       <ArrowRight size={20} />}
                    </div>
                    <div className="pt-3">
                      <h4 className="font-bold">
                        {idx === 0 ? 'Start' : idx === routeResult.directions.length - 1 ? 'Arrive' : `Step ${idx}`}
                      </h4>
                      <p className="text-sm text-gray-400">{step}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <style jsx global>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -16;
          }
        }
      `}</style>
    </div>
  )
}

export default function NavigationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white">Loading Navigation...</div>}>
      <NavigationContent />
    </Suspense>
  )
}
