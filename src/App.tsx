import React, { useEffect, useState } from 'react'
import Home from './pages/Home'
import DeckPage from './pages/Deck'
import StudyPage from './pages/Study'

type Route = { name: string; params?: Record<string, string> }

function parseHash(): Route {
    const hash = location.hash.replace(/^#/, '')
    if (!hash || hash === '/') return { name: 'home' }
    const parts = hash.split('/').filter(Boolean)
    if (parts[0] === 'deck' && parts[1]) return { name: 'deck', params: { id: parts[1] } }
    if (parts[0] === 'study' && parts[1] === 'all') return { name: 'study', params: { scope: 'all' } }
    if (parts[0] === 'study' && parts[1]) return { name: 'study', params: { scope: 'deck', id: parts[1] } }
    return { name: 'home' }
}

type Theme = 'light' | 'dark'

const THEME_KEY = 'sfc:theme'

function getInitialTheme(): Theme {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark') return stored
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function App() {
    const [route, setRoute] = useState<Route>(parseHash())
    const [theme, setTheme] = useState<Theme>(getInitialTheme)

    useEffect(() => {
        const onHash = () => setRoute(parseHash())
        window.addEventListener('hashchange', onHash)
        return () => window.removeEventListener('hashchange', onHash)
    }, [])

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        localStorage.setItem(THEME_KEY, theme)
    }, [theme])

    return (
        <div className="app">
            <header>
                <h2>Simple Flashcard</h2>
                <button
                    className="theme-toggle"
                    aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                    onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
                >
                    {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
                </button>
            </header>

            <main>
                {route.name === 'home' && <Home />}
                {route.name === 'deck' && route.params && <DeckPage id={route.params.id} />}
                {route.name === 'study' && route.params && (
                    <StudyPage scope={route.params.scope === 'all' ? 'all' : 'deck'} id={route.params.id} />
                )}
            </main>
        </div>
    )
}
