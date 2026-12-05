
import { useState } from 'react'
import './AIAssistant.css'

function AIAssistant() {
  const [message, setMessage] = useState('')

  return (
    <div className="ai-page">
      <header className="ai-header">
        <div>
          <span className="ai-label">AURA WORKSPACE</span>
          <h1>AI Assistant</h1>
          <p>Your space to think, create, and get things done.</p>
        </div>

        <div className="ai-status">
          <span className="ai-status-dot" />
          Ready to help
        </div>
      </header>

      <main className="ai-chat">
        <div className="ai-welcome">
          <div className="ai-symbol">✦</div>
          <h2>How can I help you today?</h2>
          <p>Ask a question, explore an idea, or get help with your work.</p>
        </div>

        <div className="ai-suggestions">
          <button type="button" onClick={() => setMessage('Help me make a study plan')}>
            <span>📚</span>
            <strong>Make a study plan</strong>
            <small>Organize my study time</small>
          </button>

          <button type="button" onClick={() => setMessage('Explain a difficult topic simply')}>
            <span>💡</span>
            <strong>Explain a topic</strong>
            <small>Make learning easier</small>
          </button>

          <button type="button" onClick={() => setMessage('Help me write something')}>
            <span>✍️</span>
            <strong>Help me write</strong>
            <small>Start a draft or improve text</small>
          </button>
        </div>

        <form
          className="ai-message-form"
          onSubmit={(event) => {
            event.preventDefault()
            if (!message.trim()) return
            alert('Your message box is working! AI connection will be added later.')
            setMessage('')
          }}
        >
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Message AURA AI..."
            rows={2}
          />
          <button type="submit" disabled={!message.trim()}>
            Send <span>↑</span>
          </button>
        </form>

        <p className="ai-disclaimer">
          AURA AI connection will be added in a later step.
        </p>
      </main>
    </div>
  )
}

export default AIAssistant
