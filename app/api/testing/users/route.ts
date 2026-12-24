import { db } from '@/db'
import { users } from '@/db/schema'
import { hash } from 'bcryptjs'

export async function POST(request: Request) {
  if (process.env.NODE_ENV === 'production' || process.env.ENABLE_TEST_ROUTES !== 'true')
    return Response.json({ error: 'Test routes disabled' }, { status: 403 })
  const { username, name, password } = await request.json()
  if (![username, name, password].every(v => typeof v === 'string' && v.length))
    return Response.json({ error: 'Missing fields' }, { status: 400 })
  const [user] = await db.insert(users).values({ username, name, passwordHash: await hash(password, 10) })
    .returning({ id: users.id, name: users.name, username: users.username })
  return Response.json(user, { status: 201 })
}