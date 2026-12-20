import { useForm } from '@tanstack/react-form'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { isAxiosError } from 'axios'
import { ArrowLeftIcon, CopyIcon, UserPlusIcon } from 'lucide-react'
import { useState } from 'react'

import { Button, buttonVariants } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from '@/components/ui/card'
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { toast } from '@/components/ui/toast'
import { apiClient } from '@/lib/apiClient'
import { AddMemberSchema } from '@/schemas/team'
import type { Team, TeamMember } from '@/types'

export const Route = createFileRoute('/_authed/team/$id/member/add')({
	loader: async ({ params }) => {
		try {
			const { data: team } = await apiClient.get<Team>(`/teams/${params.id}`)
			return { team }
		} catch (err) {
			console.error('Failed to load team info for member invite:', err)
			throw err
		}
	},
	component: AddMemberPage
})

function AddMemberPage() {
	const { team } = Route.useLoaderData()
	const { id } = Route.useParams()
	const navigate = useNavigate()
	const [copied, setCopied] = useState(false)

	const form = useForm({
		validators: {
			onSubmit: AddMemberSchema
		},
		defaultValues: {
			email: ''
		},
		onSubmit: async ({ value }) => {
			try {
				const { data: member } = await apiClient.post<TeamMember>(
					`/teams/${id}/members`,
					{ email: value.email.trim().toLowerCase() }
				)
				toast.add({
					title: 'Sukses',
					description: `${member.user.name} berhasil ditambahkan ke tim ${team.name}!`,
					type: 'success'
				})
				navigate({ to: '/team/$id/member', params: { id } })
			} catch (error) {
				let message = 'Gagal menambahkan anggota'
				if (isAxiosError(error) && error.response?.data?.message) {
					const msg = error.response.data.message
					message = Array.isArray(msg) ? msg.join(', ') : msg
				}
				toast.add({
					title: 'Error',
					description: message,
					type: 'error'
				})
			}
		}
	})

	const copyTeamId = () => {
		navigator.clipboard.writeText(team.id)
		setCopied(true)
		toast.add({
			title: 'ID Disalin',
			description: 'Team ID berhasil disalin ke clipboard!',
			type: 'success'
		})
		setTimeout(() => setCopied(false), 2000)
	}

	return (
		<div className="max-w-xl mx-auto space-y-4">
			<div>
				<Link
					to="/team/$id/member"
					params={{ id }}
					className={buttonVariants({ variant: 'ghost', size: 'sm' })}
				>
					<ArrowLeftIcon className="w-4 h-4 mr-1" />
					Kembali ke Daftar Anggota
				</Link>
			</div>

			<Card>
				<CardHeader>
					<div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2">
						<UserPlusIcon className="w-5 h-5" />
					</div>
					<CardTitle className="text-xl">
						Tambah Anggota ke {team.name}
					</CardTitle>
					<CardDescription>
						Tambahkan pengguna yang sudah terdaftar ke dalam tim menggunakan
						alamat email mereka.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form
						onSubmit={(e) => {
							e.preventDefault()
							form.handleSubmit()
						}}
					>
						<FieldGroup>
							<form.Field name="email">
								{(field) => {
									const isInvalid =
										field.state.meta.isTouched && !field.state.meta.isValid
									return (
										<Field data-invalid={isInvalid}>
											<FieldLabel htmlFor={field.name}>
												Email Pengguna
											</FieldLabel>
											<Input
												id={field.name}
												name={field.name}
												type="email"
												value={field.state.value}
												onChange={(e) => field.handleChange(e.target.value)}
												onBlur={field.handleBlur}
												aria-invalid={isInvalid}
												placeholder="Contoh: anggota@example.com"
											/>
											{isInvalid && (
												<FieldError errors={field.state.meta.errors} />
											)}
										</Field>
									)
								}}
							</form.Field>

							<Field>
								<form.Subscribe
									selector={(state) => ({
										isSubmitting: state.isSubmitting,
										canSubmit: state.canSubmit
									})}
								>
									{({ isSubmitting, canSubmit }) => (
										<Button
											type="submit"
											className="w-full mt-2"
											disabled={!canSubmit || isSubmitting}
										>
											{isSubmitting ? 'Menambahkan...' : 'Tambah Anggota'}
										</Button>
									)}
								</form.Subscribe>
							</Field>
						</FieldGroup>
					</form>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle className="text-base">
						Atau Undang Melalui Team ID
					</CardTitle>
					<CardDescription>
						Bagikan Team ID berikut kepada calon anggota agar dapat bergabung
						sendiri melalui menu &quot;Gabung ke Tim&quot;.
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="flex items-center gap-2">
						<div className="font-mono text-sm bg-muted border px-3 py-2 rounded-md font-semibold select-all flex-1 truncate">
							{team.id}
						</div>
						<Button variant="outline" size="sm" onClick={copyTeamId}>
							<CopyIcon className="w-4 h-4 mr-1" />
							{copied ? 'Tersalin' : 'Salin'}
						</Button>
					</div>

					<div className="pt-2">
						<Link
							to="/team/$id/member"
							params={{ id }}
							className={`w-full ${buttonVariants({ variant: 'outline' })}`}
						>
							Kembali ke Daftar Anggota
						</Link>
					</div>
				</CardContent>
			</Card>
		</div>
	)
}
