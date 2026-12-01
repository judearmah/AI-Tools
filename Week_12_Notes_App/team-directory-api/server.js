import express from 'express'
import cors from 'cors'

const app = express()
const PORT = process.env.PORT || 4001

app.use(cors())
app.use(express.json())

let nextId = 5

const people = [
  { id: 1, name: 'Ama Mensah', role: 'designer', available: true },
  { id: 2, name: 'Kwame Boateng', role: 'developer', available: true },
  { id: 3, name: 'Efua Osei', role: 'designer', available: false },
  { id: 4, name: 'Kofi Asante', role: 'product manager', available: true },
]

app.get('/people', (req, res) => {
  const { available, role } = req.query
  let result = people

  if (available === 'true') {
    result = result.filter((person) => person.available === true)
  } else if (available === 'false') {
    result = result.filter((person) => person.available === false)
  }

  if (typeof role === 'string' && role.trim() !== '') {
    const targetRole = role.trim().toLowerCase()
    result = result.filter((person) => person.role.toLowerCase() === targetRole)
  }

  res.json(result)
})

app.get('/people/:id', (req, res) => {
  const id = Number(req.params.id)
  const person = people.find((item) => item.id === id)
  if (!person) {
    return res.status(404).json({ error: 'Person not found' })
  }
  res.json(person)
})

app.post('/people', (req, res) => {
  const { name, role, available = true } = req.body ?? {}

  if (typeof name !== 'string' || name.trim() === '' || typeof role !== 'string' || role.trim() === '') {
    return res.status(400).json({ error: 'Both name and role are required.' })
  }

  const newPerson = {
    id: nextId++,
    name: name.trim(),
    role: role.trim(),
    available: Boolean(available),
  }

  people.push(newPerson)
  res.status(201).json(newPerson)
})

app.patch('/people/:id', (req, res) => {
  const id = Number(req.params.id)
  const person = people.find((item) => item.id === id)
  if (!person) {
    return res.status(404).json({ error: 'Person not found' })
  }

  const { name, role, available } = req.body ?? {}

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Name cannot be empty.' })
    }
    person.name = name.trim()
  }

  if (role !== undefined) {
    if (typeof role !== 'string' || role.trim() === '') {
      return res.status(400).json({ error: 'Role cannot be empty.' })
    }
    person.role = role.trim()
  }

  if (available !== undefined) {
    person.available = Boolean(available)
  }

  res.json(person)
})

app.delete('/people/:id', (req, res) => {
  const id = Number(req.params.id)
  const index = people.findIndex((item) => item.id === id)
  if (index === -1) {
    return res.status(404).json({ error: 'Person not found' })
  }

  people.splice(index, 1)
  res.status(204).send()
})

app.listen(PORT, () => {
  console.log(`team-directory-api running on http://localhost:${PORT}`)
})
