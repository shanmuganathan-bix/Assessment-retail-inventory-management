import {
    Box,
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
    Tooltip,
    Divider,
} from '@mui/material';

import {
    DashboardOutlined,
    Inventory2Outlined,
    WarehouseOutlined,
    SwapHorizOutlined,
    HistoryOutlined,
    ShoppingCartOutlined,
    AssessmentOutlined,
    BarChartOutlined,
} from '@mui/icons-material';

import { NavLink, useLocation } from 'react-router-dom';

import { useAppSelector } from '../../redux/hooks';
import { MENU_ITEMS } from '../../utils/constants';
import { getAccessibleMenuItems } from '../../utils/permissions';

interface SidebarProps {
    mobileOpen: boolean;
    onClose: () => void;
    collapsed: boolean;
}

const SIDEBAR_WIDTH = 260;
const COLLAPSED_WIDTH = 76;

const iconMap: Record<string, React.ReactElement> = {
    dashboard: <DashboardOutlined />,
    products: <Inventory2Outlined />,
    inventory: <WarehouseOutlined />,
    transfer: <SwapHorizOutlined />,
    history: <HistoryOutlined />,
    orders: <ShoppingCartOutlined />,
    'stock-report': <AssessmentOutlined />,
    'order-report': <BarChartOutlined />,
};

function Sidebar({
    mobileOpen,
    onClose,
    collapsed,
}: SidebarProps) {
    const location = useLocation();

    const user = useAppSelector((state) => state.auth.user);

    const accessibleItems = user
        ? getAccessibleMenuItems(user.role, MENU_ITEMS)
        : [];

    const drawerContent = (
        <Box
            sx={{
                height: '100%',
                backgroundColor: '#182b52',
                color: '#ffffff',
                overflowX: 'hidden',
            }}
        >
            <Toolbar
                sx={{
                    minHeight: '72px !important',
                    px: 2,
                    justifyContent: collapsed ? 'center' : 'flex-start',
                }}
            >
                <Inventory2Outlined
                    sx={{ fontSize: 30, color: '#ffffff' }}
                />

                {!collapsed && (
                    <Typography
                        variant="h6"
                        fontWeight={700}
                        sx={{ ml: 1.5, whiteSpace: 'nowrap' }}
                    >
                        Assessment Retail
                    </Typography>
                )}
            </Toolbar>

            <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)' }} />

            <Box sx={{ px: 1.5, py: 2 }}>
                {!collapsed && (
                    <Typography
                        variant="caption"
                        sx={{
                            color: '#9eacc6',
                            px: 1.5,
                            display: 'block',
                            mb: 1,
                        }}
                    >
                        MAIN MENU
                    </Typography>
                )}

                <List disablePadding>
                    {accessibleItems.map((item) => {
                        const isActive =
                            location.pathname === item.path ||
                            (item.path !== '/dashboard' &&
                                location.pathname.startsWith(`${item.path}/`));

                        return (
                            <Tooltip
                                key={item.path}
                                title={collapsed ? item.label : ''}
                                placement="right"
                            >
                                <ListItemButton
                                    component={NavLink}
                                    to={item.path}
                                    onClick={onClose}
                                    selected={isActive}
                                    sx={{
                                        minHeight: 46,
                                        mb: 0.5,
                                        borderRadius: 2,
                                        color: '#d2dced',
                                        justifyContent: collapsed
                                            ? 'center'
                                            : 'flex-start',
                                        px: collapsed ? 1 : 2,

                                        '& .MuiListItemIcon-root': {
                                            color: 'inherit',
                                            minWidth: collapsed ? 0 : 38,
                                        },

                                        '&.Mui-selected': {
                                            backgroundColor: '#ffffff',
                                            color: '#182b52',
                                            fontWeight: 700,
                                        },

                                        '&.Mui-selected:hover': {
                                            backgroundColor: '#e9edf5',
                                        },

                                        '&:hover': {
                                            backgroundColor: 'rgba(255,255,255,0.10)',
                                        },
                                    }}
                                >
                                    <ListItemIcon>
                                        {iconMap[item.icon] ?? <Inventory2Outlined />}
                                    </ListItemIcon>

                                    {!collapsed && (
                                        <ListItemText
                                            primary={item.label}
                                            primaryTypographyProps={{
                                                fontSize: 13,
                                                fontWeight: isActive ? 700 : 500,
                                                whiteSpace: 'nowrap',
                                            }}
                                        />
                                    )}
                                </ListItemButton>
                            </Tooltip>
                        );
                    })}
                </List>
            </Box>

            {!collapsed && (
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: 16,
                        left: 20,
                        color: '#9eacc6',
                    }}
                >
                    <Typography variant="caption">
                        Inventory Management System
                    </Typography>
                </Box>
            )}
        </Box>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <Drawer
                variant="permanent"
                sx={{
                    display: { xs: 'none', md: 'block' },
                    width: collapsed ? COLLAPSED_WIDTH : SIDEBAR_WIDTH,
                    flexShrink: 0,

                    '& .MuiDrawer-paper': {
                        width: collapsed ? COLLAPSED_WIDTH : SIDEBAR_WIDTH,
                        boxSizing: 'border-box',
                        border: 'none',
                        transition: 'width 0.2s ease',
                    },
                }}
            >
                {drawerContent}
            </Drawer>

            {/* Mobile sidebar */}
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={onClose}
                ModalProps={{
                    keepMounted: true,
                }}
                sx={{
                    display: { xs: 'block', md: 'none' },

                    '& .MuiDrawer-paper': {
                        width: SIDEBAR_WIDTH,
                        boxSizing: 'border-box',
                        border: 'none',
                    },
                }}
            >
                {drawerContent}
            </Drawer>
        </>
    );
}

export default Sidebar;