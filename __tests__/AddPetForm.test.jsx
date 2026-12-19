import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AddPetForm from '@/components/AddPetForm/AddPetForm';
import { createPet } from '@/lib/api';

jest.mock('@/lib/api', () => ({
  createPet: jest.fn(),
}));

async function fillForm(user) {
  await user.type(screen.getByLabelText(/^Кличка/), 'Пушок');
  await user.selectOptions(screen.getByLabelText('Вид'), 'dog');
  await user.type(screen.getByLabelText(/^Возраст/), '2');
  await user.type(screen.getByLabelText(/^Описание/), 'Щенок, 2 года. Весёлый и добрый.');
}

describe('AddPetForm', () => {
  beforeEach(() => {
    createPet.mockReset();
  });

  it('отправляет данные формы и показывает сообщение об успехе', async () => {
    const user = userEvent.setup();
    createPet.mockResolvedValue({ _id: 'abc123', name: 'Пушок' });
    render(<AddPetForm />);

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Сохранить анкету' }));

    expect(createPet).toHaveBeenCalledWith({
      name: 'Пушок',
      species: 'dog',
      age: 2,
      description: 'Щенок, 2 года. Весёлый и добрый.',
    });
    expect(await screen.findByRole('status')).toHaveTextContent('Анкета питомца «Пушок» добавлена');
    expect(screen.getByLabelText(/^Кличка/)).toHaveValue('');
  });

  it('показывает ошибку, которую вернул сервер', async () => {
    const user = userEvent.setup();
    createPet.mockRejectedValue(new Error('Укажите кличку питомца'));
    render(<AddPetForm />);

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Сохранить анкету' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Укажите кличку питомца');
  });

  it('отображает кличку из ответа как текст', async () => {
    const user = userEvent.setup();
    createPet.mockResolvedValue({ name: '<strong>Пушок</strong>' });
    render(<AddPetForm />);

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Сохранить анкету' }));

    const status = await screen.findByText('Анкета питомца «<strong>Пушок</strong>» добавлена');
    expect(status.querySelector('strong')).toBeNull();
  });

  it('объясняет ошибки полей и переводит фокус к первой ошибке без запроса к API', async () => {
    const user = userEvent.setup();
    render(<AddPetForm />);
    await user.click(screen.getByRole('button', { name: 'Сохранить анкету' }));
    const name = screen.getByLabelText(/^Кличка/);
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Укажите кличку питомца');
    expect(screen.getByLabelText(/^Возраст/)).toHaveAccessibleDescription('Укажите возраст от 0 до 30 лет');
    expect(createPet).not.toHaveBeenCalled();
  });

  it('не принимает возраст вне диапазона и сохраняет допустимый нулевой возраст', async () => {
    const user = userEvent.setup();
    createPet.mockResolvedValue({ name: 'Пушок' });
    render(<AddPetForm />);
    await fillForm(user);
    const age = screen.getByLabelText(/^Возраст/);
    await user.clear(age);
    await user.type(age, '31');
    await user.click(screen.getByRole('button', { name: 'Сохранить анкету' }));
    expect(age).toHaveFocus();
    expect(createPet).not.toHaveBeenCalled();
    await user.clear(age);
    await user.type(age, '0');
    await user.click(screen.getByRole('button', { name: 'Сохранить анкету' }));
    expect(createPet).toHaveBeenCalledWith(expect.objectContaining({ age: 0 }));
  });
});
