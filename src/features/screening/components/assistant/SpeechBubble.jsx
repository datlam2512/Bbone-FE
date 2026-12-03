import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  Phone,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { safeExternalUrl } from '@/shared/lib/url'
import { buttonStyles } from './buttons'

const urgencyStyles = {
  Emergency: { label: 'Cần cấp cứu ngay', className: 'bg-red-100 text-red-800' },
  Urgent: { label: 'Nên đi khám trong ngày', className: 'bg-orange-100 text-orange-800' },
  Appointment: { label: 'Nên đặt lịch khám', className: 'bg-amber-100 text-amber-800' },
}

const thinkingHints = [
  'Đang đọc kỹ mô tả của bạn',
  'Đang tra cứu tài liệu xương khớp',
  'Đang cân nhắc mức độ cần lưu ý',
  'Sắp xong rồi, chờ mình chút nhé',
]

function Dots({ className }) {
  return (
    <span aria-hidden="true" className={cn('inline-flex items-center gap-1', className)}>
      {['anim-delay-0', 'anim-delay-150', 'anim-delay-300'].map((delay) => (
        <span key={delay} className={cn('size-2 animate-bounce rounded-full bg-current', delay)} />
      ))}
    </span>
  )
}

/** Bubble frame with a tail pointing up at the bot. Re-keyed by the caller so each new state pops in. */
function Frame({ tone = 'default', className, children, ...props }) {
  return (
    <section
      className={cn(
        'relative w-full animate-bot-pop rounded-3xl border bg-white px-5 py-4 shadow-xl shadow-brand-100/70 sm:px-6 sm:py-5',
        tone === 'danger' ? 'border-red-200' : 'border-brand-100',
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute -top-2 left-1/2 size-4 -translate-x-1/2 rotate-45 border-t border-l bg-white',
          tone === 'danger' ? 'border-red-200' : 'border-brand-100',
        )}
      />
      {children}
    </section>
  )
}

function Asked({ text }) {
  if (!text) return null
  return (
    <p className="mb-2 line-clamp-2 text-xs text-slate-500">
      Về câu hỏi: <q className="text-slate-600 italic">{text}</q>
    </p>
  )
}

export function LoadingBubble() {
  return (
    <Frame aria-busy="true">
      <p className="flex items-center gap-3 text-sm text-slate-600">
        <Dots className="text-brand-500" /> Mình đang thức dậy…
      </p>
    </Frame>
  )
}

export function OfflineBubble({ attempts = 0, onRetry, onUseQuestionnaire }) {
  return (
    <Frame>
      <p className="text-base leading-7 text-slate-800">
        Ối, hiện mình đang nghỉ ngơi nên chưa trò chuyện được. Bạn vẫn có thể làm bài kiểm tra nhanh
        theo từng câu hỏi để biết nên chăm sóc thế nào nhé.
      </p>
      {attempts > 0 && (
        // Re-keyed per attempt so the note pops again: otherwise a failed wake-up looks like nothing happened.
        <p
          key={attempts}
          role="status"
          className="mt-3 animate-bot-pop rounded-2xl bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-800"
        >
          Mình đã thử dậy {attempts > 1 ? `${attempts} lần` : ''} nhưng máy chủ vẫn chưa bật trợ lý
          AI. Bạn thử lại sau ít phút, hoặc làm bài kiểm tra nhanh trước nhé.
        </p>
      )}
      <p className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={onUseQuestionnaire} className={buttonStyles.primary}>
          <ClipboardList size={16} /> Làm bài kiểm tra nhanh
        </button>
        <button type="button" onClick={onRetry} className={buttonStyles.ghost}>
          <RotateCcw size={16} /> Gọi mình dậy lần nữa
        </button>
      </p>
    </Frame>
  )
}

export function ConsentBubble({ botName, dataNotice, onAccept }) {
  const [checked, setChecked] = useState(false)
  return (
    <Frame>
      <p className="text-base leading-7 text-slate-800">
        Xin chào! Mình là <strong className="text-brand-700">{botName}</strong>, trợ lý AI về xương
        khớp. Trước khi trò chuyện, bạn đọc giúp mình mấy điều nhỏ này nhé:
      </p>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
        {[
          'Mình là AI, không phải bác sĩ và không chẩn đoán bệnh.',
          'Câu trả lời chỉ mang tính định hướng, có thể chưa chính xác.',
          dataNotice || 'Nội dung trò chuyện không được lưu lại trên hệ thống.',
          'Nếu có dấu hiệu nguy hiểm, hãy gọi 115 ngay.',
        ].map((item) => (
          <li key={item} className="flex gap-2">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-brand-500" />
            {item}
          </li>
        ))}
      </ul>
      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl bg-brand-50 p-3 text-sm leading-6 text-slate-700">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => setChecked(event.target.checked)}
          className="mt-1 size-4 shrink-0 accent-brand-600"
        />
        Tôi hiểu và đồng ý gửi nội dung để trợ lý xử lý.
      </label>
      <button
        type="button"
        disabled={!checked}
        onClick={onAccept}
        className={cn(buttonStyles.primary, 'mt-4 w-full justify-center')}
      >
        Bắt đầu trò chuyện
      </button>
    </Frame>
  )
}

export function ThinkingBubble({ question }) {
  const [hint, setHint] = useState(0)
  useEffect(() => {
    const timer = setInterval(
      () => setHint((current) => Math.min(current + 1, thinkingHints.length - 1)),
      2400,
    )
    return () => clearInterval(timer)
  }, [])
  return (
    <Frame aria-busy="true">
      <Asked text={question} />
      <p className="flex items-center gap-3 text-base text-slate-600">
        <Dots className="text-brand-500" />
        <span key={hint} className="animate-bot-pop">
          {thinkingHints[hint]}…
        </span>
      </p>
    </Frame>
  )
}

export function ErrorBubble({ failed, onRetry }) {
  return (
    <Frame tone="danger" role="alert">
      <Asked text={failed.text} />
      <p className="flex gap-2 text-base leading-7 text-slate-800">
        <AlertTriangle size={20} className="mt-1 shrink-0 text-red-500" />
        {failed.message}
      </p>
      <button type="button" onClick={onRetry} className={cn(buttonStyles.ghost, 'mt-3')}>
        <RotateCcw size={16} /> Gửi lại câu hỏi
      </button>
    </Frame>
  )
}

function References({ items }) {
  const references = items.filter((item) => item.title)
  if (references.length === 0) return null
  return (
    <footer className="mt-4 border-t border-slate-100 pt-3">
      <p className="mb-1 text-xs font-semibold text-slate-500">Nguồn tham khảo</p>
      <ul className="space-y-1">
        {references.map((item) => {
          const label = item.source ? `${item.source} — ${item.title}` : item.title
          const external = item.url && safeExternalUrl(item.url)
          return (
            <li key={item.url || item.title} className="text-xs">
              {external ? (
                <a
                  href={external}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-brand-700 underline-offset-2 hover:underline"
                >
                  {label} <ExternalLink size={11} />
                </a>
              ) : item.url?.startsWith('/') ? (
                <Link to={item.url} className="text-brand-700 underline-offset-2 hover:underline">
                  {label}
                </Link>
              ) : (
                <cite className="text-slate-500 not-italic">{label}</cite>
              )}
            </li>
          )
        })}
      </ul>
    </footer>
  )
}

function NextStep({ action }) {
  if (action === 'CallEmergency')
    return (
      <a href="tel:115" className={cn(buttonStyles.danger, 'mt-4 w-full justify-center')}>
        <Phone size={18} /> Gọi cấp cứu 115
      </a>
    )
  if (action === 'BookAppointment')
    return (
      <Link
        to="/dat-lich"
        className={cn(buttonStyles.primary, 'mt-4 w-full justify-center sm:w-auto')}
      >
        <CalendarDays size={18} /> Đặt lịch khám
      </Link>
    )
  return null
}

/**
 * The bot's latest answer, revealed by the typewriter. The full text is laid out invisibly underneath so
 * the bubble takes its final size at once and nothing below it jumps while the letters appear.
 */
export function ReplyBubble({ reply, question, typed, children }) {
  const urgency = urgencyStyles[reply.urgency]
  const emergency = reply.action === 'CallEmergency'
  const done = !typed.typing
  return (
    <Frame
      tone={emergency ? 'danger' : 'default'}
      onClick={typed.typing ? typed.skip : undefined}
      title={typed.typing ? 'Nhấn để hiện toàn bộ' : undefined}
    >
      <Asked text={question} />
      {urgency && (
        <p
          className={cn(
            'mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
            urgency.className,
          )}
        >
          <AlertTriangle size={13} /> {urgency.label}
        </p>
      )}
      <p aria-hidden="true" className="grid text-base leading-7 text-slate-800">
        <span className="invisible col-start-1 row-start-1 whitespace-pre-line">
          {reply.content}
        </span>
        <span className="col-start-1 row-start-1 whitespace-pre-line">
          {reply.content.slice(0, typed.count)}
          {typed.typing && (
            <span className="ml-0.5 inline-block h-5 w-0.5 animate-pulse bg-brand-500 align-middle" />
          )}
        </span>
      </p>
      {/* Safety first: the 115 button never waits for the animation. */}
      {(emergency || done) && <NextStep action={reply.action} />}
      {done && (
        <section className="animate-bot-pop">
          <References items={reply.references || []} />
          {!reply.local && reply.disclaimer && (
            <p className="mt-3 text-xs leading-5 text-slate-400 italic">{reply.disclaimer}</p>
          )}
          {children}
        </section>
      )}
    </Frame>
  )
}
