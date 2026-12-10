/**
 * Mengubah ISO string (mis. "2026-12-30T08:00:00.000Z")
 * menjadi format lokal "yyyy-MM-ddTHH:mm" untuk <input type="datetime-local" />
 */
export function isoToDatetimeLocal(isoString?: string | null): string {
	if (!isoString) return ''

	const date = new Date(isoString)
	if (Number.isNaN(date.getTime())) return ''

	const pad = (n: number) => String(n).padStart(2, '0')

	const year = date.getFullYear()
	const month = pad(date.getMonth() + 1)
	const day = pad(date.getDate())
	const hours = pad(date.getHours())
	const minutes = pad(date.getMinutes())

	return `${year}-${month}-${day}T${hours}:${minutes}`
}

/**
 * Mengubah nilai dari <input type="datetime-local" /> ("yyyy-MM-ddTHH:mm")
 * kembali menjadi ISO string UTC ("yyyy-MM-ddTHH:mm:ss.sssZ") untuk backend
 */
export function datetimeLocalToIso(localValue: string): string | null {
	if (!localValue) return null

	const date = new Date(localValue) // Di-parse sebagai waktu lokal browser
	if (Number.isNaN(date.getTime())) return null

	return date.toISOString()
}
