import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema'

const cache = globalThis as typeof globalThis & { pool?: ReturnType<typeof postgres> }
const client = cache.pool ?? postgres(process.env.DATABASE_URL!, {
  prepare: false, max: 4, idle_timeout: 15,
})
if (process.env.NODE_ENV !== 'production') cache.pool = client
export const db = drizzle(client, { schema })
