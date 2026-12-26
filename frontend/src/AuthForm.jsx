import { useState } from 'react'
import { LogIn, UserPlus } from 'lucide-react'
import { api } from './api.js'

export default function AuthForm({ onLogin }) {
  const [register, setRegister] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    const data = Object.fromEntries(new FormData(e.target))
    try {
      const res = await api(register ? '/register' : '/login', 'POST', data)
      onLogin(res.token)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form className="card mx-auto max-w-sm" onSubmit={submit}>
      <h2 className="text-xl font-semibold">{register ? 'Créer un compte' : 'Connexion'}</h2>
      {register && <input className="input" name="name" placeholder="Nom" required maxLength="100" />}
      <input className="input" name="email" type="email" placeholder="E-mail" required />
      <input className="input" name="password" type="password" placeholder="Mot de passe" required />
      {register && (
        <>
          <input className="input" name="password_confirmation" type="password" placeholder="Confirmer le mot de passe" required />
          <small>8 caractères minimum, avec des lettres et des chiffres.</small>
        </>
      )}
      {error && <p className="text-red-700" role="alert">{error}</p>}
      <button className="btn">
        {register ? <UserPlus size={18} /> : <LogIn size={18} />}
        {register ? 'S’inscrire' : 'Se connecter'}
      </button>
      <button type="button" className="btn-light" onClick={() => { setRegister(!register); setError('') }}>
        {register ? 'J’ai déjà un compte' : 'Créer un compte'}
      </button>
    </form>
  )
}