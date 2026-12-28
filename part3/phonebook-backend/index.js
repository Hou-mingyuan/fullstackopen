require('dotenv').config()
const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const mongoose = require('mongoose')
const Person = require('./models/person')

const app = express()

app.use(cors())
app.use(express.static('dist'))
app.use(express.json())

morgan.token('body', request => JSON.stringify(request.body))
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :body'))

const url = process.env.MONGODB_URI
let persons = [
  { id: '1', name: 'Arto Hellas', number: '040-123456' },
  { id: '2', name: 'Ada Lovelace', number: '39-44-5323523' },
  { id: '3', name: 'Dan Abramov', number: '12-43-234345' },
  { id: '4', name: 'Mary Poppendieck', number: '39-23-6423122' },
]

if (url) {
  mongoose.set('strictQuery', false)
  mongoose.connect(url).then(() => console.log('connected to MongoDB'))
}

const useDb = () => Boolean(url)

app.get('/api/persons', (request, response, next) => {
  if (useDb()) {
    Person.find({}).then(persons => response.json(persons)).catch(next)
  } else {
    response.json(persons)
  }
})

app.get('/info', (request, response, next) => {
  const count = countValue => {
    response.send(
      `<p>Phonebook has info for ${countValue} people</p><p>${new Date()}</p>`
    )
  }
  if (useDb()) {
    Person.countDocuments({}).then(count).catch(next)
  } else {
    count(persons.length)
  }
})

app.get('/api/persons/:id', (request, response, next) => {
  if (useDb()) {
    Person.findById(request.params.id)
      .then(person => {
        if (person) response.json(person)
        else response.status(404).end()
      })
      .catch(next)
  } else {
    const person = persons.find(p => p.id === request.params.id)
    if (person) response.json(person)
    else response.status(404).end()
  }
})

app.delete('/api/persons/:id', (request, response, next) => {
  if (useDb()) {
    Person.findByIdAndDelete(request.params.id)
      .then(() => response.status(204).end())
      .catch(next)
  } else {
    persons = persons.filter(p => p.id !== request.params.id)
    response.status(204).end()
  }
})

app.post('/api/persons', (request, response, next) => {
  const body = request.body
  if (!body.name) {
    return response.status(400).json({ error: 'name missing' })
  }
  if (!body.number) {
    return response.status(400).json({ error: 'number missing' })
  }

  if (useDb()) {
    Person.findOne({ name: body.name })
      .then(existing => {
        if (existing) {
          return response.status(400).json({ error: 'name must be unique' })
        }
        const person = new Person({ name: body.name, number: body.number })
        return person.save().then(saved => response.json(saved))
      })
      .catch(next)
  } else {
    if (persons.some(p => p.name === body.name)) {
      return response.status(400).json({ error: 'name must be unique' })
    }
    const person = {
      id: String(Math.floor(Math.random() * 100000)),
      name: body.name,
      number: body.number,
    }
    persons = persons.concat(person)
    response.json(person)
  }
})

app.put('/api/persons/:id', (request, response, next) => {
  const { name, number } = request.body
  if (useDb()) {
    Person.findByIdAndUpdate(
      request.params.id,
      { name, number },
      { new: true, runValidators: true, context: 'query' }
    )
      .then(updated => response.json(updated))
      .catch(next)
  } else {
    const person = persons.find(p => p.id === request.params.id)
    if (!person) return response.status(404).end()
    person.number = number
    response.json(person)
  }
})

const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}
app.use(unknownEndpoint)

const errorHandler = (error, request, response, next) => {
  console.error(error.message)
  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } else if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }
  next(error)
}
app.use(errorHandler)

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
