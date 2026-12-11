import { useState } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Box,
    Avatar,
    Menu,
    MenuItem,
    ListItemIcon,
    Divider,
} from '@mui/material';

import {
    Menu as MenuIcon,
    MenuOpen,
    NotificationsNoneOutlined,
    AccountCircleOutlined,
    LogoutOutlined,
    ExpandMore,
} from '@mui/icons-material';

import { useLocation, useNavigate } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { logout } from '../../redux/slices/authSlice';
import { ROUTES } from '../../utils/constants';

interface HeaderProps {
    onMenuClick: () => void;
    onCollapseClick: () => void;
    collapsed: boolean;
    sidebarWidth: number;
}

const pageTitles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/products': 'Products',
    '/inventory': 'Warehouse Inventory',
    '/transfer': 'Stock Transfer',
    '/history': 'Stock History',
    '/orders': 'Orders',
    '/reports/stock': 'Stock Report',
    '/reports/orders': 'Order Report',
};

function Header({
    onMenuClick,
    onCollapseClick,
    collapsed,
    sidebarWidth,
}: HeaderProps) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const user = useAppSelector((state) => state.auth.user);

    const pageTitle =
        pageTitles[location.pathname] || 'Assessment Retail';

    const handleLogout = () => {
        dispatch(logout());
        setAnchorEl(null);
        navigate(ROUTES.LOGIN, { replace: true });
    };

    const initials = user?.name
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    return (
        <AppBar
            position="fixed"
            elevation={0}
            color="inherit"
            sx={{
                width: {
                    xs: '100%',
                    md: `calc(100% - ${sidebarWidth}px)`,
                },
                ml: {
                    xs: 0,
                    md: `${sidebarWidth}px`,
                },
                borderBottom: '1px solid #e8ebf0',
                backgroundColor: '#ffffff',
                transition: 'all 0.2s ease',
            }}
        >
            <Toolbar
                sx={{
                    minHeight: '72px !important',
                    justifyContent: 'space-between',
                }}
            >
                <Box display="flex" alignItems="center" gap={1.5}>
                    <IconButton
                        onClick={onMenuClick}
                        sx={{ display: { xs: 'inline-flex', md: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>

                    <IconButton
                        onClick={onCollapseClick}
                        sx={{ display: { xs: 'none', md: 'inline-flex' } }}
                    >
                        {collapsed ? <MenuIcon /> : <MenuOpen />}
                    </IconButton>

                    <Box>
                        <Typography
                            variant="h6"
                            fontWeight={700}
                            color="#182b52"
                        >
                            {pageTitle}
                        </Typography>

                        {/* <Breadcrumbs
                            separator="/"
                            sx={{
                                '& .MuiBreadcrumbs-li': {
                                    fontSize: 11,
                                    color: '#8a94a6',
                                },
                            }}
                        >
                            <HomeOutlined sx={{ fontSize: 14 }} />

                            <Typography variant="caption">
                                {pageTitle}
                            </Typography>
                        </Breadcrumbs> */}
                    </Box>
                </Box>

                <Box display="flex" alignItems="center" gap={1}>
                    <IconButton>
                        <NotificationsNoneOutlined />
                    </IconButton>

                    <Divider
                        orientation="vertical"
                        flexItem
                        sx={{ mx: 1 }}
                    />

                    <Box
                        display="flex"
                        alignItems="center"
                        gap={1}
                        sx={{ cursor: 'pointer' }}
                        onClick={(event) => setAnchorEl(event.currentTarget)}
                    >
                        <Avatar
                            sx={{
                                width: 36,
                                height: 36,
                                backgroundColor: '#263f70',
                                fontSize: 14,
                            }}
                        >
                            {initials || 'U'}
                        </Avatar>

                        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                            <Typography
                                variant="body2"
                                fontWeight={700}
                                color="#263247"
                            >
                                {user?.name}
                            </Typography>

                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                {user?.role}
                            </Typography>
                        </Box>

                        <ExpandMore fontSize="small" />
                    </Box>

                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={() => setAnchorEl(null)}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                        }}
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'right',
                        }}
                    >
                        <MenuItem disabled>
                            <ListItemIcon>
                                <AccountCircleOutlined fontSize="small" />
                            </ListItemIcon>

                            <Box>
                                <Typography variant="body2" fontWeight={600}>
                                    {user?.name}
                                </Typography>

                                <Typography variant="caption" color="text.secondary">
                                    {user?.email}
                                </Typography>
                            </Box>
                        </MenuItem>

                        <Divider />

                        <MenuItem onClick={handleLogout}>
                            <ListItemIcon>
                                <LogoutOutlined fontSize="small" />
                            </ListItemIcon>

                            Logout
                        </MenuItem>
                    </Menu>
                </Box>
            </Toolbar>
        </AppBar>
    );
}

export default Header;