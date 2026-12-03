import { ChevronDown, MessagesSquare } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import BotAvatar from './BotAvatar'

/** Earlier turns, folded away so the stage keeps the focus on the bot's latest answer. */
export default function ConversationHistory({ messages }) {
  const turns = messages.filter((message) => !message.local)
  if (turns.length < 2) return null
  return (
    <details className="group rounded-3xl border border-brand-100 bg-white/70 backdrop-blur">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-3.5 text-sm font-semibold text-slate-600 hover:text-brand-700 [&::-webkit-details-marker]:hidden">
        <MessagesSquare size={18} className="text-brand-500" />
        Xem lại cuộc trò chuyện ({turns.length} tin nhắn)
        <ChevronDown size={18} className="ml-auto transition-transform group-open:rotate-180" />
      </summary>
      <ol className="space-y-3 border-t border-brand-50 px-4 py-4">
        {turns.map((message) => {
          const mine = message.role === 'user'
          return (
            <li key={message.id} className={cn('flex items-end gap-2', mine && 'justify-end')}>
              {!mine && <BotAvatar still className="size-8 shrink-0" />}
              <p
                className={cn(
                  'max-w-5/6 rounded-2xl px-4 py-2 text-sm leading-6 whitespace-pre-line',
                  mine
                    ? 'rounded-br-md bg-brand-600 text-white'
                    : 'rounded-bl-md bg-slate-100 text-slate-700',
                )}
              >
                {message.content}
              </p>
            </li>
          )
        })}
      </ol>
    </details>
  )
}
