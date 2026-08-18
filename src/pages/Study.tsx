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

    if (!queue.length) return <div>No due cards right now.</div>

    const card = queue[index]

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
                        <button className="btn" onClick={next}>Next</button>
                    </>
                ) : (
                    <button className="btn" onClick={() => setRevealed(true)}>Reveal</button>
                )}
            </div>
        </div>
    )
}
