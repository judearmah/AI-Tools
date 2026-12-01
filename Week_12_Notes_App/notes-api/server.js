import express from 'express'
import cors from 'cors'

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

let nextId = 4

const notes = [
  {
    id: 1,
    title: 'Plan the week',
    body: 'Lectures Monday to Thursday, coding practice every evening, and a long study block on Saturday morning.',
    pinned: true,
    category: 'general',
  },
  {
    id: 2,
    title: 'Express routes',
    body: 'Remember GET, POST, PATCH, and DELETE status codes: 200, 201, 204, 400, and 404.',
    pinned: true,
    category: 'study',
  },
  {
    id: 3,
    title: 'Workout schedule',
    body: 'Three strength sessions this week and a short walk on rest days.',
    pinned: false,
    category: 'personal',
  },
]

app.get('/notes', (req, res) => {
  const { pinned, q } = req.query
  let result = notes

  if (pinned === 'true') {
    result = result.filter((note) => note.pinned === true)
  } else if (pinned === 'false') {
    result = result.filter((note) => note.pinned === false)
  }

  if (typeof q === 'string' && q.trim() !== '') {
    const query = q.trim().toLowerCase()
    result = result.filter(
      (note) =>
        note.title.toLowerCase().includes(query) ||
        note.body.toLowerCase().includes(query) ||
        (note.category && note.category.toLowerCase().includes(query)),
    )
  }

  res.json(result)
})

app.get('/notes/:id', (req, res) => {
  const id = Number(req.params.id)
  const note = notes.find((item) => item.id === id)
  if (!note) {
    return res.status(404).json({ error: 'Note not found' })
  }
  res.json(note)
})

app.post('/notes', (req, res) => {
  const { title, body = '', pinned = false, category } = req.body ?? {}

  if (typeof title !== 'string' || title.trim().length < 3) {
    return res.status(400).json({ error: 'Title is required and must be at least 3 characters.' })
  }

  const newNote = {
    id: nextId++,
    title: title.trim(),
    body: typeof body === 'string' ? body.trim() : '',
    pinned: Boolean(pinned),
    ...(typeof category === 'string' && category.trim() !== '' ? { category: category.trim() } : {}),
  }

  notes.push(newNote)
  res.status(201).json(newNote)
})

app.patch('/notes/:id', (req, res) => {
  const id = Number(req.params.id)
  const note = notes.find((item) => item.id === id)
  if (!note) {
    return res.status(404).json({ error: 'Note not found' })
  }

  const { title, body, pinned, category } = req.body ?? {}

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length < 3) {
      return res.status(400).json({ error: 'Title must be at least 3 characters.' })
    }
    note.title = title.trim()
  }

  if (body !== undefined) {
    note.body = typeof body === 'string' ? body.trim() : String(body)
  }

  if (pinned !== undefined) {
    note.pinned = Boolean(pinned)
  }

  if (category !== undefined && typeof category === 'string' && category.trim() !== '') {
    note.category = category.trim()
  }

  res.json(note)
})

app.delete('/notes/:id', (req, res) => {
  const id = Number(req.params.id)
  const index = notes.findIndex((item) => item.id === id)
  if (index === -1) {
    return res.status(404).json({ error: 'Note not found' })
  }

  notes.splice(index, 1)
  res.status(204).send()
})

app.listen(PORT, () => {
  console.log(`notes-api running on http://localhost:${PORT}`)
})
