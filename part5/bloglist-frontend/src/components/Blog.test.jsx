import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

const blog = {
  title: 'Component testing is done with react-testing-library',
  author: 'Mingyuan Hou',
  url: 'https://example.com',
  likes: 5,
  user: { username: 'houmy', name: 'Mingyuan Hou' },
}

test('renders title and author, but not url or likes by default', () => {
  render(<Blog blog={blog} />)
  expect(screen.getByText(/Component testing is done with react-testing-library/)).toBeDefined()
  expect(screen.getByText(/Mingyuan Hou/)).toBeDefined()
  expect(screen.queryByText('https://example.com')).toBeNull()
  expect(screen.queryByText(/likes 5/)).toBeNull()
})

test('shows url and likes when view button is clicked', async () => {
  const user = userEvent.setup()
  render(<Blog blog={blog} />)
  await user.click(screen.getByText('view'))
  expect(screen.getByText('https://example.com')).toBeDefined()
  expect(screen.getByText(/likes 5/)).toBeDefined()
})

test('like button calls event handler twice when clicked twice', async () => {
  const user = userEvent.setup()
  const mockHandler = vi.fn()
  render(<Blog blog={blog} updateBlog={mockHandler} />)
  await user.click(screen.getByText('view'))
  const likeButton = screen.getByText('like')
  await user.click(likeButton)
  await user.click(likeButton)
  expect(mockHandler.mock.calls).toHaveLength(2)
})
