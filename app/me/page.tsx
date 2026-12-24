import { db } from '@/db'
import { users, blogs, readingList } from '@/db/schema'
import { requireUser } from '@/auth'
import { eq, desc } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { generateToken, markRead } from '../actions'

export default async function Me() {
  const id = await requireUser()
  const user = await db.query.users.findFirst({ where: eq(users.id, id),
    columns: { name: true, username: true, token: true } })
  if (!user) redirect('/login')
  const shelf = await db.select({ id: readingList.id, read: readingList.read, blogId: blogs.id, title: blogs.title })
    .from(readingList).innerJoin(blogs, eq(blogs.id, readingList.blogId))
    .where(eq(readingList.userId, id)).orderBy(desc(readingList.id))
  return <div data-testid="user-profile">
    <h1 data-testid="user-name">{user.name}</h1>
    <p data-testid="user-username">@{user.username}</p>
    <section data-testid="reading-list-section">
      <h2>Reading list</h2>
      {!shelf.length && <p data-testid="empty-reading-list">Your reading list is empty.</p>}
      {[false, true].map(read => {
        const group = read ? 'read' : 'unread'
        const rows = shelf.filter(r => r.read === read)
        return <div key={group} data-testid={group+'-section'}>
          <h3 className="font-bold capitalize">{group}</h3>
          {!rows.length && <p data-testid={'no-'+group+'-blogs'}>No {group} blogs.</p>}
          <ul>{rows.map(r => <li className="flex flex-wrap justify-between gap-2" key={r.id}>
            <Link href={'/blogs/' + r.blogId}>{r.title}</Link>
            {!read && <form action={markRead.bind(null, r.id)}>
              <button data-testid={'mark-read-'+r.id}>Mark as read</button>
            </form>}
          </li>)}</ul>
        </div>
      })}
    </section>
    <section data-testid="api-token-section">
      <h2>API token</h2>
      {user.token ? <p data-testid="token-display"><code data-testid="api-token">{user.token}</code></p>
        : <p data-testid="no-token-message">No token generated yet.</p>}
      <form action={generateToken}><button data-testid="generate-token-button">
        {user.token ? 'Regenerate token' : 'Generate token'}
      </button></form>
    </section>
  </div>
}