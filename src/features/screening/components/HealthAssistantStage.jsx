import { useEffect, useRef, useState } from 'react'
import { VStack } from '@astryxdesign/core/VStack'
import { Bone, HeartPulse, Plus, RotateCcw, Sparkles } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { BOT_NAME, useHealthAssistant } from '../hooks/use-health-assistant'
import { useTypewriter } from '../hooks/use-typewriter'
import BotAvatar from './assistant/BotAvatar'
import Composer from './assistant/Composer'
import ConversationHistory from './assistant/ConversationHistory'
import { buttonStyles } from './assistant/buttons'
import {
  ConsentBubble,
  ErrorBubble,
  LoadingBubble,
  OfflineBubble,
  ReplyBubble,
  ThinkingBubble,
} from './assistant/SpeechBubble'

const starters = [
  'Đau gối khi leo cầu thang',
  'Mỏi cổ vai gáy khi ngồi máy tính lâu',
  'Đau lưng sau khi bê vật nặng',
  'Cứng khớp ngón tay buổi sáng',
]

const status = {
  sleepy: ['bg-slate-300', 'Đang nghỉ'],
  thinking: ['bg-amber-400', 'Đang suy nghĩ…'],
  talking: ['bg-brand-500', 'Đang trả lời…'],
  concerned: ['bg-orange-400', 'Đang lắng nghe bạn'],
  happy: ['bg-emerald-400', 'Sẵn sàng lắng nghe'],
}

// Soft medical confetti around the bot. Purely decorative.
const decor = [
  [Plus, 'left-2 top-6 size-6 sm:left-10'],
  [HeartPulse, 'right-3 top-14 size-7 anim-delay-700 sm:right-12'],
  [Bone, 'left-6 top-44 size-6 anim-delay-1400 sm:left-20'],
  [Sparkles, 'right-8 top-48 size-5 anim-delay-2100 sm:right-24'],
]

function moodFor(bot, typing) {
  if (bot.phase !== 'ready') return 'sleepy'
  if (!bot.consent) return 'happy'
  if (bot.pending) return 'thinking'
  if (bot.failed) return 'concerned'
  if (typing) return 'talking'
  if (['Emergency', 'Urgent'].includes(bot.latestReply?.urgency)) return 'concerned'
  return 'happy'
}

/**
 * The symptom check as a conversation: the bot stands centre stage and answers in one speech bubble,
 * earlier turns fold into the history below. Falls back to the questionnaire when the AI is offline.
 */
export default function HealthAssistantStage({ onUseQuestionnaire }) {
  const bot = useHealthAssistant()
  const [wakeAttempts, setWakeAttempts] = useState(0)
  const stageRef = useRef(null)
  const inputRef = useRef(null)
  const reply = bot.latestReply
  const showingReply = bot.phase === 'ready' && bot.consent && !bot.pending && !bot.failed
  const typed = useTypewriter(showingReply ? reply.id : null, reply.content)
  const mood = moodFor(bot, showingReply && typed.typing)
  const [dot, moodText] = status[mood]
  const statusText = bot.phase === 'loading' ? 'Đang khởi động…' : moodText

  useEffect(() => {
    if (bot.consent && bot.phase === 'ready') inputRef.current?.focus({ preventScroll: true })
  }, [bot.consent, bot.phase])

  // Bring the bot back into view when it starts thinking or answers, if the user had scrolled away.
  useEffect(() => {
    const stage = stageRef.current
    if (stage && stage.getBoundingClientRect().top < 0)
      stage.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [bot.pending, reply.id])

  let bubble
  if (bot.phase === 'loading') bubble = <LoadingBubble />
  else if (bot.phase === 'offline')
    bubble = (
      <OfflineBubble
        attempts={wakeAttempts}
        onRetry={() => {
          setWakeAttempts((count) => count + 1)
          bot.retryStatus()
        }}
        onUseQuestionnaire={onUseQuestionnaire}
      />
    )
  else if (!bot.consent)
    bubble = (
      <ConsentBubble botName={BOT_NAME} dataNotice={bot.dataNotice} onAccept={bot.acceptConsent} />
    )
  else if (bot.pending) bubble = <ThinkingBubble question={bot.lastQuestion?.content} />
  else if (bot.failed) bubble = <ErrorBubble failed={bot.failed} onRetry={bot.retry} />
  else
    bubble = (
      <ReplyBubble
        key={reply.id}
        reply={reply}
        question={reply.local ? null : bot.lastQuestion?.content}
        typed={typed}
      >
        {!bot.started && (
          <nav aria-label="Gợi ý câu hỏi" className="mt-4">
            <p className="mb-2 text-xs font-semibold text-slate-500">Bạn có thể bắt đầu bằng:</p>
            <ul className="flex flex-wrap gap-2">
              {starters.map((text) => (
                <li key={text}>
                  <button
                    type="button"
                    onClick={() => bot.send(text)}
                    className={buttonStyles.chip}
                  >
                    {text}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </ReplyBubble>
    )

  const announcement = bot.pending
    ? `${BOT_NAME} đang suy nghĩ`
    : bot.failed
      ? bot.failed.message
      : showingReply
        ? reply.content
        : ''

  return (
    <VStack gap={6} className="mx-auto w-full max-w-2xl">
      <header className="text-center">
        <p className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100">
          <Sparkles size={14} /> Trợ lý AI xương khớp
        </p>
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          Hôm nay bạn thấy trong người thế nào?
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
          Trò chuyện cùng {BOT_NAME} để được gợi ý hướng chăm sóc phù hợp. Bbone không lưu lại nội
          dung trò chuyện.
        </p>
      </header>

      <section
        ref={stageRef}
        aria-label={`Trò chuyện với ${BOT_NAME}`}
        className="relative isolate flex scroll-mt-24 flex-col items-center gap-5"
      >
        {decor.map(([Icon, place]) => (
          <Icon
            key={place}
            aria-hidden="true"
            className={cn('absolute -z-10 animate-bot-drift text-brand-200', place)}
          />
        ))}

        {bot.started && !bot.pending && (
          <button
            type="button"
            onClick={() => {
              bot.reset()
              inputRef.current?.focus()
            }}
            className={cn(buttonStyles.ghost, 'absolute top-0 right-0 z-10 px-3 py-1.5 text-xs')}
          >
            <RotateCcw size={14} /> Trò chuyện mới
          </button>
        )}

        <figure className="relative flex flex-col items-center">
          <span
            aria-hidden="true"
            className={cn(
              'absolute top-8 -z-10 size-36 rounded-full blur-3xl transition-all duration-700 sm:size-44',
              mood === 'thinking' ? 'scale-125 bg-amber-200/60' : 'bg-brand-200/60',
              mood === 'concerned' && 'bg-orange-100',
            )}
          />
          <BotAvatar
            mood={mood}
            wave={showingReply && reply.local && !bot.started}
            className="size-40 sm:size-48"
          />
          <figcaption className="mt-1 flex items-center gap-2 text-sm text-slate-600">
            <strong className="font-bold text-ink">{BOT_NAME}</strong>
            <span aria-hidden="true" className="relative flex size-2.5">
              {mood !== 'sleepy' && (
                <span
                  className={cn('absolute inset-0 animate-ping rounded-full opacity-60', dot)}
                />
              )}
              <span className={cn('relative size-2.5 rounded-full', dot)} />
            </span>
            {statusText}
          </figcaption>
        </figure>

        {bubble}
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </section>

      <Composer
        inputRef={inputRef}
        disabled={bot.phase !== 'ready' || !bot.consent}
        busy={bot.pending}
        onSend={bot.send}
      />

      <ConversationHistory messages={bot.messages} />
    </VStack>
  )
}
