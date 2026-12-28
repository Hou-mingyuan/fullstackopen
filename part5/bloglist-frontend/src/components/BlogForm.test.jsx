import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('calls createBlog with right details when a new blog is created', async () => {
  const user = userEvent.setup()
  const createBlog = vi.fn()
  render(<BlogForm createBlog={createBlog} />)

  await user.type(screen.getByTestId('title'), 'Testing forms')
  await user.type(screen.getByTestId('author'), 'Mingyuan Hou')
  await user.type(screen.getByTestId('url'), 'https://example.com')
  await user.click(screen.getByText('create'))

  expect(createBlog.mock.calls).toHaveLength(1)
  expect(createBlog.mock.calls[0][0]).toEqual({
    title: 'Testing forms',
    author: 'Mingyuan Hou',
    url: 'https://example.com',
  })
})
