import { useState } from 'react'
import { SendHorizontal } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { MAX_MESSAGE_LENGTH } from '../../hooks/use-health-assistant'

/** Message box pinned to the bottom of the screen so it stays reachable under long replies. */
export default function Composer({ disabled, busy, onSend, inputRef }) {
  const [draft, setDraft] = useState('')
  const canSend = !disabled && !busy && draft.trim().length > 0

  function submit(event) {
    event?.preventDefault()
    if (!canSend) return
    // A failed send shows the question in the bot's bubble with a retry button, so the box stays empty.
    onSend(draft)
    setDraft('')
  }

  return (
    <form onSubmit={submit} className="sticky bottom-3 z-20 sm:bottom-5">
      <label
        className={cn(
          'flex items-end gap-2 rounded-3xl border bg-white/90 p-2 pl-5 shadow-lg shadow-brand-100 backdrop-blur transition duration-200',
          disabled
            ? 'border-slate-200 opacity-60'
            : 'border-brand-200 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-100',
        )}
      >
        <span className="sr-only">Tin nhắn gửi trợ lý</span>
        <textarea
          ref={inputRef}
          rows={1}
          value={draft}
          disabled={disabled}
          maxLength={MAX_MESSAGE_LENGTH}
          enterKeyHint="send"
          placeholder={
            disabled ? 'Đồng ý điều khoản để bắt đầu…' : 'Kể cho mình nghe bạn đang đau ở đâu…'
          }
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              submit()
            }
          }}
          className="field-sizing-content max-h-36 min-h-11 flex-1 resize-none bg-transparent py-2.5 text-base leading-6 text-slate-800 outline-none! placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Gửi tin nhắn"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-600 text-white shadow-md shadow-brand-200 transition duration-200 hover:scale-105 hover:bg-brand-700 active:scale-90 disabled:scale-100 disabled:bg-slate-300 disabled:shadow-none"
        >
          <SendHorizontal size={20} />
        </button>
      </label>
      <p className="mt-1.5 flex justify-between px-4 text-xs text-slate-400">
        <span className="hidden sm:inline">Enter để gửi · Shift + Enter để xuống dòng</span>
        <span className="sm:hidden">Thông tin tham khảo, không thay thế bác sĩ</span>
        <span className={cn(draft.length > MAX_MESSAGE_LENGTH * 0.9 && 'text-amber-600')}>
          {draft.length}/{MAX_MESSAGE_LENGTH}
        </span>
      </p>
    </form>
  )
}
