import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ensureProfile } from '../lib/db'

export default function AuthPage() {
    const navigate = useNavigate()
    const [mode, setMode] = useState('signin') // 'signin' | 'register'
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setSuccess('')
        setLoading(true)

        if (mode === 'register') {
            const { data, error: err } = await supabase.auth.signUp({
                email,
                password,
                options: { data: { full_name: name } },
            })
            if (err) {
                setError(err.message)
            } else if (data.user) {
                await ensureProfile(data.user)
                setSuccess('Account created! Check your email to confirm, then sign in.')
                setMode('signin')
            }
        } else {
            const { error: err } = await supabase.auth.signInWithPassword({ email, password })
            if (err) {
                setError(err.message)
            } else {
                navigate('/')
            }
        }
        setLoading(false)
    }

    return (
        <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
            <div className="w-full max-w-sm">

                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-forest-600 flex items-center justify-center mx-auto mb-3">
                        <span className="text-white text-xl font-display font-bold">E</span>
                    </div>
                    <h1 className="font-display text-3xl text-stone-900">EcoShift</h1>
                    <p className="text-stone-500 text-sm mt-1">Your personal carbon coach</p>
                </div>

                {/* Card */}
                <div className="card-pad">
                    {/* Mode toggle */}
                    <div className="flex gap-0 border border-stone-200 rounded-xl overflow-hidden mb-6">
                        <button
                            onClick={() => { setMode('signin'); setError(''); setSuccess('') }}
                            className={`flex-1 py-2.5 text-sm font-medium transition-all ${
                                mode === 'signin'
                                    ? 'bg-forest-600 text-white'
                                    : 'bg-white text-stone-500 hover:bg-stone-50'
                            }`}
                        >
                            Sign in
                        </button>
                        <button
                            onClick={() => { setMode('register'); setError(''); setSuccess('') }}
                            className={`flex-1 py-2.5 text-sm font-medium transition-all ${
                                mode === 'register'
                                    ? 'bg-forest-600 text-white'
                                    : 'bg-white text-stone-500 hover:bg-stone-50'
                            }`}
                        >
                            Register
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {mode === 'register' && (
                            <div>
                                <label className="label mb-1.5 block">Full name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="Jane Smith"
                                    required
                                    className="w-full text-sm px-3 py-2.5 border border-stone-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-forest-300"
                                />
                            </div>
                        )}

                        <div>
                            <label className="label mb-1.5 block">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                required
                                className="w-full text-sm px-3 py-2.5 border border-stone-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-forest-300"
                            />
                        </div>

                        <div>
                            <label className="label mb-1.5 block">Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder={mode === 'register' ? 'At least 6 characters' : ''}
                                required
                                minLength={6}
                                className="w-full text-sm px-3 py-2.5 border border-stone-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-forest-300"
                            />
                        </div>

                        {error && (
                            <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="text-xs text-forest-700 bg-forest-50 border border-forest-200 rounded-xl px-3 py-2">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary py-3 text-base"
                        >
                            {loading
                                ? 'Please wait...'
                                : mode === 'register' ? 'Create account' : 'Sign in'}
                        </button>
                    </form>
                </div>

                {/* Back to app without signing in */}
                <p className="text-center mt-4">
                    <button
                        onClick={() => navigate('/')}
                        className="text-sm text-stone-400 underline underline-offset-2 hover:text-stone-600"
                    >
                        Continue without signing in
                    </button>
                </p>
            </div>
        </div>
    )
}