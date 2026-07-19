'use client'

import { signup } from '@/app/actions/auth'
import Link from 'next/link'
import { useActionState } from 'react'

export default function SignupPage() {
  const [state, formAction, isPending] = useActionState(signup, null)

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="w-full max-w-md p-8 bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">Join FifaIQ</h1>
          <p className="text-purple-200">Create your account to get started</p>
        </div>
        
        <form className="space-y-6" action={formAction}>
          {state?.error && (
            <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-200 text-sm">
              {state.error}
            </div>
          )}
          {state?.success && (
            <div className="p-4 bg-green-500/20 border border-green-500/50 rounded-xl text-green-200 text-sm">
              {state.success}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-purple-100 mb-2" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              suppressHydrationWarning
              className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              placeholder="you@example.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-purple-100 mb-2" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              suppressHydrationWarning
              className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              placeholder="••••••••"
            />
          </div>


          
          <button
            type="submit"
            disabled={isPending}
            suppressHydrationWarning
            className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg transform transition-all hover:scale-[1.02] active:scale-95"
          >
            {isPending ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-purple-200">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-white hover:text-pink-400 transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
