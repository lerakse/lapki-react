const assert = require('node:assert/strict');
const { test } = require('node:test');
const validatePetInput = require('../src/middleware/validatePetInput');

test('очищает текст анкеты и пропускает только поля модели', () => {
  const body = {
    name: '<strong>Пушок</strong>',
    species: 'cat',
    age: '0',
    description: '  <b>Ищет дом</b> & любит играть  ',
    story: '<p>История котёнка</p>',
    traits: ['<em>Игривый</em>', '<b></b>'],
    photo: '/pets/barsik.png',
    urgent: false,
    createdAt: '2026-01-01',
  };
  const res = { locals: {} };

  validatePetInput({ body }, res, () => {
    assert.deepEqual(res.locals.petInput, {
      name: 'Пушок',
      species: 'cat',
      age: 0,
      description: 'Ищет дом & любит играть',
      story: 'История котёнка',
      traits: ['Игривый'],
      photo: '/pets/barsik.png',
      urgent: false,
    });
  });
  assert.ok(res.locals.petInput);
});

test('возвращает ошибки полей до обращения к модели', () => {
  const body = { name: { value: 'Пушок' }, age: true, traits: ['Ласковый', 5], photo: 'file:///photo.png' };
  const res = {
    locals: {},
    status(code) {
      assert.equal(code, 400);
      return this;
    },
    json(data) {
      assert.deepEqual(Object.keys(data.errors), ['name', 'age', 'traits', 'photo']);
      return data;
    },
  };

  const result = validatePetInput({ body }, res, () => assert.fail('Ожидалась ошибка валидации'));
  assert.equal(result.message, 'Ошибка валидации');
});
