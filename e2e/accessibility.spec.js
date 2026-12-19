import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const width of [1280, 390]) {
  for (const route of ['/', '/pets', '/pets/1', '/pets/new', '/ai', '/donate']) {
    test(`axe ${width}px ${route}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test('клавиатура: пропуск меню, избранное, переход по ссылке и фокус после перехода', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Перейти к содержимому' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  const favorite = page.locator('main button').first();
  await expect(favorite).toBeFocused();
  await expect(favorite).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Space');
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Смотреть анкету: Барсик' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pets\/1$/);
  await expect(page.getByRole('main')).toBeFocused();
});

test('все ссылки настольного меню доступны Tab и Shift+Tab', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  for (const name of ['Главная', 'ИИ', 'Донаты', 'Питомцы', 'Статистика']) {
    await page.keyboard.press('Tab');
    await expect(nav.getByRole('link', { name, exact: true })).toBeFocused();
  }
  await page.keyboard.press('Shift+Tab');
  await expect(nav.getByRole('link', { name: 'Питомцы' })).toBeFocused();
});

test('форма заполняется и отправляется только с клавиатуры', async ({ page }) => {
  let sent;
  await page.route('**/api/pets', async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ status: 201, json: { ...sent, _id: 'test-pet' } });
  });
  await page.goto('/pets/new');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Кличка', { exact: false })).toBeFocused();
  await page.keyboard.type('Пушок');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('combobox', { name: 'Вид' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.type('1');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Добрый пёс ищет дом');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('form').getByRole('status')).toContainText('Анкета питомца «Пушок» добавлена');
  expect(sent).toEqual({ name: 'Пушок', species: 'cat', age: 2, description: 'Добрый пёс ищет дом' });
  await expect(page.getByRole('button', { name: 'Сохранить анкету' })).toBeFocused();
});

test('ошибки доступны по описанию и не нарушают разметку', async ({ page }) => {
  await page.goto('/pets/new');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: 'Сохранить анкету' }).focus();
  await page.keyboard.press('Enter');
  const name = page.getByLabel('Кличка', { exact: false });
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toHaveAccessibleDescription('Укажите кличку питомца');
  await expect(page.getByRole('form').getByRole('alert')).toContainText('Проверьте заполнение полей');
  await expect(page.getByLabel('Возраст', { exact: false })).toHaveAccessibleDescription('Укажите возраст от 0 до 30 лет');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('мобильное меню имеет ссылки и обозначает текущий раздел', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const pets = page.getByRole('navigation').getByRole('link', { name: 'Питомцы' });
  await pets.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/pets$/);
  await expect(pets).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('main')).toBeFocused();
});
