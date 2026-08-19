import React, { useEffect, useState } from 'react'
import { listDecks, createDeck, countDueCardsForDeck } from '../lib/storage'

export default function Home() {
    const [decks, setDecks] = useState(() => listDecks())
    const [newDeck, setNewDeck] = useState('')

    useEffect(() => {
        setDecks(listDecks())
    }, [])

    const totalDue = decks.reduce((sum, d) => sum + countDueCardsForDeck(d.id), 0)

    function addDeck() {
        if (!newDeck.trim()) return
        createDeck(newDeck.trim())
        setNewDeck('')
        setDecks(listDecks())
    }

    return (
        <div className="home">
            <section className="main">
                <h2>Decks</h2>
                {totalDue > 0 && (
                    <p>
                        <a className="btn" href="#/study/all">Study all due cards ({totalDue})</a>
                    </p>
                )}
                <ul>
                    {decks.map(d => {
                        const due = countDueCardsForDeck(d.id)
                        return (
                            <li key={d.id}>
                                <a href={`#/deck/${d.id}`}>{d.title}</a>
                                {due > 0 && <span> — {due} due</span>}
                            </li>
                        )
                    })}
                </ul>
                <div className="form">
                    <input
                        value={newDeck}
                        onChange={e => setNewDeck(e.target.value)}
                        placeholder="New deck title"
                        aria-label="New deck title"
                    />
                    <button onClick={addDeck}>Add deck</button>
                </div>
            </section>
        </div>
    )
}
