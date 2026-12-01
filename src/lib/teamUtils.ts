import type { EventStatItem, Task } from '@/types'

export interface TaskFilterOptions {
	eventId?: string
	status?: string
	searchQuery?: string
}

export interface TeamTaskSummary {
	totalTasks: number
	unassigned: number
	inProgress: number
	completed: number
	completionRate: number
}

/**
 * Filter tasks by event ID, status, search query match title atau description.
 */
export function filterTasks(
	tasks: Task[],
	{ eventId = 'all', status = 'all', searchQuery = '' }: TaskFilterOptions = {}
): Task[] {
	const trimmedQuery = searchQuery.trim().toLowerCase()

	return tasks.filter((task) => {
		if (eventId !== 'all' && task.eventId !== eventId) {
			return false
		}
		if (status !== 'all' && task.status !== status) {
			return false
		}
		if (trimmedQuery) {
			const matchTitle = task.title.toLowerCase().includes(trimmedQuery)
			const matchDesc = task.description.toLowerCase().includes(trimmedQuery)
			if (!matchTitle && !matchDesc) return false
		}
		return true
	})
}

/**
 * Agregat task counts pada semua event statistik dan pembulatan persentase penyelesaian.
 */
export function calculateTeamTaskSummary(
	eventItems: EventStatItem[]
): TeamTaskSummary {
	let totalTasks = 0
	let unassigned = 0
	let inProgress = 0
	let completed = 0

	for (const event of eventItems) {
		totalTasks += event.tasks.total
		unassigned += event.tasks.unassigned
		inProgress += event.tasks.inProgress
		completed += event.tasks.completed
	}

	const completionRate =
		totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0

	return {
		totalTasks,
		unassigned,
		inProgress,
		completed,
		completionRate
	}
}

/**
 * Validasi event endTime setelah startTime. Return true kalau salah satu value kosong, atau endTime setelah startTime.
 */
export function isValidEventTimeRange(
	startTime: string,
	endTime: string
): boolean {
	if (!startTime || !endTime) return true

	const start = new Date(startTime)
	const end = new Date(endTime)

	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
		return false
	}

	return end > start
}
