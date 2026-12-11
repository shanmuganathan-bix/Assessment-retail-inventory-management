import { useState } from 'react';
import { useFormik } from 'formik';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import * as Yup from 'yup';

import {
    Alert,
    Box,
    Button,
    IconButton,
    InputAdornment,
    Paper,
    TextField,
    Typography,
    Divider,
    Stack,
} from '@mui/material';

import {
    Inventory2Outlined,
    Visibility,
    VisibilityOff,
    LockOutlined,
    EmailOutlined,
    WarehouseOutlined,
    ShoppingCartOutlined,
} from '@mui/icons-material';

import { useAppDispatch } from '../../redux/hooks';
import { loginSuccess } from '../../redux/slices/authSlice';

import type {
    User,
    LoginFormValues,
    UserRole,
} from '../../types/auth.types';

import axios from 'axios';
import api from '../../services/api';

// Temporary mock accounts.
// These will be replaced with backend authentication later.

interface DemoAccount {
    id: number;
    name: string;
    email: string;
    password: string;
    role: UserRole;
}
interface LoginResponse {
    message: string;
    user: User;
}

const demoAccounts: DemoAccount[] = [
    {
        id: 1,
        name: 'Admin User',
        email: 'admin@assessmentretail.com',
        password: 'Admin@123',
        role: 'Admin',
    },
    {
        id: 2,
        name: 'Warehouse Manager',
        email: 'warehouse@assessmentretail.com',
        password: 'Warehouse@123',
        role: 'Warehouse Manager',
    },
    {
        id: 3,
        name: 'Sales Manager',
        email: 'sales@assessmentretail.com',
        password: 'Sales@123',
        role: 'Sales Manager',
    },
];

const validationSchema = Yup.object({
    email: Yup.string()
        .email('Enter a valid email address')
        .required('Email is required'),

    password: Yup.string()
        .required('Password is required'),
});

function Login() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    const [showPassword, setShowPassword] = useState(false);
    const [loginError, setLoginError] = useState('');

    const formik = useFormik<LoginFormValues>({
        initialValues: {
            email: '',
            password: '',
        },

        validationSchema,

        onSubmit: async (values) => {
            setLoginError('');

            try {
                const response = await api.post<LoginResponse>(
                    '/auth/login',
                    {
                        email: values.email.trim(),
                        password: values.password,
                    }
                );

                const { user } = response.data;

                dispatch(loginSuccess(user));

                navigate(ROUTES.DASHBOARD, { replace: true });

            } catch (error: unknown) {
                if (axios.isAxiosError<{ error?: string; message?: string }>(error)) {
                    setLoginError(
                        error.response?.data?.error ||
                        error.response?.data?.message ||
                        'Unable to connect to the server. Please try again.'
                    );
                } else {
                    setLoginError('An unexpected error occurred. Please try again.');
                }
            }
        },
    });

    const fillDemoAccount = (account: DemoAccount) => {
        formik.setValues({
            email: account.email,
            password: account.password,
        });

        setLoginError('');
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f3f5f9',
                p: 2,
            }}
        >
            <Paper
                elevation={0}
                sx={{
                    width: '100%',
                    maxWidth: 1000,
                    minHeight: 580,
                    display: 'flex',
                    overflow: 'hidden',
                    borderRadius: 4,
                    border: '1px solid #e5e7eb',
                }}
            >
                {/* Left branding section */}

                <Box
                    sx={{
                        width: '45%',
                        background: 'linear-gradient(145deg, #182b52, #263f70)',
                        color: '#ffffff',
                        p: { xs: 3, md: 5 },
                        display: { xs: 'none', sm: 'flex' },
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                    }}
                >
                    <Box>
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Inventory2Outlined sx={{ fontSize: 34 }} />

                            <Typography variant="h5" fontWeight={700}>
                                Assessment Retail
                            </Typography>
                        </Stack>

                        <Typography
                            variant="h4"
                            fontWeight={700}
                            sx={{ mt: 10, lineHeight: 1.3 }}
                        >
                            Manage your inventory.
                            <br />
                            Simplify your business.
                        </Typography>

                        <Typography
                            sx={{
                                mt: 2,
                                color: '#d0d8e8',
                                lineHeight: 1.8,
                                maxWidth: 330,
                            }}
                        >
                            A centralized platform to manage products, warehouses,
                            inventory movements and customer orders.
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            backgroundColor: 'rgba(255,255,255,0.08)',
                            p: 3,
                            borderRadius: 3,
                        }}
                    >
                        <Stack spacing={2}>
                            <Stack direction="row" spacing={2} alignItems="center">
                                <WarehouseOutlined />
                                <Typography variant="body2">
                                    Warehouse inventory management
                                </Typography>
                            </Stack>

                            <Stack direction="row" spacing={2} alignItems="center">
                                <Inventory2Outlined />
                                <Typography variant="body2">
                                    Product and stock management
                                </Typography>
                            </Stack>

                            <Stack direction="row" spacing={2} alignItems="center">
                                <ShoppingCartOutlined />
                                <Typography variant="body2">
                                    Customer order management
                                </Typography>
                            </Stack>
                        </Stack>
                    </Box>

                    <Typography variant="caption" color="#c2cce0">
                        © 2026 Assessment Retail. All rights reserved.
                    </Typography>
                </Box>

                {/* Right login section */}

                <Box
                    sx={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        p: { xs: 3, sm: 5, md: 7 },
                    }}
                >
                    <Box sx={{ width: '100%', maxWidth: 370 }}>
                        <Box sx={{ mb: 4 }}>
                            <Box
                                sx={{
                                    display: { xs: 'flex', sm: 'none' },
                                    alignItems: 'center',
                                    gap: 1,
                                    mb: 4,
                                    color: '#263f70',
                                }}
                            >
                                <Inventory2Outlined fontSize="large" />

                                <Typography variant="h6" fontWeight={700}>
                                    Assessment Retail
                                </Typography>
                            </Box>

                            <Typography
                                variant="h4"
                                fontWeight={700}
                                color="#182b52"
                            >
                                Welcome back!
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mt: 1 }}
                            >
                                Sign in to access your account.
                            </Typography>
                        </Box>

                        {loginError && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {loginError}
                            </Alert>
                        )}

                        <Box
                            component="form"
                            onSubmit={formik.handleSubmit}
                            noValidate
                        >
                            <Stack spacing={2.5}>
                                <TextField
                                    fullWidth
                                    label="Email Address"
                                    name="email"
                                    type="email"
                                    placeholder="Enter your email"
                                    value={formik.values.email}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    error={
                                        formik.touched.email &&
                                        Boolean(formik.errors.email)
                                    }
                                    helperText={
                                        formik.touched.email && formik.errors.email
                                    }
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <EmailOutlined fontSize="small" />
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />

                                <TextField
                                    fullWidth
                                    label="Password"
                                    name="password"
                                    placeholder="Enter your password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formik.values.password}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    error={
                                        formik.touched.password &&
                                        Boolean(formik.errors.password)
                                    }
                                    helperText={
                                        formik.touched.password &&
                                        formik.errors.password
                                    }
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <LockOutlined fontSize="small" />
                                                </InputAdornment>
                                            ),

                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <IconButton
                                                        onClick={() =>
                                                            setShowPassword(!showPassword)
                                                        }
                                                        edge="end"
                                                        aria-label="Toggle password visibility"
                                                    >
                                                        {showPassword ? (
                                                            <VisibilityOff />
                                                        ) : (
                                                            <Visibility />
                                                        )}
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />

                                <Button
                                    fullWidth
                                    type="submit"
                                    variant="contained"
                                    disabled={formik.isSubmitting}
                                    sx={{
                                        py: 1.4,
                                        mt: 1,
                                        borderRadius: 2,
                                        backgroundColor: '#263f70',
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        fontSize: 16,
                                        '&:hover': {
                                            backgroundColor: '#182b52',
                                        },
                                    }}
                                >
                                    Sign In
                                </Button>
                            </Stack>
                        </Box>

                        <Divider sx={{ my: 3 }}>
                            <Typography variant="caption" color="text.secondary">
                                DEMO ACCOUNTS
                            </Typography>
                        </Divider>

                        <Stack spacing={1}>
                            {demoAccounts.map((account) => (
                                <Button
                                    key={account.id}
                                    variant="outlined"
                                    color="inherit"
                                    onClick={() => fillDemoAccount(account)}
                                    sx={{
                                        justifyContent: 'space-between',
                                        textTransform: 'none',
                                        borderColor: '#e0e4ec',
                                        color: '#344054',
                                        py: 1,
                                    }}
                                >
                                    <Typography variant="body2">
                                        {account.role}
                                    </Typography>

                                    <Typography
                                        variant="caption"
                                        color="primary"
                                    >
                                        Use account
                                    </Typography>
                                </Button>
                            ))}
                        </Stack>
                    </Box>
                </Box>
            </Paper>
        </Box>
    );
}

export default Login;