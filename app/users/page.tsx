import { db } from '@/db'
import { users } from '@/db/schema'
import Link from 'next/link'

export const dynamic = 'force-dynamic'
export default async function Users() {
  const people = await db.select({ name: users.name, username: users.username }).from(users).orderBy(users.name)
  return <><h1>Readers</h1><ul>{people.map(person =>
    <li key={person.username}><Link href={'/users/' + person.username}>{person.name}</Link> · @{person.username}</li>
  )}</ul></>
}