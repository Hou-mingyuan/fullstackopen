const _ = require('lodash')

const dummy = () => 1

const totalLikes = blogs => blogs.reduce((sum, blog) => sum + blog.likes, 0)

const favoriteBlog = blogs => {
  if (blogs.length === 0) return undefined
  const favorite = blogs.reduce((max, blog) => (blog.likes > max.likes ? blog : max), blogs[0])
  return { title: favorite.title, author: favorite.author, likes: favorite.likes }
}

const mostBlogs = blogs => {
  if (blogs.length === 0) return undefined
  const counts = _.countBy(blogs, 'author')
  const author = _.maxBy(Object.keys(counts), a => counts[a])
  return { author, blogs: counts[author] }
}

const mostLikes = blogs => {
  if (blogs.length === 0) return undefined
  const grouped = _.groupBy(blogs, 'author')
  const likesByAuthor = _.mapValues(grouped, authorBlogs => _.sumBy(authorBlogs, 'likes'))
  const author = _.maxBy(Object.keys(likesByAuthor), a => likesByAuthor[a])
  return { author, likes: likesByAuthor[author] }
}

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes }
