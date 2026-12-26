const URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token')
  const res = await fetch(URL + path, {
    method,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new Error('Serveur injoignable. Le back-end est-il lancé ?')
  })

  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    if (res.status === 401 && token) {
      localStorage.removeItem('token')
      window.location.reload()
    }
    if (res.status === 429) throw new Error('Trop de tentatives. Patientez une minute.')
    const errors = data.errors && Object.values(data.errors).flat().join(' ')
    throw new Error(errors || data.message || 'Une erreur est survenue.')
  }
  return data
}