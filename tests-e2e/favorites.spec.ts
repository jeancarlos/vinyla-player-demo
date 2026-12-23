import { test, expect } from './test'

test('plays a preview, favourites it and keeps it after a reload', async ({ page }) => {
  await page.goto('/artists/892')
  await page.getByRole('button', { name: 'Play Yellow' }).focus()
  await page.keyboard.press('Enter')

  const pause = page.getByRole('button', { name: 'Pause' })
  await expect(pause).toBeVisible()

  await page.getByRole('button', { name: 'Add to Vinyla List' }).click()
  await expect(page.getByRole('button', { name: 'Remove from Vinyla List' })).toBeVisible()

  const stored = await page.evaluate(() => localStorage.getItem('spoter_favorites_v2'))
  expect(stored).toContain('Yellow')

  await page.goto('/favorites')
  await expect(page.getByText('Yellow').first()).toBeVisible()
  await page.reload()
  await expect(page.getByText('Yellow').first()).toBeVisible()
  await expect(page.getByText('No favorites yet')).toHaveCount(0)

  await page.getByRole('button', { name: 'Edit note for Yellow' }).click()
  await page.getByRole('textbox', { name: 'Personal note' }).fill('road trip')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('textbox', { name: 'Personal note' })).toHaveCount(0)
  expect(await page.evaluate(() => localStorage.getItem('spoter_favorites_v2'))).toContain('road trip')

  await page.getByRole('button', { name: 'Remove', exact: true }).click()
  await expect(page.getByText('Yellow')).toHaveCount(0)
  await expect(page.getByText('No favorites yet')).toBeVisible()
  await page.reload()
  await expect(page.getByText('No favorites yet')).toBeVisible()
})

test('opens the add form on demand and saves a song with a note', async ({ page }) => {
  await page.goto('/favorites')
  await expect(page.getByText('No favorites yet')).toBeVisible()
  const search = page.getByRole('combobox', { name: 'Song' })
  await expect(search).toHaveCount(0)
  await page.getByRole('button', { name: 'Add favorite', exact: true }).click()
  const submit = page.getByRole('button', { name: 'Add to favorites' })
  await expect(submit).toBeDisabled()
  await search.fill('Fix You')
  await page.getByRole('option', { name: /Fix You/ }).first().click()
  await page.getByRole('textbox', { name: 'Personal note' }).fill('on repeat')
  await submit.click()
  await expect(submit).toHaveCount(0)
  await page.reload()
  await page.getByRole('button', { name: 'Edit note for Fix You' }).click()
  await expect(page.getByRole('textbox', { name: 'Personal note' })).toHaveValue('on repeat')
})
