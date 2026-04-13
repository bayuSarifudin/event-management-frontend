export function toDatetimeLocal(isoString) {
  const date = new Date(isoString)

  const pad = (n) => String(n).padStart(2, '0')

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function toISO(datetimeLocal) {
  return new Date(datetimeLocal).toISOString()
}