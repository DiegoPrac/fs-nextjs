import { db } from '@/db'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import BlogList from '@/app/BlogList'

export default async function Reader({ params }: { params: Promise<{ username:string }> }) {
  const { username } = await params
  const user = await db.query.users.findFirst({
    where: eq(users.username, username), columns: { name: true }, with: { blogs: true },
  })
  if (!user) notFound()
  return <><h1>{user.name}</h1><BlogList items={user.blogs} /></>
}