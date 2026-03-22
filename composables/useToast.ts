export const useToast = () => {
  const toasts = useState<Array<{ id: number; type: 'success'|'error'|'info'; message: string }>>('toasts', () => [])
  let seq = 0

  const add = (message: string, type: 'success'|'error'|'info' = 'info', duration = 3500) => {
    const id = ++seq
    toasts.value.push({ id, type, message })
    setTimeout(() => { toasts.value = toasts.value.filter(t => t.id !== id) }, duration)
  }

  return {
    toasts,
    success: (msg: string) => add(msg, 'success'),
    error:   (msg: string) => add(msg, 'error'),
    info:    (msg: string) => add(msg, 'info'),
  }
}
