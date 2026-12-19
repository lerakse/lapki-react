const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const petRoutes = require('./routes/petRoutes');
const getAnalyticsSummary = require('./controllers/analyticsController');

const app = express();

app.set('json escape', true);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      scriptSrc: ["'self'"],
      scriptSrcAttr: ["'none'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
    },
  },
  xFrameOptions: { action: 'deny' },
}));
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ name: 'Lapki API', endpoints: ['/api/pets', '/api/analytics/summary'] });
});

app.use('/api/pets', petRoutes);
app.get('/api/analytics/summary', getAnalyticsSummary);

app.use((req, res) => {
  res.status(404).json({ message: `Маршрут ${req.method} ${req.originalUrl} не найден` });
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Некорректный JSON в теле запроса' });
  }

  console.error(error);
  return res.status(500).json({ message: 'Ошибка сервера' });
});

module.exports = app;
