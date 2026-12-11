import { Navigate, Outlet } from 'react-router-dom';

import { useAppSelector } from '../redux/hooks';
import type { UserRole } from '../types/auth.types';

import { ROUTES } from '../utils/constants';
import { hasRoleAccess } from '../utils/permissions';

interface ProtectedRouteProps {
    allowedRoles?: UserRole[];
}

function ProtectedRoute({
    allowedRoles,
}: ProtectedRouteProps) {
    const { user, isAuthenticated } = useAppSelector(
        (state) => state.auth
    );

    if (!isAuthenticated || !user) {
        return (
            <Navigate
                to={ROUTES.LOGIN}
                replace
            />
        );
    }

    if (
        allowedRoles &&
        !hasRoleAccess(user.role, allowedRoles)
    ) {
        return (
            <Navigate
                to={ROUTES.DASHBOARD}
                replace
            />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;