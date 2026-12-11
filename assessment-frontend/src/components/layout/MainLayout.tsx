import { useState } from 'react';

import {
    Box,
    useMediaQuery,
    useTheme,
} from '@mui/material';

import { Outlet } from 'react-router-dom';

import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';

const SIDEBAR_WIDTH = 260;
const COLLAPSED_WIDTH = 76;

function MainLayout() {
    const theme = useTheme();

    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [mobileOpen, setMobileOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);

    const sidebarWidth = collapsed
        ? COLLAPSED_WIDTH
        : SIDEBAR_WIDTH;

    const handleCollapse = () => {
        setCollapsed((previous) => !previous);
    };

    const handleMobileMenu = () => {
        setMobileOpen((previous) => !previous);
    };

    const closeMobileMenu = () => {
        setMobileOpen(false);
    };

    return (
        <Box
            sx={{
                display: 'flex',
                minHeight: '100vh',
                backgroundColor: '#f5f6fa',
            }}
        >
            <Sidebar
                mobileOpen={mobileOpen}
                onClose={closeMobileMenu}
                collapsed={isMobile ? false : collapsed}
            />

            <Header
                onMenuClick={handleMobileMenu}
                onCollapseClick={handleCollapse}
                collapsed={collapsed}
                sidebarWidth={isMobile ? 0 : sidebarWidth}
            />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    minHeight: '100vh',
                    pt: '88px',
                    px: { xs: 2, sm: 3 },
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                <Box sx={{ flexGrow: 1, pb: 3 }}>
                    <Outlet />
                </Box>

                <Footer />
            </Box>
        </Box>
    );
}

export default MainLayout;