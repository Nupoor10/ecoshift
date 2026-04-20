import { createContext, useContext, useReducer, useEffect, useState, useRef } from 'react'
import { supabase } from '../lib/supabase'

const INITIAL_STATE = {
  // Auth
  user: null,
  authLoading: true,

  // API key
  apiKey: '',

  // Audit (available to all users, stored locally until sign-in)
  answers: {},
  scores: {},
  completedCats: [],
  totalKg: 0,

  // These require sign-in — synced with Supabase when authenticated
  committed: [],
  checkIns: [],
  streak: [false, false, false, false, false, false, false],
  points: 0,
  savedKg: 0,
}

function reducer(state, action) {
  switch (action.type) {

    case 'SET_AUTH':
      return { ...state, user: action.user, authLoading: false }

    case 'SET_AUTH_LOADING':
      return { ...state, authLoading: action.value }

    case 'SET_API_KEY':
      return { ...state, apiKey: action.key }

    case 'SET_ANSWER': {
      const { catId, step, value } = action
      return {
        ...state,
        answers: {
          ...state.answers,
          [catId]: { ...(state.answers[catId] || {}), [step]: value },
        },
      }
    }

    case 'COMPLETE_CATEGORY': {
      const { catId, score } = action
      const newScores = { ...state.scores, [catId]: score }
      const newCompleted = state.completedCats.includes(catId)
          ? state.completedCats
          : [...state.completedCats, catId]
      const totalKg = Object.values(newScores).reduce((a, b) => a + b, 0)
      return { ...state, scores: newScores, completedCats: newCompleted, totalKg }
    }

    case 'SET_COMMITTED': {
      const savedKg = action.committed.reduce((a, c) => a + c.saving, 0)
      return { ...state, committed: action.committed, savedKg }
    }

    case 'ADD_COMMITTED': {
      const alreadyExists = state.committed.some(
          c => c.catId === action.change.catId && c.idx === action.change.idx
      )
      if (alreadyExists) return state
      const newCommitted = [...state.committed, action.change]
      const savedKg = newCommitted.reduce((a, c) => a + c.saving, 0)
      return { ...state, committed: newCommitted, savedKg }
    }

    case 'SET_CHECKINS':
      return { ...state, checkIns: action.checkIns, streak: action.streak }

    case 'ADD_CHECKIN': {
      const newCheckIns = [...state.checkIns, action.checkIn]
      const streak = buildStreak(newCheckIns)
      return { ...state, checkIns: newCheckIns, streak }
    }

    case 'SET_POINTS':
      return { ...state, points: action.points }

    case 'ADD_POINTS':
      return { ...state, points: state.points + action.amount }

    case 'HYDRATE_REMOTE':
      return { ...state, ...action.data }

    default:
      return state
  }
}

function buildStreak(checkIns) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const ds = d.toISOString().split('T')[0]
    return checkIns.some(c => c.date === ds)
  })
}

const AppContext = createContext(null)
const LOCAL_KEY = 'ecoshift_local_v1'

export function AppProvider({ children }) {
  // Persist non-auth state locally (answers, scores — available before sign-in)
  const localSaved = (() => {
    try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}') } catch { return {} }
  })()

  const [state, dispatch] = useReducer(reducer, {
    ...INITIAL_STATE,
    answers: localSaved.answers || {},
    scores: localSaved.scores || {},
    completedCats: localSaved.completedCats || [],
    totalKg: localSaved.totalKg || 0,
    apiKey: localSaved.apiKey || '',
  })

  // Persist audit data locally whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify({
        answers: state.answers,
        scores: state.scores,
        completedCats: state.completedCats,
        totalKg: state.totalKg,
        apiKey: state.apiKey,
      }))
    } catch {}
  }, [state.answers, state.scores, state.completedCats, state.totalKg, state.apiKey])

  // Listen for auth state changes
  // Add this ref inside AppProvider, before the useEffect
  const hasLoaded = useRef(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      dispatch({ type: 'SET_AUTH', user: session?.user ?? null })
      if (session?.user && !hasLoaded.current) {
        hasLoaded.current = true
        loadRemoteData(session.user.id)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch({ type: 'SET_AUTH', user: session?.user ?? null })
      if (session?.user && !hasLoaded.current) {
        hasLoaded.current = true
        loadRemoteData(session.user.id)
      } else if (!session?.user) {
        hasLoaded.current = false
        dispatch({ type: 'SET_COMMITTED', committed: [] })
        dispatch({ type: 'SET_CHECKINS', checkIns: [], streak: INITIAL_STATE.streak })
        dispatch({ type: 'SET_POINTS', points: 0 })
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function loadRemoteData(userId) {
    // Load committed fixes
    const { data: fixes } = await supabase
        .from('committed_fixes')
        .select('*')
        .eq('user_id', userId)
        .order('committed_at', { ascending: true })

    if (fixes) {
      const committed = fixes.map(f => ({
        catId: f.cat_id,
        idx: f.fix_idx,
        title: f.title,
        icon: f.icon,
        saving: f.saving,
        effort: f.effort,
        cat: f.cat_name,
      }))
      dispatch({ type: 'SET_COMMITTED', committed })
    }

    // Load check-ins
    const { data: checkins } = await supabase
        .from('checkins')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: true })

    if (checkins) {
      const checkIns = checkins.map(c => ({ date: c.date, fixIds: c.fix_ids || [] }))
      const streak = buildStreak(checkIns)
      dispatch({ type: 'SET_CHECKINS', checkIns, streak })
    }

    // Load points
    const { data: pts } = await supabase
        .from('points')
        .select('total')
        .eq('user_id', userId)
        .single()

    if (pts) dispatch({ type: 'SET_POINTS', points: pts.total })

    // Load latest footprint from DB if local has none
    const { data: fpRows } = await supabase
        .from('footprints')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)

    const fp = fpRows?.[0]

    if (fp && !state.completedCats.length) {
      dispatch({
        type: 'HYDRATE_REMOTE',
        data: {
          scores:        fp.scores,
          totalKg:       fp.total_kg,
          completedCats: fp.completed_cats,
        },
      })
    }
  }

  return (
      <AppContext.Provider value={{ state, dispatch, loadRemoteData }}>
        {children}
      </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}