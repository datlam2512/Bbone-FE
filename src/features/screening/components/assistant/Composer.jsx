import { useState } from 'react'
import { SendHorizontal } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { MAX_MESSAGE_LENGTH } from '../../hooks/use-health-assistant'

// The counter only appears once it is useful, so short messages stay uncluttered.
const COUNTER_FROM = MAX_MESSAGE_LENGTH - 100

/**
 * Message bar pinned to the bottom of the screen so it stays reachable under long replies.
 * Its solid backdrop fades upwards so text scrolling underneath never shows through the field.
 */
export default function Composer({ busy, onSend, inputRef }) {
  const [draft, setDraft] = useState('')
  const canSend = !busy && draft.trim().length > 0

  function submit(event) {
    event?.preventDefault()
    if (!canSend) return
    // A failed send shows the question in the bot's bubble with a retry button, so the box stays empty.
    onSend(draft)
    setDraft('')
  }

  return (
    <form
      onSubmit={submit}
      className="pb-safe sticky bottom-0 z-20 -mx-4 animate-bot-pop bg-linear-to-t from-white from-60% to-white/0 px-4 pt-8 sm:-mx-6 sm:px-6 md:-mx-8 md:px-8"
    >
      <label className="flex items-end gap-2 rounded-3xl border border-brand-200 bg-white p-1.5 pl-5 shadow-lg shadow-brand-100 transition duration-200 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100">
        <span className="sr-only">Tin nhắn gửi trợ lý</span>
        <textarea
          ref={inputRef}
          rows={1}
          value={draft}
          maxLength={MAX_MESSAGE_LENGTH}
          enterKeyHint="send"
          placeholder="Mô tả triệu chứng của bạn…"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              submit()
            }
          }}
          // text-base keeps iOS Safari from zooming in on focus.
          className="field-sizing-content max-h-32 min-h-10 flex-1 resize-none bg-transparent py-2 text-base leading-6 text-slate-800 outline-none! placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Gửi tin nhắn"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-brand-500 to-brand-700 text-white shadow-md shadow-brand-200 transition duration-200 hover:scale-105 active:scale-90 disabled:scale-100 disabled:from-slate-200 disabled:to-slate-300 disabled:shadow-none"
        >
          <SendHorizontal size={18} />
        </button>
      </label>
      <p className="mt-1.5 flex min-h-4 justify-between gap-3 px-5 text-xs text-slate-400">
        <span className="hidden sm:inline">Enter để gửi · Shift + Enter để xuống dòng</span>
        <span className="sm:hidden">Thông tin tham khảo, không thay thế bác sĩ</span>
        {draft.length >= COUNTER_FROM && (
          <span
            className={cn('shrink-0', draft.length >= MAX_MESSAGE_LENGTH - 20 && 'text-amber-600')}
          >
            {draft.length}/{MAX_MESSAGE_LENGTH}
          </span>
        )}
      </p>
    </form>
  )
}
