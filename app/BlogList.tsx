import Link from 'next/link'
import type { blogs } from '@/db/schema'

export default function BlogList({ items }: { items: (typeof blogs.$inferSelect)[] }) {
  return <ul data-testid="blogs-list">
    {!items.length && <li>No blogs found.</li>}
    {items.map(item => <li key={item.id} className="flex flex-wrap gap-3 justify-between">
      <div><Link href={'/blogs/' + item.id} className="text-xl font-semibold wrap-anywhere">{item.title}</Link>
        <div className="text-stone-600">{item.author}</div></div>
      <span className="text-teal-800">{item.likes} likes</span>
    </li>)}
  </ul>
}