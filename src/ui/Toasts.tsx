import { useToast } from '../store/useToast'

export default function Toasts() {
  const toasts = useToast((s) => s.toasts)
  const dismiss = useToast((s) => s.dismiss)
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.kind} panel`} onClick={() => dismiss(t.id)}>
          {t.msg}
        </div>
      ))}
    </div>
  )
}
