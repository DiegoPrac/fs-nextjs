import { db } from '@/db'
import { users } from '@/db/schema'

export async function DELETE() {
  if (process.env.NODE_ENV === 'production' || process.env.ENABLE_TEST_ROUTES !== 'true')
    return Response.json({ error: 'Test routes disabled' }, { status: 403 })
  // Both dependent tables have cascading foreign keys.
  await db.delete(users)
  return Response.json({ reset: true })
}