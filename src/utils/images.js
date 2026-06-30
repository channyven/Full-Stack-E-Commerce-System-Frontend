export function resolveImage(value) {
  if (!value) return ''
  if (Array.isArray(value)) return resolveImage(value[0])
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  const normalized = trimmed.replace(/^public\//, '').replace(/^\/+/, '')
  if (!normalized) return ''
  const origin = 'http://127.0.0.1:8000'
  const rel = normalized.startsWith('storage/') ? normalized : `storage/${normalized}`
  return `${origin}/${rel}`
}
