import { Navigate } from 'react-router-dom';
import { useAuth } from '../../modules/auth/hooks/auth.hooks';

interface GuestRouteProps {
  children: React.ReactNode;
}

/**
 * GuestRoute - Redirects authenticated users to home
 * Only allows access to unauthenticated users
 */
const GuestRoute = ({ children }: GuestRouteProps) => {
  const { isAuthenticated, isLoading } = useAuth();

  // Show nothing while checking auth status
  if (isLoading) {
    return null;
  }

  // If user is authenticated, redirect to home
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // User is not authenticated, allow access
  return <>{children}</>;
};

export default GuestRoute;
