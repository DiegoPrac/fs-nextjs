import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { users } from '@/db/schema'
import { redirect } from 'next/navigation'

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: '/login' },
  providers: [Credentials({
    credentials: { username: {}, password: { type: 'password' } },
    async authorize({ username, password }) {
      if (typeof username !== 'string' || typeof password !== 'string') return null
      const user = await db.query.users.findFirst({ where: eq(users.username, username.trim()) })
      if (!user || !(await compare(password, user.passwordHash))) return null
      return { id: String(user.id), name: user.name }
    },
  })],
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub
      return session
    },
  },
})

export async function requireUser() {
  const id = Number((await auth())?.user?.id)
  if (!id) redirect('/login')
  return id
}
