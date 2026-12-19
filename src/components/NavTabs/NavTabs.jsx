import PropTypes from 'prop-types';
import Link from 'next/link';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

function NavTabs({ items, value }) {
  return (
    <Stack component="nav" aria-label="Основная навигация" direction="row" sx={{ display: { xs: 'none', md: 'flex' }, ml: { md: 0, lg: 2 } }}>
      {items.map((item) => (
        <Button
          key={item.id}
          component={Link}
          href={item.href}
          startIcon={item.icon}
          aria-current={value === item.id ? 'page' : undefined}
          sx={{ minHeight: 64, color: 'text.primary', borderBottom: 3, borderColor: value === item.id ? 'primary.dark' : 'transparent', borderRadius: 0 }}
        >
          {item.label}
        </Button>
      ))}
    </Stack>
  );
}

NavTabs.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      href: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      icon: PropTypes.node.isRequired,
    }),
  ).isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.oneOf([false])]).isRequired,
};

export default NavTabs;
