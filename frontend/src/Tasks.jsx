import { useCallback, useEffect, useState } from 'react'
import { Calendar, LogOut, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import { api } from './api.js'

const STATUS = { a_faire: 'À faire', en_cours: 'En cours', terminee: 'Terminée' }
const PRIORITY = { basse: 'Basse', moyenne: 'Moyenne', haute: 'Haute' }
const COLORS = { basse: 'border-slate-400', moyenne: 'border-amber-500', haute: 'border-red-600' }
const EMPTY = { title: '', description: '', priority: 'moyenne', due_date: '' }

const options = (list) =>
  Object.entries(list).map(([value, label]) => <option key={value} value={value}>{label}</option>)

export default function Tasks({ onLogout }) {
  const [tasks, setTasks] = useState([])
  const [filters, setFilters] = useState({ status: '', priority: '', q: '' })
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setTasks(await api('/tasks?' + new URLSearchParams(filters)))
    } catch (err) {
      setError(err.message)
    }
  }, [filters])

  useEffect(() => { load() }, [load])

  async function run(action) {
    setError('')
    try {
      await action()
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const reset = () => { setForm(EMPTY); setEditId(null) }
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const filter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value })

  function save(e) {
    e.preventDefault()
    run(async () => {
      const body = { ...form, due_date: form.due_date || null }
      await api(editId ? `/tasks/${editId}` : '/tasks', editId ? 'PUT' : 'POST', body)
      reset()
    })
  }

  function edit(t) {
    setEditId(t.id)
    setForm({ title: t.title, description: t.description || '', priority: t.priority, due_date: t.due_date || '' })
    window.scrollTo(0, 0)
  }

  function remove(t) {
    if (window.confirm(`Supprimer « ${t.title} » ?`)) {
      run(async () => {
        await api(`/tasks/${t.id}`, 'DELETE')
        if (editId === t.id) reset()
      })
    }
  }

  async function logout() {
    await api('/logout', 'POST').catch(() => {})
    onLogout()
  }

  return (
    <div className="flex flex-col gap-4">
      <button className="btn-light self-end" onClick={logout}><LogOut size={18} /> Se déconnecter</button>

      <form className="card" onSubmit={save}>
        <h2 className="text-xl font-semibold">{editId ? 'Modifier la tâche' : 'Nouvelle tâche'}</h2>
        <input className="input" name="title" placeholder="Titre" value={form.title} onChange={change} required maxLength="150" />
        <textarea className="input" name="description" placeholder="Description" value={form.description} onChange={change} maxLength="2000" />
        <div className="grid gap-2 sm:grid-cols-2">
          <select className="input" name="priority" aria-label="Priorité" value={form.priority} onChange={change}>{options(PRIORITY)}</select>
          <input className="input" name="due_date" type="date" aria-label="Échéance" value={form.due_date} onChange={change} />
        </div>
        <button className="btn">{editId ? <Save size={18} /> : <Plus size={18} />}{editId ? 'Enregistrer' : 'Ajouter'}</button>
        {editId && <button type="button" className="btn-light" onClick={reset}>Annuler</button>}
      </form>

      {error && <p className="text-red-700" role="alert">{error}</p>}

      <div className="grid gap-2 sm:grid-cols-3">
        <input className="input" name="q" placeholder="Rechercher un titre" value={filters.q} onChange={filter} />
        <select className="input" name="status" aria-label="Filtrer par statut" value={filters.status} onChange={filter}>
          <option value="">Tous les statuts</option>{options(STATUS)}
        </select>
        <select className="input" name="priority" aria-label="Filtrer par priorité" value={filters.priority} onChange={filter}>
          <option value="">Toutes les priorités</option>{options(PRIORITY)}
        </select>
      </div>

      {tasks.length === 0 && <p>Aucune tâche à afficher.</p>}
      <ul className="flex flex-col gap-3">
        {tasks.map((t) => (
          <li key={t.id} className={`card border-l-4 break-words ${COLORS[t.priority]}`}>
            <h3 className="font-semibold">{t.title}</h3>
            {t.description && <p>{t.description}</p>}
            <small className="flex flex-wrap items-center gap-2">
              Priorité : {PRIORITY[t.priority]}
              {t.due_date && <><Calendar size={14} /> {t.due_date}</>}
            </small>
            <div className="flex flex-wrap gap-2">
              <select className="input sm:w-40" aria-label="Statut" value={t.status}
                onChange={(e) => run(() => api(`/tasks/${t.id}/status`, 'PATCH', { status: e.target.value }))}>
                {options(STATUS)}
              </select>
              <button className="btn" onClick={() => edit(t)}><Pencil size={16} /> Modifier</button>
              <button className="btn bg-red-700 hover:bg-red-800" onClick={() => remove(t)}><Trash2 size={16} /> Supprimer</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}