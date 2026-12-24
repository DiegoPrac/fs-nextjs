'use client'
import { useActionState } from 'react'
import { login, registerUser, createBlog, type State } from './actions'

const forms = {
  login: { action: login, label: 'Login', fields: ['username', 'password'] },
  register: { action: registerUser, label: 'Register', fields: ['username','name','password','passwordConfirm'] },
  'create-blog': { action: createBlog, label: 'Create', fields: ['title','author','url'] },
}
const labels: Record<string,string> = { username:'Username', name:'Name', password:'Password',
  passwordConfirm:'Confirm Password', title:'Title', author:'Author', url:'URL' }

export default function Editor({ kind }: { kind: keyof typeof forms }) {
  const config = forms[kind]
  const initial: State = { errors: {}, values: {} }
  const [state, submit, pending] = useActionState(config.action, initial)
  return <form action={submit} className="bg-white p-6 rounded-2xl max-w-lg grid gap-4 border border-stone-200">
    {state.errors.general && <p role="alert" data-testid="error-message">{state.errors.general}</p>}
    {config.fields.map(field => <div key={field}>
      <label htmlFor={field}>{labels[field]}</label>
      <input id={field} name={field} type={field.startsWith('password') ? 'password' : 'text'}
        defaultValue={state.values[field] ?? ''} />
      {state.errors[field] && <span role="alert" className="text-red-800" data-testid={field+'-error'}>{state.errors[field]}</span>}
    </div>)}
    <button data-testid={kind+'-button'} disabled={pending}>{config.label}</button>
  </form>
}