'use client'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
const NoticeContext = createContext('')

function Banner() {
  const text = useContext(NoticeContext)
  return text ? <div data-testid="notification" role="status" className="rounded-xl bg-teal-900 text-white px-5 py-3 mb-5">{text}</div> : null
}

export default function Notice({ message, children }: { message: string, children: ReactNode }) {
  const [shown, show] = useState(Boolean(message))
  useEffect(() => {
    if (!message) return
    document.cookie = 'notice=; Max-Age=0; Path=/'
    const timeout = setTimeout(() => show(false), 4500)
    return () => clearTimeout(timeout)
  }, [message])
  return <NoticeContext.Provider value={shown ? message : ''}><Banner />{children}</NoticeContext.Provider>
}