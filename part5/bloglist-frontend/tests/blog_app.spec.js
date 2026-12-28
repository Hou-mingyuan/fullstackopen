const { test, expect, beforeEach, describe } = require('@playwright/test')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: { name: 'Mingyuan Hou', username: 'houmy', password: 'sekret' },
    })
    await page.goto('http://localhost:5173')
  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('blogs')).toBeVisible()
    await expect(page.getByTestId('username')).toBeVisible()
    await expect(page.getByTestId('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await page.getByTestId('username').fill('houmy')
      await page.getByTestId('password').fill('sekret')
      await page.getByRole('button', { name: 'login' }).click()
      await expect(page.getByText('Mingyuan Hou logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await page.getByTestId('username').fill('houmy')
      await page.getByTestId('password').fill('wrong')
      await page.getByRole('button', { name: 'login' }).click()
      const errorDiv = page.locator('.error')
      await expect(errorDiv).toContainText('wrong username or password')
      await expect(errorDiv).toHaveCSS('border-style', 'solid')
      await expect(errorDiv).toHaveCSS('color', 'rgb(255, 0, 0)')
      await expect(page.getByText('Mingyuan Hou logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await page.getByTestId('username').fill('houmy')
      await page.getByTestId('password').fill('sekret')
      await page.getByRole('button', { name: 'login' }).click()
    })

    test('a new blog can be created', async ({ page }) => {
      await page.getByRole('button', { name: 'new blog' }).click()
      await page.getByTestId('title').fill('a blog created by playwright')
      await page.getByTestId('author').fill('Mingyuan Hou')
      await page.getByTestId('url').fill('https://example.com')
      await page.getByRole('button', { name: 'create' }).click()
      await expect(page.getByText('a blog created by playwright Mingyuan Hou')).toBeVisible()
    })

    describe('and a blog exists', () => {
      beforeEach(async ({ page }) => {
        await page.getByRole('button', { name: 'new blog' }).click()
        await page.getByTestId('title').fill('another blog by playwright')
        await page.getByTestId('author').fill('Mingyuan Hou')
        await page.getByTestId('url').fill('https://example.com')
        await page.getByRole('button', { name: 'create' }).click()
        await expect(page.getByText('another blog by playwright Mingyuan Hou')).toBeVisible()
      })

      test('blog can be liked', async ({ page }) => {
        await page.getByRole('button', { name: 'view' }).click()
        await expect(page.getByText('likes 0')).toBeVisible()
        await page.getByRole('button', { name: 'like' }).click()
        await expect(page.getByText('likes 1')).toBeVisible()
      })

      test('blog can be deleted by its creator', async ({ page }) => {
        page.on('dialog', dialog => dialog.accept())
        await page.getByRole('button', { name: 'view' }).click()
        await page.getByRole('button', { name: 'remove' }).click()
        await expect(page.getByText('another blog by playwright Mingyuan Hou')).not.toBeVisible()
      })

      test('only creator sees the remove button', async ({ page, request }) => {
        await request.post('http://localhost:3003/api/users', {
          data: { name: 'Other User', username: 'other', password: 'sekret' },
        })
        await page.getByRole('button', { name: 'logout' }).click()
        await page.getByTestId('username').fill('other')
        await page.getByTestId('password').fill('sekret')
        await page.getByRole('button', { name: 'login' }).click()
        await page.getByRole('button', { name: 'view' }).click()
        await expect(page.getByRole('button', { name: 'remove' })).not.toBeVisible()
      })
    })

    test('blogs are arranged in descending order by likes', async ({ page }) => {
      const createBlog = async (title, likes) => {
        await page.getByRole('button', { name: 'new blog' }).click()
        await page.getByTestId('title').fill(title)
        await page.getByTestId('author').fill('Mingyuan Hou')
        await page.getByTestId('url').fill('https://example.com')
        await page.getByRole('button', { name: 'create' }).click()
        await expect(page.getByText(`${title} Mingyuan Hou`)).toBeVisible()
        const blogDiv = page.locator('.blog', { hasText: title })
        await blogDiv.getByRole('button', { name: 'view' }).click()
        for (let i = 0; i < likes; i++) {
          await blogDiv.getByRole('button', { name: 'like' }).click()
          await expect(blogDiv.getByText(`likes ${i + 1}`)).toBeVisible()
        }
        await blogDiv.getByRole('button', { name: 'hide' }).click()
      }

      await createBlog('least liked blog', 1)
      await createBlog('most liked blog', 3)
      await createBlog('middle liked blog', 2)

      const blogTitles = await page.locator('.blog').allTextContents()
      expect(blogTitles[0]).toContain('most liked blog')
      expect(blogTitles[1]).toContain('middle liked blog')
      expect(blogTitles[2]).toContain('least liked blog')
    })
  })
})
