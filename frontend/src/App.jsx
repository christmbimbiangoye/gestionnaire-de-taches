import { useState } from 'react'
import { ListTodo } from 'lucide-react'
import AuthForm from './AuthForm.jsx'
import Tasks from './Tasks.jsx'

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))

  const login = (value) => {
    localStorage.setItem('token', value)
    setToken(value)
  }
  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
  }

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="mb-4 flex items-center justify-center gap-2 text-3xl font-bold text-blue-700">
         REGISTRE DES TACHES
      </h1>
      {token ? <Tasks onLogout={logout} /> : <AuthForm onLogin={login} />}
    </main>
  )
}