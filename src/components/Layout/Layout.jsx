import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { useRouter } from 'next/router';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import PetsOutlinedIcon from '@mui/icons-material/PetsOutlined';
import BottomNav from '../BottomNav/BottomNav.jsx';
import NavTabs from '../NavTabs/NavTabs.jsx';
import FavoritesBadge from '../FavoritesBadge/FavoritesBadge.jsx';

const NAV_ITEMS = [
  { id: 'home', href: '/', label: 'Главная', icon: <HomeOutlinedIcon /> },
  { id: 'ai', href: '/ai', label: 'ИИ', icon: <AutoAwesomeOutlinedIcon />, accent: 'ai' },
  { id: 'donate', href: '/donate', label: 'Донаты', icon: <MonetizationOnOutlinedIcon /> },
  { id: 'pets', href: '/pets', label: 'Питомцы', icon: <PetsOutlinedIcon /> },
  { id: 'analytics', href: '/analytics', label: 'Статистика', icon: <BarChartOutlinedIcon /> },
];

function getSection(pathname) {
  if (pathname === '/') return 'home';
  const item = NAV_ITEMS.find((nav) => nav.href !== '/' && pathname.startsWith(nav.href));
  return item ? item.id : false;
}

function Layout({ children }) {
  const { pathname, asPath } = useRouter();
  const mainRef = useRef(null);
  const previousPath = useRef(asPath);

  useEffect(() => {
    if (previousPath.current !== asPath) {
      mainRef.current?.focus();
      previousPath.current = asPath;
    }
  }, [asPath]);
  const section = getSection(pathname);

  return (
    <>
      <Box
        component="a"
        href="#main-content"
        sx={{ position: 'fixed', top: 8, left: 8, zIndex: (theme) => theme.zIndex.tooltip + 1, p: 2, bgcolor: 'background.paper', color: 'text.primary', transform: 'translateY(-200%)', '&:focus': { transform: 'translateY(0)' } }}
      >
        Перейти к содержимому
      </Box>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{ bgcolor: 'background.default', borderBottom: 1, borderColor: 'divider' }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: { xs: 2, md: 1, lg: 2 } }}>
            <Box component={Link} href="/" sx={{ display: 'flex' }} aria-label="Лапки — на главную">
              <Box component="img" src="/logo.svg" alt="Лапки" sx={{ height: 40 }} />
            </Box>
            <Typography variant="h6" component="span" sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>
              ЛР12 Кудрявская
            </Typography>
            <NavTabs items={NAV_ITEMS} value={section} />
            <Box sx={{ flexGrow: 1 }} />
            <FavoritesBadge />
          </Toolbar>
        </Container>
      </AppBar>

      <Container ref={mainRef} id="main-content" tabIndex={-1} component="main" maxWidth="lg" sx={{ scrollMarginTop: '80px', pt: { xs: 3, md: 5 }, pb: { xs: 12, md: 6 } }}>
        {children}
      </Container>

      <BottomNav items={NAV_ITEMS} value={section} />
    </>
  );
}

Layout.propTypes = {
  children: PropTypes.node.isRequired,
};

export default Layout;
