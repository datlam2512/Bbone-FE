import { useEffect, useRef, useState } from 'react'
import { useResource } from '@/shared/hooks/use-resource'
import { assistantApi } from '../api/assistant.api'

export const BOT_NAME = 'Bé Bone'
// Mirrors HealthAssistantService.MaxUserLength on the server.
export const MAX_MESSAGE_LENGTH = 500
// The server only reads the last 12 turns; sending more only costs bandwidth.
const HISTORY_LIMIT = 12
const CONSENT_KEY = 'bbone.assistant.consent'

const greeting = {
  id: 'greeting',
  role: 'assistant',
  local: true,
  content: `Chào bạn, mình là ${BOT_NAME}! Bạn đang khó chịu ở đâu? Hãy kể cho mình vị trí đau, đau từ bao giờ và ảnh hưởng thế nào đến sinh hoạt, mình sẽ gợi ý hướng chăm sóc phù hợp nhé.`,
}

let sequence = 0
const nextId = () => `m${++sequence}`
const loadStatus = (signal) => assistantApi.status(signal)

// Consent lasts for the tab only, like the conversation itself.
function readConsent() {
  try {
    return sessionStorage.getItem(CONSENT_KEY) === '1'
  } catch {
    return false
  }
}

function describeError(error) {
  if (error?.status === 429)
    return 'Bạn gửi hơi nhanh rồi. Đợi mình khoảng một phút rồi thử lại nhé.'
  if (error?.status === 503) return 'Mình đang tạm nghỉ một chút. Bạn thử lại sau ít phút nhé.'
  return error?.message || 'Mình chưa trả lời được. Bạn thử gửi lại nhé.'
}

/** Conversation lives in memory only: closing the tab forgets it, nothing is saved to the account. */
export function useHealthAssistant() {
  const status = useResource(loadStatus)
  const [consent, setConsent] = useState(readConsent)
  const [messages, setMessages] = useState([greeting])
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(null)
  const controller = useRef(null)

  useEffect(() => () => controller.current?.abort(), [])

  function acceptConsent() {
    try {
      sessionStorage.setItem(CONSENT_KEY, '1')
    } catch {
      // Private mode: consent still holds for this page view.
    }
    setConsent(true)
  }

  async function send(text) {
    const content = text.trim().slice(0, MAX_MESSAGE_LENGTH)
    if (!content || pending || !consent) return false
    const userMessage = { id: nextId(), role: 'user', content }
    const history = [...messages, userMessage]
      .filter((message) => !message.local)
      .slice(-HISTORY_LIMIT)
      // The server only trusts its own replies: each assistant turn goes back with the signature it was issued with.
      .map(({ role, content: body, signature }) =>
        signature ? { role, content: body, signature } : { role, content: body },
      )
    setMessages((current) => [...current, userMessage])
    setFailed(null)
    setPending(true)
    controller.current?.abort()
    controller.current = new AbortController()
    try {
      const reply = await assistantApi.send(
        { messages: history, consent: true },
        controller.current.signal,
      )
      setMessages((current) => [
        ...current,
        {
          id: nextId(),
          role: 'assistant',
          content: reply.reply,
          urgency: reply.urgency,
          action: reply.action,
          source: reply.source,
          disclaimer: reply.disclaimer,
          references: reply.references || [],
          signature: reply.signature,
        },
      ])
      return true
    } catch (caught) {
      if (caught?.name === 'AbortError') return false
      // Drop the unanswered question so the next request still alternates user/assistant cleanly.
      setMessages((current) => current.filter((message) => message.id !== userMessage.id))
      setFailed({ text: content, message: describeError(caught) })
      return false
    } finally {
      setPending(false)
    }
  }

  function reset() {
    controller.current?.abort()
    setMessages([greeting])
    setFailed(null)
    setPending(false)
  }

  const phase = status.loading ? 'loading' : status.data?.available ? 'ready' : 'offline'
  return {
    phase,
    retryStatus: status.retry,
    // Where the conversation is processed (self-hosted model or a named AI provider), from the server.
    dataNotice: status.data?.dataNotice || '',
    consent,
    acceptConsent,
    messages,
    pending,
    failed,
    send,
    retry: () => failed && send(failed.text),
    reset,
    latestReply: messages.findLast((message) => message.role === 'assistant'),
    lastQuestion: messages.findLast((message) => message.role === 'user'),
    started: messages.some((message) => message.role === 'user'),
  }
}
