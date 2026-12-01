import { expect, test } from '@playwright/test'
import { resetState, waitForMail } from './helpers'

test.beforeEach(async ({ page }) => {
  await resetState()
  await page.goto('/')
})

test('shows empty state', async ({ page }) => {
  await expect(page.locator('main').getByTestId('empty-state')).toBeVisible()
})

test('creates a board and manages its tasks', async ({ page }) => {
  await page.getByTestId('board-title-input').fill('Groceries')
  await page.getByTestId('create-board-button').click()

  const board = page.getByTestId('board')
  await expect(board.getByTestId('board-title')).toHaveText('Groceries')

  await board.getByTestId('task-title-input').fill('Milk')
  await board.getByTestId('add-task-button').click()
  await expect(board.getByTestId('task-title')).toHaveText('Milk')

  await board.getByTestId('toggle-task-button').click()
  await expect(board.locator('.done')).toHaveCount(1)

  await board.getByTestId('delete-task-button').click()
  await expect(board.getByTestId('task')).toHaveCount(0)
})

test('deleting a board sends an email', async ({ page }) => {
  await page.getByTestId('board-title-input').fill('Temporary')
  await page.getByTestId('create-board-button').click()
  await expect(page.getByTestId('board-title')).toHaveText('Temporary')

  await page.getByTestId('delete-board-button').click()
  await expect(page.locator('main').getByTestId('empty-state')).toBeVisible()

  const mail = await waitForMail('Board deleted: Temporary')
  expect(mail, 'mail should arrive in Mailpit').toBeDefined()
  expect(mail!.To[0].Address).toBe('e2e@example.com')
})
