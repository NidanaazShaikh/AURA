
import { useState } from 'react'
import './Calendar.css'

type CalendarEvent = {
  id: number
  title: string
  date: string
}

function Calendar() {
  const today = new Date()

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  )
  const [selectedDate, setSelectedDate] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  )
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [eventTitle, setEventTitle] = useState('')

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const monthName = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const dateKey = (day: number) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`

  const selectedEvents = events.filter((event) => event.date === selectedDate)

  const changeMonth = (amount: number) => {
    setCurrentMonth(new Date(year, month + amount, 1))
  }

  const addEvent = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!eventTitle.trim()) return

    setEvents((previousEvents) => [
      ...previousEvents,
      {
        id: Date.now(),
        title: eventTitle.trim(),
        date: selectedDate,
      },
    ])

    setEventTitle('')
  }

  const removeEvent = (id: number) => {
    setEvents((previousEvents) =>
      previousEvents.filter((event) => event.id !== id)
    )
  }

  return (
    <div className="calendar-page">
      <header className="calendar-header">
        <div>
          <span className="calendar-eyebrow">AURA WORKSPACE</span>
          <h1>Calendar</h1>
          <p>Keep your plans, assignments, and important dates together.</p>
        </div>

        <button
          type="button"
          className="calendar-today-button"
          onClick={() => {
            setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1))
            setSelectedDate(
              `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
            )
          }}
        >
          Today
        </button>
      </header>

      <main className="calendar-layout">
        <section className="calendar-card">
          <div className="calendar-month-header">
            <h2>{monthName}</h2>

            <div className="calendar-navigation">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => changeMonth(-1)}
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => changeMonth(1)}
              >
                ›
              </button>
            </div>
          </div>

          <div className="calendar-grid">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div className="calendar-weekday" key={day}>
                {day}
              </div>
            ))}

            {Array.from({ length: firstDay }, (_, index) => (
              <div className="calendar-empty-day" key={`empty-${index}`} />
            ))}

            {Array.from({ length: daysInMonth }, (_, index) => {
              const day = index + 1
              const date = dateKey(day)
              const isToday = date ===
                `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
              const isSelected = selectedDate === date
              const hasEvents = events.some((event) => event.date === date)

              return (
                <button
                  type="button"
                  key={date}
                  className={[
                    'calendar-day',
                    isToday ? 'is-today' : '',
                    isSelected ? 'is-selected' : '',
                  ].filter(Boolean).join(' ')}
                  onClick={() => setSelectedDate(date)}
                >
                  <span>{day}</span>
                  {hasEvents && <span className="calendar-event-dot" />}
                </button>
              )
            })}
          </div>
        </section>

        <aside className="calendar-events-card">
          <span className="calendar-selected-label">SELECTED DATE</span>
          <h2>
            {new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </h2>

          <form className="calendar-event-form" onSubmit={addEvent}>
            <label htmlFor="calendar-event-title">Add an event</label>
            <input
              id="calendar-event-title"
              type="text"
              value={eventTitle}
              onChange={(event) => setEventTitle(event.target.value)}
              placeholder="e.g. Submit assignment"
              maxLength={120}
            />
            <button type="submit" disabled={!eventTitle.trim()}>
              + Add event
            </button>
          </form>

          <div className="calendar-event-list">
            <h3>Events for this date</h3>

            {selectedEvents.length === 0 ? (
              <p className="calendar-no-events">Nothing planned for this day.</p>
            ) : (
              selectedEvents.map((event) => (
                <div className="calendar-event-item" key={event.id}>
                  <span className="calendar-event-indicator" />
                  <span className="calendar-event-title">{event.title}</span>
                  <button
                    type="button"
                    onClick={() => removeEvent(event.id)}
                    aria-label={`Delete ${event.title}`}
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      </main>
    </div>
  )
}

export default Calendar
