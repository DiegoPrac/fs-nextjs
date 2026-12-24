import Markdown from 'react-markdown'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const content = readFileSync(join(process.cwd(), 'home.md'), 'utf8')
export default function Home() {
  return <article className="md:p-12 bg-teal-50"><Markdown>{content}</Markdown></article>
}