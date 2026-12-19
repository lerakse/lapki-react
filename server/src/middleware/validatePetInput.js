const sanitizeHtml = require('sanitize-html');
const { decodeHTML } = require('entities');

function cleanText(value) {
  if (typeof value !== 'string') return undefined;

  return decodeHTML(sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {},
  })).trim();
}

function readAge(value) {
  if (typeof value === 'string' && value.trim()) value = Number(value);
  return Number.isFinite(value) ? value : undefined;
}

function readTraits(value) {
  if (!Array.isArray(value) || !value.every((trait) => typeof trait === 'string')) return undefined;
  return value.map(cleanText).filter(Boolean);
}

function readPhoto(value) {
  if (value === null) return null;
  if (typeof value !== 'string') return undefined;

  const photo = value.trim();
  if (!photo) return null;
  if (/[\s\p{Cc}\\<>]/u.test(photo)) return undefined;
  if (photo.startsWith('/') && !photo.startsWith('//')) return photo;
  if (!/^https?:\/\//i.test(photo) || !URL.canParse(photo)) return undefined;

  const url = new URL(photo);
  return url.username || url.password ? undefined : url.href;
}

const fields = {
  name: [cleanText, 'Кличка должна быть строкой'],
  species: [(value) => typeof value === 'string' ? value : undefined, 'Вид питомца: cat или dog'],
  age: [readAge, 'Возраст должен быть числом'],
  description: [cleanText, 'Описание должно быть строкой'],
  story: [cleanText, 'История должна быть строкой'],
  traits: [readTraits, 'Особенности должны быть массивом строк'],
  photo: [readPhoto, 'Укажите локальный путь или HTTP(S)-адрес фотографии'],
  urgent: [(value) => typeof value === 'boolean' ? value : undefined, 'Признак срочности должен быть логическим'],
};

function validatePetInput(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ message: 'Тело запроса должно быть объектом JSON' });
  }

  const petInput = {};
  const errors = {};

  for (const [field, [read, message]] of Object.entries(fields)) {
    if (!Object.hasOwn(body, field)) continue;

    const value = read(body[field]);
    if (value === undefined) errors[field] = message;
    else petInput[field] = value;
  }

  if (Object.keys(errors).length) {
    return res.status(400).json({ message: 'Ошибка валидации', errors });
  }

  res.locals.petInput = petInput;
  return next();
}

module.exports = validatePetInput;
