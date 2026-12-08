import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../modules/auth/hooks/auth.hooks';
import MainLayout from './main-layout';

/**
 * ProtectedLayout - Combina auth check + layout + outlet para rotas aninhadas
 */
const ProtectedLayout = () => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
            }}>
                Loading...
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return (
        <MainLayout>
            <Outlet />
        </MainLayout>
    );
};

export default ProtectedLayout;
