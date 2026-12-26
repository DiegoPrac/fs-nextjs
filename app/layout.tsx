import './globals.css'
import Link from 'next/link'
import { auth } from '@/auth'
import { logout } from './actions'
import Notice from './Notice'
import { cookies } from 'next/headers'

export const metadata = { title: 'Folio · Reading journal' }
export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  const message = (await cookies()).get('notice')?.value ?? ''
  return <html lang="en"><body>
    <header className="bg-white border-b border-stone-200">
      <nav className="flex flex-wrap items-center gap-4 max-w-4xl mx-auto p-5">
        <Link href="/" className="font-serif text-3xl font-bold mr-auto">Folio.</Link>
        <Link href="/">home</Link><Link href="/blogs">blogs</Link><Link href="/users">users</Link>
        {session?.user ? <>
          <Link href="/blogs/new">New blog</Link><Link href="/me">me</Link>
          <form action={logout}><button>Logout</button></form>
        </> : <><Link href="/login">login</Link><Link href="/register">register</Link></>}
      </nav>
    </header>
    <main className="mx-auto max-w-4xl px-5 py-10">
      <Notice key={message} message={message}>{children}</Notice>
    </main>
  </body></html>
}