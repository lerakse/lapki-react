import { useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { createPet } from '@/lib/api';

const EMPTY_FORM = { name: '', species: 'cat', age: '', description: '' };

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Укажите кличку питомца';
  else if (form.name.trim().length > 50) errors.name = 'Кличка не длиннее 50 символов';
  if (form.age.trim() === '' || !Number.isFinite(Number(form.age)) || Number(form.age) < 0 || Number(form.age) > 30) {
    errors.age = 'Укажите возраст от 0 до 30 лет';
  }
  if (!form.description.trim()) errors.description = 'Добавьте краткое описание';
  else if (form.description.trim().length > 300) errors.description = 'Описание не длиннее 300 символов';
  return errors;
}

function AddPetForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const fields = useRef({});

  const handleChange = (field) => (event) => {
    setForm({ ...form, [field]: event.target.value });
    setErrors((previous) => ({ ...previous, [field]: '' }));
    if (status !== 'loading') {
      setStatus('idle');
      setMessage('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'loading') return;
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus('error');
      setMessage('Проверьте заполнение полей анкеты');
      fields.current[Object.keys(nextErrors)[0]]?.focus();
      return;
    }
    setStatus('loading');
    setMessage('');

    try {
      const pet = await createPet({ ...form, name: form.name.trim(), description: form.description.trim(), age: Number(form.age) });
      setStatus('success');
      setMessage(`Анкета питомца «${pet.name}» добавлена`);
      setForm(EMPTY_FORM);
    } catch (error) {
      setStatus('error');
      setMessage(error.message);
    }
  };

  return (
    <Card component="form" aria-label="Добавление питомца" onSubmit={handleSubmit} noValidate aria-busy={status === 'loading'}>
      <CardContent>
        <Stack spacing={2}>
          <TextField
            id="pet-name"
            label="Кличка"
            required
            inputRef={(input) => { fields.current.name = input; }}
            value={form.name}
            onChange={handleChange('name')}
            error={Boolean(errors.name)}
            helperText={errors.name || 'Не более 50 символов'}
            fullWidth
          />
          <TextField
            id="pet-species"
            label="Вид"
            select
            value={form.species}
            onChange={handleChange('species')}
            SelectProps={{ native: true }}
            fullWidth
          >
            <option value="cat">Кошка</option>
            <option value="dog">Собака</option>
          </TextField>
          <TextField
            id="pet-age"
            label="Возраст"
            type="number"
            required
            inputRef={(input) => { fields.current.age = input; }}
            value={form.age}
            onChange={handleChange('age')}
            inputProps={{ min: 0, max: 30, step: 'any' }}
            error={Boolean(errors.age)}
            helperText={errors.age || 'От 0 до 30 лет'}
            fullWidth
          />
          <TextField
            id="pet-description"
            label="Описание"
            required
            inputRef={(input) => { fields.current.description = input; }}
            value={form.description}
            onChange={handleChange('description')}
            error={Boolean(errors.description)}
            helperText={errors.description || 'Не более 300 символов'}
            multiline
            minRows={3}
            fullWidth
          />

          <Box role="status" aria-atomic="true">
            {status === 'loading' && 'Сохраняем анкету…'}
            {status === 'success' && <Alert severity="success" role="presentation">{message}</Alert>}
          </Box>
          <Box role="alert" aria-atomic="true">
            {status === 'error' && <Alert severity="error" role="presentation">{message}</Alert>}
          </Box>

          <Button type="submit" variant="contained" aria-disabled={status === 'loading'} sx={{ alignSelf: 'flex-start' }}>
            Сохранить анкету
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default AddPetForm;
