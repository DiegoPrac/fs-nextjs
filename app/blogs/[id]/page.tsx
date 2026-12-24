import { db } from '@/db'
import { blogs, readingList } from '@/db/schema'
import { and, eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import { auth } from '@/auth'
import { like, saveBlog } from '@/app/actions'

export default async function Detail({ params }: { params: Promise<{ id:string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) notFound()
  const blog = await db.query.blogs.findFirst({ where: eq(blogs.id, id) })
  if (!blog) notFound()
  const user = Number((await auth())?.user?.id)
  const saved = user && await db.query.readingList.findFirst({
    where: and(eq(readingList.userId, user), eq(readingList.blogId, id)),
  })
  return <article data-testid="blog-detail">
    <h1 data-testid="blog-title">{blog.title}</h1>
    <p data-testid="blog-author">By {blog.author}</p>
    <p><a href={blog.url} rel="noreferrer">{blog.url}</a></p>
    <form action={like} className="flex gap-4 items-center">
      <input type="hidden" name="id" value={id} />
      {blog.likes} likes <button>Like</button>
    </form>
    {user > 0 && user !== blog.userId && !saved &&
      <form action={saveBlog.bind(null, id)} className="mt-4">
        <button data-testid="add-to-reading-list-button">Add to reading list</button>
      </form>}
    {saved && <p className="mt-4">On your reading list</p>}
  </article>
}