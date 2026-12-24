import { db } from '@/db'
import { blogs } from '@/db/schema'
import { desc, ilike } from 'drizzle-orm'
import BlogList from '../BlogList'

export default async function Blogs({ searchParams }: { searchParams: Promise<{filter?:string}> }) {
  const { filter = '' } = await searchParams
  const items = await db.select().from(blogs).where(ilike(blogs.title, '%' + filter + '%'))
    .orderBy(desc(blogs.likes), desc(blogs.id))
  return <><h1>Blogs</h1>
    <form action="/blogs" className="flex gap-2 mb-5">
      <input aria-label="Filter by title" name="filter" data-testid="filter-input" placeholder="Find a title" defaultValue={filter} />
      <button data-testid="search-button">Search</button>
    </form>
    <BlogList items={items} />
  </>
}