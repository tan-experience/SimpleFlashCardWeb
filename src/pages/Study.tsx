import React, { useEffect, useState } from 'react'
import { listDueCardsForDeck, listDueCardsAll, updateCard, addReviewLog, listDecks } from '../lib/storage'
import { applySimpleScheduler } from '../lib/scheduler'

export default function StudyPage({ id, scope = 'deck' }: { id?: string; scope?: 'deck' | 'all' }) {
    const [queue, setQueue] = useState<any[]>([])
    const [index, setIndex] = useState(0)
    const [revealed, setRevealed] = useState(false)
    const deckTitles = React.useMemo(() => {
        const map: Record<string, string> = {}
        listDecks().forEach(d => { map[d.id] = d.title })
        return map
    }, [])

    useEffect(() => {
        setQueue(scope === 'all' ? listDueCardsAll() : (id ? listDueCardsForDeck(id) : []))
        setIndex(0)
        setRevealed(false)
    }, [id, scope])

    const card = queue[index]

    function reveal() {
        setRevealed(true)
    }

    function next() {
        const updated = { ...card }
        const sched = applySimpleScheduler(card)
        updated.nextReviewAt = sched.nextReviewAt
        updateCard(updated)
        addReviewLog(card.id, 1) // rating is always 1 for log

        const nextIndex = index + 1
        if (nextIndex >= queue.length) {
            setQueue([])
        } else {
            setIndex(nextIndex)
            setRevealed(false)
        }
    }

    useEffect(() => {
        if (!card) return
        function onKeyDown(e: KeyboardEvent) {
            if (e.code === 'Space' || e.key === 'Enter') {
                e.preventDefault()
                if (!revealed) reveal()
                else next()
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    })

    if (!card) return <div>No due cards right now.</div>

    return (
        <div>
            <h2>Study session</h2>
            <p>
                Card {index + 1} of {queue.length}
                {scope === 'all' && deckTitles[card.deckId] ? ` — ${deckTitles[card.deckId]}` : ''}
            </p>
            <div className="card">
                <div className="front">{card.front}</div>
                {revealed ? (
                    <>
                        <div className="back">{card.back}</div>
                        <button className="btn" onClick={next} autoFocus>Next (Space)</button>
                    </>
                ) : (
                    <button className="btn" onClick={reveal} autoFocus>Reveal (Space)</button>
                )}
            </div>
        </div>
    )
}
