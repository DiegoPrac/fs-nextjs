'use server'

import { signIn, signOut, requireUser } from '@/auth'
import { AuthError } from 'next-auth'
import { db } from '@/db'
import { users, blogs, readingList } from '@/db/schema'
import { and, eq, sql } from 'drizzle-orm'
import { hash } from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { randomUUID } from 'node:crypto'

export type State = { errors: Record<string, string>, values: Record<string, string> }
const field = (form: FormData, key: string) => String(form.get(key) ?? '')
async function flash(message: string) {
  const jar = await cookies()
  jar.set('notice', message, { path: '/', sameSite: 'lax', maxAge: 10 })
}

export async function registerUser(_: State, form: FormData): Promise<State> {
  const username = field(form, 'username').trim()
  const name = field(form, 'name').trim()
  const password = field(form, 'password')
  const values = { username, name }
  const errors: Record<string, string> = {}
  if (!name) errors.name = 'Enter your name.'
  if (!/^[a-zA-Z0-9_-]{4,64}$/.test(username)) errors.username = 'Use 4–64 letters, numbers, underscores or dashes.'
  if (password.length < 4 || Buffer.byteLength(password) > 72) errors.password = 'Use at least 4 characters and no more than 72 bytes.'
  if (field(form, 'passwordConfirm') !== password) errors.passwordConfirm = 'Passwords must match.'
  if (Object.keys(errors).length) return { errors, values }
  const [created] = await db.insert(users).values({ ...values, passwordHash: await hash(password, 12) })
    .onConflictDoNothing().returning({ id: users.id })
  if (!created) return { errors: { username: 'Username already taken.' }, values }
  await flash('Account created. Please log in.')
  redirect('/login')
}

export async function login(_: State, form: FormData): Promise<State> {
  const username = field(form, 'username')
  try {
    await signIn('credentials', { username, password: field(form, 'password'), redirect: false })
  } catch (e) {
    if (!(e instanceof AuthError)) throw e
    return { errors: { general: 'Incorrect username or password.' }, values: { username } }
  }
  await flash('Welcome back.')
  redirect('/')
}

export async function logout() {
  await signOut({ redirectTo: '/' })
}

export async function createBlog(_: State, form: FormData): Promise<State> {
  const userId = await requireUser()
  const values = { title: field(form, 'title').trim(), author: field(form, 'author').trim(), url: field(form, 'url').trim() }
  const errors: Record<string, string> = {}
  for (const [key, value] of Object.entries(values)) {
    if (value.length < 5) errors[key] = 'Use at least 5 characters.'
  }
  if (!URL.canParse(values.url) || !['https:', 'http:'].includes(new URL(values.url).protocol))
    errors.url = 'Enter a complete HTTP or HTTPS address.'
  if (Object.keys(errors).length) return { errors, values }
  await db.transaction(async tx => {
    const [created] = await tx.insert(blogs).values({ ...values, userId }).returning({ id: blogs.id })
    await tx.insert(readingList).values({ userId, blogId: created.id })
  })
  await flash('Blog added to your reading list.')
  revalidatePath('/blogs')
  redirect('/blogs')
}

export async function like(form: FormData) {
  const id = Number(form.get('id'))
  await db.update(blogs).set({ likes: sql`${blogs.likes} + 1` }).where(eq(blogs.id, id))
  revalidatePath('/blogs/' + id)
  revalidatePath('/blogs')
}

export async function saveBlog(blogId: number) {
  const userId = await requireUser()
  await db.insert(readingList).values({ userId, blogId }).onConflictDoNothing()
  revalidatePath('/blogs/' + blogId)
  revalidatePath('/me')
}

export async function markRead(id: number) {
  const userId = await requireUser()
  await db.update(readingList).set({ read: true }).where(and(eq(readingList.id, id), eq(readingList.userId, userId)))
  revalidatePath('/me')
}

export async function generateToken() {
  const userId = await requireUser()
  await db.update(users).set({ token: randomUUID() }).where(eq(users.id, userId))
  revalidatePath('/me')
}
