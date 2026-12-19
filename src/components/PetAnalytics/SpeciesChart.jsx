import { Fragment } from 'react';
import PropTypes from 'prop-types';
import { scaleLinear } from 'd3-scale';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

const regularStyle = { bgcolor: '#326b24' };
const urgentStyle = {
  bgcolor: '#a75015',
  backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 4px, #ffffff38 4px 6px)',
};

function SpeciesChart({ rows }) {
  const maxTotal = Math.max(1, ...rows.map(({ total }) => total));
  const tickCount = Math.min(4, maxTotal);
  const x = scaleLinear().domain([0, maxTotal]).nice(tickCount).range([0, 100]);
  const ticks = x.ticks(tickCount);

  return (
    <Box component="figure" aria-labelledby="species-chart-title" sx={{ m: 0 }}>
      <Typography component="h2" variant="h2" id="species-chart-title" sx={{ mb: 1.5 }}>
        Анкеты по видам питомцев
      </Typography>
      <Stack direction="row" spacing={2.5} sx={{ mb: 2.5 }}>
        {[[regularStyle, 'Обычные'], [urgentStyle, 'Срочные']].map(([style, label]) => (
          <Stack direction="row" spacing={0.75} alignItems="center" key={label}>
            <Box aria-hidden="true" sx={{ ...style, width: 14, height: 14, borderRadius: 0.5 }} />
            <Typography variant="body2">{label}</Typography>
          </Stack>
        ))}
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'max-content minmax(0, 1fr) minmax(2ch, max-content)', columnGap: { xs: 1.5, sm: 2 }, rowGap: 1.5, alignItems: 'center' }}>
        {rows.map(({ species, label, total, urgent }) => (
          <Fragment key={species}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
            <Tooltip describeChild arrow placement="top" title={`Обычные: ${total - urgent} · Срочные: ${urgent}`}>
              <Box
                role="img"
                aria-label={`${label}, всего анкет: ${total}`}
                tabIndex={0}
                sx={{
                  position: 'relative', display: 'flex', minWidth: 0, height: 36, alignItems: 'center',
                  '&:focus-visible': { outline: '2px solid', outlineColor: 'text.primary', outlineOffset: 3 },
                }}
              >
                {ticks.map((tick) => (
                  <Box key={tick} aria-hidden="true" style={{ left: `${x(tick)}%` }} sx={{ position: 'absolute', insetBlock: 0, borderLeft: 1, borderColor: 'divider' }} />
                ))}
                <Box aria-hidden="true" sx={{ display: 'flex', width: '100%', height: 24, position: 'relative', overflow: 'hidden', borderRadius: 1 }}>
                  <Box style={{ width: `${x(total - urgent)}%` }} sx={regularStyle} />
                  <Box style={{ width: `${x(urgent)}%` }} sx={urgentStyle} />
                </Box>
              </Box>
            </Tooltip>
            <Typography aria-hidden="true" variant="body2" sx={{ textAlign: 'right', fontWeight: 700 }}>{total}</Typography>
          </Fragment>
        ))}
        <Box aria-hidden="true" sx={{ position: 'relative', gridColumn: 2, height: 20 }}>
          {ticks.map((tick) => (
            <Typography key={tick} component="span" variant="caption" color="text.secondary" style={{ left: `${x(tick)}%` }} sx={{ position: 'absolute', transform: 'translateX(-50%)' }}>
              {tick}
            </Typography>
          ))}
        </Box>
        <Typography component="figcaption" variant="caption" color="text.secondary" sx={{ gridColumn: 2, textAlign: 'center' }}>
          Количество анкет
        </Typography>
      </Box>
    </Box>
  );
}

SpeciesChart.propTypes = {
  rows: PropTypes.arrayOf(PropTypes.shape({
    species: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    total: PropTypes.number.isRequired,
    urgent: PropTypes.number.isRequired,
  })).isRequired,
};

export default SpeciesChart;
