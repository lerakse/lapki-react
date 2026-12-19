import { useEffect, useState } from 'react';
import Head from 'next/head';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import PageHeader from '@/components/PageHeader/PageHeader';
import SpeciesChart from '@/components/PetAnalytics/SpeciesChart';
import { getAnalyticsSummary } from '@/lib/api';

const speciesLabels = { cat: 'Кошки', dog: 'Собаки' };
const ageFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

export default function AnalyticsPage() {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    getAnalyticsSummary(controller.signal).then((data) => {
      if (!controller.signal.aborted) setResult({ status: 'ready', data });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ status: 'error' });
    });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setResult({ status: 'loading' });
    setAttempt((previous) => previous + 1);
  }

  const data = result.data;
  const rows = data?.bySpecies.map((row) => ({ ...row, label: speciesLabels[row.species] }));

  return (
    <>
      <Head><title>Статистика приюта — Лапки</title></Head>
      <PageHeader title="Статистика приюта" />

      {result.status === 'loading' && <Typography role="status">Загружаем статистику…</Typography>}
      {result.status === 'error' && (
        <Alert severity="error" action={<Button color="inherit" onClick={retry}>Повторить</Button>}>
          Не удалось загрузить статистику.
        </Alert>
      )}
      {data?.total === 0 && <Alert severity="info" role="status">В базе пока нет анкет питомцев.</Alert>}
      {data?.total > 0 && (
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={2}>
            {[
              ['Всего анкет', data.total, 'background.paper'],
              ['Срочных анкет', data.urgent, '#fff4e8'],
            ].map(([label, value, background]) => (
              <Card key={label} sx={{ flex: 1, bgcolor: background }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Typography variant="body2" color="text.secondary">{label}</Typography>
                  <Typography variant="h1" component="p" sx={{ mt: 0.5 }}>{value}</Typography>
                </CardContent>
              </Card>
            ))}
          </Stack>

          <Card>
            <CardContent sx={{ p: { xs: 2, md: 3 }, '&:last-child': { pb: { xs: 2, md: 3 } } }}>
              <SpeciesChart rows={rows} />
              <Divider sx={{ my: 2.5 }} />
              <Table size="small" aria-label="Данные по видам питомцев" sx={{ '& .MuiTableCell-root': { px: { xs: 0.75, sm: 2 }, py: 1 } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Вид</TableCell>
                    <TableCell align="right">Всего</TableCell>
                    <TableCell align="right">Срочные</TableCell>
                    <TableCell align="right">Средний возраст, лет</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map(({ species, label, total, urgent, averageAge }) => (
                    <TableRow key={species}>
                      <TableCell component="th" scope="row">{label}</TableCell>
                      <TableCell align="right">{total}</TableCell>
                      <TableCell align="right">{urgent}</TableCell>
                      <TableCell align="right">{averageAge === null ? '—' : ageFormat.format(averageAge)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Stack>
      )}
    </>
  );
}
