import { useEffect, useState } from 'react'

import * as api from '../api'

// same as the one in api.js, change both if the backend moves
const API_URL = 'http://localhost:8000'

// turns "2026-09-01" into "Tue, Sep 1, 2026"
function formatDate(isoDate) {
  const date = new Date(isoDate)
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

// how many days away the event is, used to hilight the close ones
function daysUntil(isoDate) {
  const date = new Date(isoDate)
  const today = new Date()
  return Math.round((date - today) / (1000 * 60 * 60 * 24))
}

function Calendar() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // the add / edit form
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [notes, setNotes] = useState('')
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    loadEvents()
  }, [])

  async function loadEvents() {
    setLoading(true)
    console.log('loading events from', API_URL)
    try {
      const data = await api.getEvents()
      setEvents(data)
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }

  function clearForm() {
    setTitle('')
    setDate('')
    setNotes('')
    setEditingId(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const newEvent = { title: title, date: date, notes: notes }

    try {
      if (editingId) {
        await api.updateEvent(editingId, newEvent)
      } else {
        await api.createEvent(newEvent)
      }
      clearForm()
      // reload the whole list so the ordering is right
      await loadEvents()
    } catch (err) {
      setError(err.message)
    }
  }

  function startEdit(event) {
    setEditingId(event.id)
    setTitle(event.title)
    setDate(event.date)
    setNotes(event.notes)
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this event?')) {
      return
    }

    try {
      await api.deleteEvent(id)
      if (editingId === id) {
        clearForm()
      }
      await loadEvents()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="page">
      <h1>Calendar</h1>

      <div className="card">
        <form onSubmit={handleSubmit} className="inline-form">
          <label>
            Title
            <input value={title} onChange={(event) => setTitle(event.target.value)} required />
          </label>

          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </label>

          <label>
            Notes
            <input value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>

          <button type="submit">{editingId ? 'Save changes' : 'Add event'}</button>

          {editingId ? (
            <button type="button" className="secondary" onClick={clearForm}>
              Cancel
            </button>
          ) : null}
        </form>
      </div>

      {error ? <p className="error">{error}</p> : null}

      {loading ? <p className="loading">Loading events...</p> : null}

      {!loading && events.length === 0 ? (
        <div className="empty">No events yet - add your first one above.</div>
      ) : null}

      <ul className="event-list">
        {events.map((event) => (
          <li key={event.id}>
            <div>
              <div className="event-title">{event.title}</div>
              <div className={daysUntil(event.date) <= 7 ? 'event-date soon' : 'event-date'}>
                {formatDate(event.date)}
              </div>
              {event.notes ? <div className="event-notes">{event.notes}</div> : null}
            </div>

            <div className="event-buttons">
              <button className="secondary small" onClick={() => startEdit(event)}>
                Edit
              </button>
              <button className="danger small" onClick={() => handleDelete(event.id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Calendar
