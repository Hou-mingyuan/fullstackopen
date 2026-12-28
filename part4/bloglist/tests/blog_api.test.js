const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const helper = require('./test_helper')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

describe('when there is initially some blogs saved', () => {
  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})
    const user = new User({ username: 'root', name: 'Superuser', passwordHash: 'hashed' })
    await user.save()
    const blogObjects = helper.initialBlogs.map(blog => new Blog({ ...blog, user: user._id }))
    await Promise.all(blogObjects.map(blog => blog.save()))
  })

  test('blogs are returned as json', async () => {
    await api.get('/api/blogs').expect(200).expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('a specific blog is within the returned blogs', async () => {
    const response = await api.get('/api/blogs')
    const titles = response.body.map(r => r.title)
    assert(titles.includes('Go To Statement Considered Harmful'))
  })

  test('unique identifier is named id', async () => {
    const response = await api.get('/api/blogs')
    assert(response.body[0].id)
  })

  describe('addition of a new blog', () => {
    test('fails with status code 401 if token is not provided', async () => {
      const newBlog = { title: 'async/await simplifies making async calls', author: 'Robert C. Martin', url: 'http://blog.cleancoder.com/uncle-bob/2017/03/03/TDD-Harms-Architecture.html', likes: 0 }
      await api.post('/api/blogs').send(newBlog).expect(401)
    })
  })

  describe('deletion of a blog', () => {
    test('fails with status code 401 without token', async () => {
      const blogsAtStart = await helper.blogsInDb()
      await api.delete(`/api/blogs/${blogsAtStart[0].id}`).expect(401)
    })
  })

  describe('updating a blog', () => {
    test('succeeds with status code 200', async () => {
      const blogsAtStart = await helper.blogsInDb()
      const blogToUpdate = { ...blogsAtStart[0], likes: 99 }
      await api.put(`/api/blogs/${blogToUpdate.id}`).send(blogToUpdate).expect(200)
      const blogsAtEnd = await helper.blogsInDb()
      assert.strictEqual(blogsAtEnd.find(b => b.id === blogToUpdate.id).likes, 99)
    })
  })
})

after(async () => {
  await mongoose.connection.close()
})
