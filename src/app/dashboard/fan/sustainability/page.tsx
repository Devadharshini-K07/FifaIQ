'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Leaf, Award, ArrowRight, Zap, Target, Star, CheckCircle, Car, Bike, Train, Bus, Footprints, ArrowLeft, Ticket, Droplets, Salad } from 'lucide-react'
import { generateEcoSummary } from '@/app/actions/ai'
import { getGreenStars, submitGreenStars } from '@/app/actions/sustainability'

import { CURRENT_MATCH_ID } from '@/lib/constants'

const TRANSPORT_OPTIONS = [
  { id: 'walk', label: 'Walk', icon: <Footprints size={24} />, points: 40 },
  { id: 'bicycle', label: 'Bicycle', icon: <Bike size={24} />, points: 40 },
  { id: 'escooter', label: 'E-Scooter', icon: <Zap size={24} />, points: 30 },
  { id: 'bus', label: 'Bus', icon: <Bus size={24} />, points: 25 },
  { id: 'metro', label: 'Metro', icon: <Train size={24} />, points: 30 },
  { id: 'train', label: 'Train', icon: <Train size={24} />, points: 25 },
  { id: 'car', label: 'Car', icon: <Car size={24} />, points: 5 },
  { id: 'taxi', label: 'Taxi', icon: <Car size={24} />, points: 10 },
]

const GREEN_ACTIONS = [
  { id: 'water_refill', label: 'Used a Water Refill Station', icon: <Droplets size={24} />, points: 15 },
  { id: 'veg_meal', label: 'Purchased an Eco-Friendly Meal (Vegetarian Meal)', icon: <Salad size={24} />, points: 20 },
  { id: 'reusable_bottle', label: 'Carried a Reusable Water Bottle', icon: <Droplets size={24} />, points: 10 },
  { id: 'digital_ticket', label: 'Used a Digital Ticket instead of a Printed Ticket', icon: <Ticket size={24} />, points: 10 },
]

export default function SustainabilityPage() {
  const [step, setStep] = useState(1)
  const [transport, setTransport] = useState<string | null>(null)
  const [actions, setActions] = useState<string[]>([])
  
  const [isCalculating, setIsCalculating] = useState(false)
  const [totalStars, setTotalStars] = useState(0)
  const [aiSummary, setAiSummary] = useState('')
  const [displayedStars, setDisplayedStars] = useState(0)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const { success, data } = await getGreenStars(CURRENT_MATCH_ID)
      if (success && data) {
        setTransport(data.transport_mode)
        setActions(data.green_actions || [])
        setTotalStars(data.total_stars)
        setDisplayedStars(data.total_stars)
        setAiSummary(data.ai_summary)
        setIsSubmitted(true)
        setStep(3)
      }
      setIsLoading(false)
    }
    loadData()
  }, [])

  const handleNextStep1 = () => {
    if (transport) setStep(2)
  }

  const handleCalculate = async () => {
    setIsCalculating(true)
    setStep(3)
    
    // Calculate totals
    const transportPoints = TRANSPORT_OPTIONS.find(t => t.id === transport)?.points || 0
    const actionsPoints = actions.reduce((acc, actionId) => {
      const a = GREEN_ACTIONS.find(g => g.id === actionId)
      return acc + (a?.points || 0)
    }, 0)
    
    const total = transportPoints + actionsPoints
    setTotalStars(total)

    // Generate AI Summary
    const tLabel = TRANSPORT_OPTIONS.find(t => t.id === transport)?.label || 'Unknown'
    const aLabels = actions.map(id => GREEN_ACTIONS.find(g => g.id === id)?.label || '')
    
    const res = await generateEcoSummary(tLabel, aLabels, total)
    const summary = res.text || ''
    setAiSummary(summary)
    
    // Save to DB
    await submitGreenStars(CURRENT_MATCH_ID, tLabel, actions, total, summary)
    setIsSubmitted(true)
    
    setIsCalculating(false)
  }

  // Animate the stars counter
  useEffect(() => {
    if (step === 3 && !isCalculating) {
      let start = 0;
      const duration = 1500; // ms
      const increment = totalStars / (duration / 16); // 60fps
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= totalStars) {
          setDisplayedStars(totalStars);
          clearInterval(timer);
        } else {
          setDisplayedStars(Math.floor(start));
        }
      }, 16);
      
      return () => clearInterval(timer);
    }
  }, [step, isCalculating, totalStars]);

  return (
    <div className="max-w-2xl mx-auto pb-20 md:pb-0">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <Leaf className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-300">Green Stars</h1>
          <p className="text-gray-400 text-sm">Track your sustainability impact and earn rewards.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-md">
              <h2 className="text-2xl font-bold mb-2">Step 1: Mode of Transport</h2>
              <p className="text-gray-400 mb-6">How did you travel to the stadium today?</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {TRANSPORT_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setTransport(option.id)}
                    className={`flex flex-col items-center justify-center gap-3 p-4 rounded-2xl border transition-all ${
                      transport === option.id 
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                        : 'bg-black/20 border-white/10 hover:border-white/30 hover:bg-white/5 text-gray-300'
                    }`}
                  >
                    {option.icon}
                    <span className="font-medium text-sm">{option.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  onClick={handleNextStep1}
                  disabled={!transport}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                    transport 
                      ? 'bg-emerald-500 text-black hover:bg-emerald-400 hover:scale-105' 
                      : 'bg-white/10 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Next
                  <ArrowRight size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-md">
              <button 
                onClick={() => setStep(1)}
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors mb-6"
              >
                <ArrowLeft size={16} /> Back to Transport
              </button>

              <h2 className="text-2xl font-bold mb-2">Step 2: Green Actions</h2>
              <p className="text-gray-400 mb-6">Which of these sustainable actions did you take during your stadium visit today? (Select all that apply)</p>

              <div className="space-y-3">
                {GREEN_ACTIONS.map((action) => {
                  const isSelected = actions.includes(action.id);
                  return (
                    <button
                      key={action.id}
                      onClick={() => {
                        if (isSelected) setActions(actions.filter(a => a !== action.id))
                        else setActions([...actions, action.id])
                      }}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                        isSelected 
                          ? 'bg-emerald-500/20 border-emerald-500 text-white' 
                          : 'bg-black/20 border-white/10 hover:border-white/30 text-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isSelected ? 'bg-emerald-500/30 text-emerald-400' : 'bg-white/5'}`}>
                          {action.icon}
                        </div>
                        <span className="font-medium text-left">{action.label}</span>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-emerald-500 bg-emerald-500' : 'border-white/20'}`}>
                        {isSelected && <CheckCircle size={14} className="text-black" />}
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="mt-8">
                <button
                  onClick={handleCalculate}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-bold bg-gradient-to-r from-emerald-500 to-green-600 text-black hover:from-emerald-400 hover:to-green-500 transition-all hover:scale-[1.02] shadow-lg shadow-emerald-500/25"
                >
                  <Star className="fill-black" size={20} />
                  Calculate My Green Impact
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            {isCalculating ? (
              <div className="bg-white/5 border border-white/10 rounded-3xl p-12 backdrop-blur-md flex flex-col items-center justify-center text-center">
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Leaf className="text-emerald-400 animate-pulse" size={32} />
                  </div>
                </div>
                <h2 className="text-2xl font-bold animate-pulse">Calculating Your Impact...</h2>
                <p className="text-gray-400 mt-2">Analyzing your sustainable choices with AI.</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-emerald-900 to-green-950 border border-emerald-500/30 rounded-3xl p-8 relative overflow-hidden text-center">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-green-500/20 rounded-full blur-3xl -ml-20 -mb-20"></div>
                  
                  <div className="relative z-10 flex flex-col items-center">
                    <motion.div 
                      initial={{ scale: 0 }} 
                      animate={{ scale: 1 }} 
                      transition={{ type: 'spring', bounce: 0.5 }}
                      className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-green-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.5)] mb-6"
                    >
                      <CheckCircle className="text-black" size={40} />
                    </motion.div>

                    <h2 className="text-2xl font-bold text-white mb-2">🌱 Your Green Impact Today</h2>
                    
                    <div className="w-full max-w-md bg-black/40 rounded-2xl p-6 border border-white/10 mt-6 text-left">
                      {/* Transport Breakdown */}
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-400 text-sm">Mode of Transport</span>
                      </div>
                      <div className="flex justify-between items-center pb-4 border-b border-white/5">
                        <span className="font-medium text-white">{TRANSPORT_OPTIONS.find(t => t.id === transport)?.label}</span>
                        <span className="text-emerald-400 font-bold">+{TRANSPORT_OPTIONS.find(t => t.id === transport)?.points} ⭐</span>
                      </div>

                      {/* Actions Breakdown */}
                      {actions.length > 0 && (
                        <>
                          <div className="flex justify-between items-center mt-4 mb-2">
                            <span className="text-gray-400 text-sm">Green Actions</span>
                          </div>
                          <div className="space-y-3 pb-4 border-b border-white/5">
                            {actions.map(id => {
                              const action = GREEN_ACTIONS.find(a => a.id === id);
                              return (
                                <div key={id} className="flex justify-between items-center">
                                  <span className="font-medium text-white text-sm">{action?.label}</span>
                                  <span className="text-emerald-400 font-bold shrink-0 ml-4">+{action?.points} ⭐</span>
                                </div>
                              )
                            })}
                          </div>
                        </>
                      )}

                      <div className="flex justify-between items-center mt-4 pt-2">
                        <span className="font-bold text-lg text-white">🌟 Total Green Stars</span>
                        <span className="text-2xl text-emerald-400 font-black">{displayedStars}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Summary */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-md"
                >
                  <h3 className="font-bold text-emerald-400 mb-3 flex items-center gap-2">
                    <Target size={20} />
                    AI Sustainability Summary
                  </h3>
                  <p className="text-gray-200 leading-relaxed text-sm md:text-base">
                    {aiSummary}
                  </p>
                </motion.div>

                {/* Rewards (Only if total >= 50) */}
                {totalStars >= 50 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 }}
                    className="bg-gradient-to-r from-yellow-500/20 to-amber-600/20 border border-yellow-500/30 rounded-3xl p-6 backdrop-blur-md flex items-center gap-6"
                  >
                    <div className="w-16 h-16 shrink-0 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(234,179,8,0.4)]">
                      <Award className="text-black" size={32} />
                    </div>
                    <div>
                      <h3 className="font-bold text-yellow-400 text-lg">🏅 Congratulations!</h3>
                      <p className="text-sm text-gray-200 mt-1">You've unlocked the <strong className="text-white">Eco Fan Badge</strong> and qualified for today's Green Lucky Draw!</p>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        )}
        </AnimatePresence>
      )}
    </div>
  )
}
