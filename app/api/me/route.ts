import { db } from '@/db'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(request: Request) {
  const token = /^Bearer (\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1]
  const user = token && await db.query.users.findFirst({
    columns: { id: true, name: true, username: true }, where: eq(users.token, token),
  })
  return user ? Response.json(user, { headers: { 'Cache-Control': 'no-store' } })
    : Response.json({ error: 'Invalid or missing token' }, { status: 401 })
}