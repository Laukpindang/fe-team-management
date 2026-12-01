import { describe, expect, it } from 'vitest'
import {
	calculateTeamTaskSummary,
	filterTasks,
	isValidEventTimeRange
} from '@/lib/teamUtils'
import type { EventStatItem, Task } from '@/types'

function createTask(overrides: Partial<Task> = {}): Task {
	return {
		id: 'task-1',
		title: 'Buat Divisi Baru',
		description: 'Setiap divisi harus memiliki nama dan deskripsi yang jelas',
		dueDate: '2026-12-10T00:00:00.000Z',
		status: 'UNASSIGNED',
		eventId: 'event-1',
		assigneeId: null,
		createdAt: '2026-12-01T00:00:00.000Z',
		updatedAt: '2026-12-01T00:00:00.000Z',
		...overrides
	}
}

function createEventStat(
	overrides: Partial<EventStatItem> = {}
): EventStatItem {
	return {
		id: 'event-1',
		name: 'Lomba Hackathon',
		startTime: '2026-12-01T09:00:00.000Z',
		endTime: '2026-12-01T11:00:00.000Z',
		tasks: {
			total: 0,
			unassigned: 0,
			inProgress: 0,
			completed: 0,
			completionPercentage: 0
		},
		...overrides
	}
}

describe('filterTasks', () => {
	it('filter tasks berdasarkan eventId, status, dan search query (happy path)', () => {
		// Arrange
		const tasks: Task[] = [
			createTask({
				id: 't1',
				eventId: 'evt-1',
				status: 'IN_PROGRESS',
				title: 'Buat Form Pendaftaran',
				description: 'Implementasikan validasi dengan Zod'
			}),
			createTask({
				id: 't2',
				eventId: 'evt-1',
				status: 'COMPLETED',
				title: 'Buat Form Pendaftaran',
				description: 'Implementasikan validasi dengan Zod'
			}),
			createTask({
				id: 't3',
				eventId: 'evt-2',
				status: 'IN_PROGRESS',
				title: 'Design Dashboard',
				description: 'Tambahkan chart untuk statistik'
			})
		]

		// Act
		const result = filterTasks(tasks, {
			eventId: 'evt-1',
			status: 'IN_PROGRESS',
			searchQuery: '  zod '
		})

		// Assert
		expect(result).toHaveLength(1)
		expect(result[0]?.id).toBe('t1')
	})

	it('mengembalikan semua tasks ketika filter = "all" dan searchQuery hanya spasi (edge case)', () => {
		// Arrange
		const tasks: Task[] = [
			createTask({ id: 't1', status: 'UNASSIGNED' }),
			createTask({ id: 't2', status: 'COMPLETED', eventId: 'evt-2' })
		]

		// Act
		const result = filterTasks(tasks, {
			eventId: 'all',
			status: 'all',
			searchQuery: '   '
		})

		// Assert
		expect(result).toHaveLength(2)
		expect(result.map((t) => t.id)).toEqual(['t1', 't2'])
	})

	it('mengembalikan array kosong ketika list task kosong (edge case)', () => {
		// Arrange
		const tasks: Task[] = []

		// Act
		const result = filterTasks(tasks, { searchQuery: 'login' })

		// Assert
		expect(result).toEqual([])
	})

	it('mengembalikan array kosong untuk eventId yang tidak ada atau status yang tidak dikenali (path tidak valid)', () => {
		// Arrange
		const tasks: Task[] = [
			createTask({ id: 't1', eventId: 'evt-1', status: 'UNASSIGNED' })
		]

		// Act
		const byUnknownEvent = filterTasks(tasks, { eventId: 'non-existent' })
		const byUnknownStatus = filterTasks(tasks, { status: 'INVALID_STATUS' })

		// Assert
		expect(byUnknownEvent).toEqual([])
		expect(byUnknownStatus).toEqual([])
	})
})

describe('calculateTeamTaskSummary', () => {
	it('agregat task count lintas event (happy path)', () => {
		// Arrange
		const eventItems: EventStatItem[] = [
			createEventStat({
				id: 'evt-1',
				tasks: {
					total: 4,
					unassigned: 1,
					inProgress: 1,
					completed: 2,
					completionPercentage: 50
				}
			}),
			createEventStat({
				id: 'evt-2',
				tasks: {
					total: 6,
					unassigned: 1,
					inProgress: 2,
					completed: 3,
					completionPercentage: 50
				}
			})
		]

		// Act
		const summary = calculateTeamTaskSummary(eventItems)

		// Assert
		expect(summary).toEqual({
			totalTasks: 10,
			unassigned: 2,
			inProgress: 3,
			completed: 5,
			completionRate: 50
		})
	})

	it('membulatkan persentase penyelesaian ke integer (happy path)', () => {
		// Arrange
		const eventItems: EventStatItem[] = [
			createEventStat({
				tasks: {
					total: 3,
					unassigned: 0,
					inProgress: 1,
					completed: 2,
					completionPercentage: 67
				}
			})
		]

		// Act
		const summary = calculateTeamTaskSummary(eventItems)

		// Assert
		expect(summary.completionRate).toBe(67)
	})

	it('mengembalikan semua nol ketika list event kosong (edge case)', () => {
		// Arrange
		const eventItems: EventStatItem[] = []

		// Act
		const summary = calculateTeamTaskSummary(eventItems)

		// Assert
		expect(summary).toEqual({
			totalTasks: 0,
			unassigned: 0,
			inProgress: 0,
			completed: 0,
			completionRate: 0
		})
	})

	it('menghindari pembagian dengan nol apabila ada event dengan nol task (edge case)', () => {
		// Arrange
		const eventItems: EventStatItem[] = [
			createEventStat({
				id: 'evt-empty',
				tasks: {
					total: 0,
					unassigned: 0,
					inProgress: 0,
					completed: 0,
					completionPercentage: 0
				}
			})
		]

		// Act
		const summary = calculateTeamTaskSummary(eventItems)

		// Assert
		expect(summary.totalTasks).toBe(0)
		expect(summary.completionRate).toBe(0)
		expect(Number.isNaN(summary.completionRate)).toBe(false)
	})
})

describe('isValidEventTimeRange', () => {
	it('mengembalikan true saat endTime setelah startTime (happy path)', () => {
		// Arrange
		const startTime = '2026-12-01T09:00:00.000Z'
		const endTime = '2026-12-01T17:00:00.000Z'

		// Act
		const isValid = isValidEventTimeRange(startTime, endTime)

		// Assert
		expect(isValid).toBe(true)
	})

	it('mengembalikan true saat salah satu dari startTime atau endTime kosong (edge case)', () => {
		// Arrange
		const startTime = ''
		const endTime = '2026-12-01T17:00:00.000Z'

		// Act
		const isValidMissingStart = isValidEventTimeRange(startTime, endTime)
		const isValidMissingEnd = isValidEventTimeRange(endTime, '')

		// Assert
		expect(isValidMissingStart).toBe(true)
		expect(isValidMissingEnd).toBe(true)
	})

	it('mengembalikan false saat endTime sama dengan startTime (edge case)', () => {
		// Arrange
		const sameTime = '2026-12-01T09:00:00.000Z'

		// Act
		const isValid = isValidEventTimeRange(sameTime, sameTime)

		// Assert
		expect(isValid).toBe(false)
	})

	it('mengembalikan false saat endTime sebelum startTime atau tanggal tidak valid (path tidak valid)', () => {
		// Arrange
		const startTime = '2026-12-02T12:00:00.000Z'
		const earlierEndTime = '2026-12-01T12:00:00.000Z'
		const invalidDate = 'not-a-valid-date'

		// Act
		const reversedResult = isValidEventTimeRange(startTime, earlierEndTime)
		const invalidStartResult = isValidEventTimeRange(invalidDate, startTime)
		const invalidEndResult = isValidEventTimeRange(startTime, invalidDate)

		// Assert
		expect(reversedResult).toBe(false)
		expect(invalidStartResult).toBe(false)
		expect(invalidEndResult).toBe(false)
	})
})
