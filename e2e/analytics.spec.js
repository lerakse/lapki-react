import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const summary = {
  total: 5,
  urgent: 2,
  bySpecies: [
    { species: 'cat', total: 3, urgent: 2, averageAge: 4 },
    { species: 'dog', total: 2, urgent: 0, averageAge: 3.75 },
  ],
};

test('показывает сводку и подсказки для мыши и клавиатуры', async ({ page }) => {
  await page.route('**/api/analytics/summary', (route) => route.fulfill({ json: summary }));
  await page.goto('/');
  const link = page.getByRole('navigation').getByRole('link', { name: 'Статистика' });
  await link.click();
  await expect(link).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'Статистика приюта' })).toBeVisible();

  const cats = page.getByRole('img', { name: 'Кошки, всего анкет: 3' });
  await cats.hover();
  await expect(page.getByRole('tooltip')).toHaveText('Обычные: 1 · Срочные: 2');
  await page.mouse.move(0, 0);
  await expect(page.getByRole('tooltip')).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(cats).toBeFocused();
  await expect(page.getByRole('tooltip')).toHaveText('Обычные: 1 · Срочные: 2');
  await expect(page.getByRole('row', { name: 'Собаки 2 0 3,8' })).toBeVisible();
});

test('даёт повторить запрос и показывает пустую статистику', async ({ page }) => {
  await page.route('**/api/analytics/summary', (route) => route.fulfill({ status: 500 }), { times: 1 });
  await page.goto('/analytics');
  const main = page.getByRole('main');
  await expect(main.getByRole('alert')).toContainText('Не удалось загрузить статистику');

  await page.route('**/api/analytics/summary', (route) => route.fulfill({
    json: { total: 0, urgent: 0, bySpecies: summary.bySpecies.map(({ species }) => ({ species, total: 0, urgent: 0, averageAge: null })) },
  }));
  await page.getByRole('button', { name: 'Повторить' }).click();
  await expect(main.getByRole('status')).toHaveText('В базе пока нет анкет питомцев.');
  await expect(page.getByRole('heading', { name: 'Анкеты по видам питомцев' })).toHaveCount(0);
});

test('диаграмма и навигация доступны на мобильном экране', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/analytics/summary', (route) => route.fulfill({ json: summary }));
  await page.goto('/analytics');
  await expect(page.getByRole('table', { name: 'Данные по видам питомцев' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Статистика' })).toHaveAttribute('aria-current', 'page');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
