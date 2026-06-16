import { useEffect, useState } from 'react'
import './App.css'

const API_URL = 'https://jsonplaceholder.typicode.com/users'

function App() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '' })
  const [editingId, setEditingId] = useState(null)
  const [status, setStatus] = useState('')

  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await fetch(API_URL)
        if (!response.ok) {
          throw new Error('Unable to fetch users')
        }
        const data = await response.json()
        setUsers(data)
      } catch (fetchError) {
        setError(fetchError.message)
      } finally {
        setLoading(false)
      }
    }

    loadUsers()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmedName = form.name.trim()
    const trimmedEmail = form.email.trim()

    if (!trimmedName || !trimmedEmail) {
      setStatus('Please enter both name and email.')
      return
    }

    if (editingId !== null) {
      try {
        const response = await fetch(`${API_URL}/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: trimmedName, email: trimmedEmail }),
        })
        if (!response.ok) {
          throw new Error('Unable to update record')
        }

        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user.id === editingId ? { ...user, name: trimmedName, email: trimmedEmail } : user,
          ),
        )
        setStatus('Record updated successfully.')
        setEditingId(null)
        setForm({ name: '', email: '' })
      } catch (updateError) {
        setStatus(updateError.message)
      }
      return
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmedName, email: trimmedEmail }),
      })
      if (!response.ok) {
        throw new Error('Unable to create record')
      }
      const newUser = await response.json()
      setUsers((prevUsers) => [...prevUsers, { ...newUser, name: trimmedName, email: trimmedEmail }])
      setStatus('New record added successfully.')
      setForm({ name: '', email: '' })
    } catch (createError) {
      setStatus(createError.message)
    }
  }

  const handleEdit = (user) => {
    setEditingId(user.id)
    setForm({ name: user.name, email: user.email })
    setStatus('')
  }

  const handleCancel = () => {
    setEditingId(null)
    setForm({ name: '', email: '' })
    setStatus('Edit canceled.')
  }

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        throw new Error('Unable to delete record')
      }
      setUsers((prevUsers) => prevUsers.filter((user) => user.id !== id))
      setStatus('Record deleted successfully.')
      if (editingId === id) {
        setEditingId(null)
        setForm({ name: '', email: '' })
      }
    } catch (deleteError) {
      setStatus(deleteError.message)
    }
  }

  return (
    <main className="app-shell">
      <header className="hero-panel">
        <div>
          <p className="eyebrow">Task 15 — CRUD Operation</p>
          <h1>User Management</h1>
          <p className="subtitle">
            Fetch user data from a public API, then create, edit, and delete records in a responsive table.
          </p>
        </div>
      </header>

      <section className="card card-form">
        <div className="card-heading">
          <h2>{editingId !== null ? 'Edit User' : 'Add New User'}</h2>
          <span className="badge">API Integration</span>
        </div>

        <form className="user-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              type="text"
              name="name"
              placeholder="Enter name"
              value={form.name}
              onChange={handleChange}
            />
          </label>

          <label>
            Email
            <input
              type="email"
              name="email"
              placeholder="Enter email"
              value={form.email}
              onChange={handleChange}
            />
          </label>

          <div className="form-actions">
            <button type="submit" className="button primary">
              {editingId !== null ? 'Update User' : 'Add User'}
            </button>
            {editingId !== null && (
              <button type="button" className="button secondary" onClick={handleCancel}>
                Cancel
              </button>
            )}
          </div>
        </form>

        {status && <div className="status-message">{status}</div>}
      </section>

      <section className="card card-table">
        <div className="card-heading">
          <h2>User List</h2>
          <span className="badge">Read / Update / Delete</span>
        </div>

        {loading ? (
          <p className="info-text">Loading users...</p>
        ) : error ? (
          <p className="error-text">{error}</p>
        ) : (
          <div className="table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th className="actions-column">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td className="actions-column">
                      <button className="action-button edit" onClick={() => handleEdit(user)}>
                        Edit
                      </button>
                      <button className="action-button delete" onClick={() => handleDelete(user.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {users.length === 0 && <p className="info-text">No users available.</p>}
          </div>
        )}
      </section>
    </main>
  )
}

export default App
