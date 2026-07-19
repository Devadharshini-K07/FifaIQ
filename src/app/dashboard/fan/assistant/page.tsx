'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Send, Bot, User, AlertCircle, Globe, MapPin } from 'lucide-react'
import { processFanMessage, Message as AIMessage } from '@/app/actions/ai'
import { t } from '@/utils/translations'

export default function AssistantPage() {
  const [messages, setMessages] = useState<AIMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem('fan_ai_history')
      if (cached) {
        setMessages(JSON.parse(cached))
      } else {
        setMessages([
          { role: 'model', content: "Hello! I'm your FIFA 2026 AI Assistant. How can I help you today? If you have an emergency, please describe it and I will immediately notify the authorities." }
        ])
      }
    } catch (e) {}
  }, [])

  useEffect(() => {
    if (messages.length > 0) {
      sessionStorage.setItem('fan_ai_history', JSON.stringify(messages))
    }
  }, [messages])

  const [lang, setLang] = useState('Auto Detect')

  const LANGUAGES = [
    'Auto Detect',
    'English',
    'Spanish',
    'French',
    'Hindi',
    'Tamil',
    'Arabic',
    'Portuguese',
    'German',
    'Japanese'
  ]

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMsg = input.trim()
    setInput('')
    
    // Add user message to state
    const newMessages: AIMessage[] = [...messages, { role: 'user', content: userMsg }]
    setMessages(newMessages)
    setIsLoading(true)

    try {
      const res = await processFanMessage(newMessages.slice(0, -1), userMsg, lang)
      
      if (res.success && res.text) {
        setMessages([...newMessages, { role: 'model', content: res.text, navDestinationId: res.navDestinationId }])
      } else {
        setMessages([...newMessages, { role: 'model', content: "I'm sorry, I'm having trouble connecting right now." }])
      }
    } catch (error) {
      setMessages([...newMessages, { role: 'model', content: "An error occurred." }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] md:h-[calc(100vh-4rem)] max-w-4xl mx-auto bg-black/20 backdrop-blur-md rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-4 md:p-6 bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Bot size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold">{t('ai_assistant', lang)}</h2>
            <p className="text-sm text-purple-200 flex items-center gap-1">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span> Online
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 text-red-300 bg-red-500/10 px-3 py-1.5 rounded-lg border border-red-500/20 text-sm font-medium">
          <AlertCircle size={16} />
          Emergency detection active
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 custom-scrollbar">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-white/10' : 'bg-gradient-to-br from-purple-500 to-pink-500'
                }`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                
                <div className={`p-4 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-tr-sm' 
                    : 'bg-white/10 backdrop-blur-md border border-white/5 text-gray-100 rounded-tl-sm'
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                  
                  {msg.navDestinationId && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <Link 
                        href={`/dashboard/fan/navigation?destId=${msg.navDestinationId}`}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white px-4 py-2 rounded-xl transition-all font-medium text-sm shadow-lg shadow-blue-500/25"
                      >
                        <MapPin size={16} />
                        Open Navigation
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/5 rounded-tl-sm flex items-center gap-2">
                  <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                  <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-black/40 border-t border-white/10 backdrop-blur-xl">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 relative items-center w-full">
          <div className="relative flex-shrink-0 w-full sm:w-auto">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
              <Globe size={18} />
            </div>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="w-full sm:w-48 bg-white/5 border border-white/10 rounded-full pl-11 pr-10 py-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none text-sm cursor-pointer hover:bg-white/10"
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.25rem' }}
            >
              {LANGUAGES.map(l => (
                <option key={l} value={l} className="bg-gray-900 text-white">{l === 'Auto Detect' ? 'Auto Detect (Default)' : l}</option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="w-full bg-white/5 border border-white/10 rounded-full pl-6 pr-14 py-4 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all placeholder:text-gray-500"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 transition-all shadow-lg"
            >
              <Send size={18} className="ml-1" />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
