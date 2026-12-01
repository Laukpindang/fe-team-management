import { z } from 'zod'
import { isValidEventTimeRange } from '@/lib/teamUtils'

export const CreateEventSchema = z
	.object({
		name: z.string().min(1, 'Nama event wajib diisi').max(100),
		description: z.string().min(1, 'Deskripsi event wajib diisi').max(500),
		startTime: z.string().min(1, 'Waktu mulai wajib diisi'),
		endTime: z.string().min(1, 'Waktu selesai wajib diisi')
	})
	.refine((data) => isValidEventTimeRange(data.startTime, data.endTime), {
		message: 'Waktu selesai harus setelah waktu mulai',
		path: ['endTime']
	})
