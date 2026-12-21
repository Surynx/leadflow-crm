import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { AppLayout } from '@/components/AppLayout';
import { LoginPage } from '@/pages/LoginPage';
import { LeadsPage } from '@/pages/LeadsPage';
import { LeadDetailsPage } from '@/pages/LeadDetailsPage';
import { FollowUpsPage } from '@/pages/FollowUpsPage';
import { WebsitesPage } from '@/pages/WebsitesPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';
import { APP_ROUTES } from '@/constants/routes';
import { ROLES } from '@/constants/roles';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path={APP_ROUTES.LOGIN} element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path={APP_ROUTES.DASHBOARD} element={<PlaceholderPage title="Dashboard" />} />
                <Route path={APP_ROUTES.LEADS} element={<LeadsPage />} />
                <Route path={APP_ROUTES.LEAD_DETAILS} element={<LeadDetailsPage />} />
                <Route path={APP_ROUTES.FOLLOW_UPS} element={<FollowUpsPage />} />

                <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
                  <Route path={APP_ROUTES.WEBSITES} element={<WebsitesPage />} />
                  <Route
                    path={APP_ROUTES.USERS}
                    element={<PlaceholderPage title="User Management" />}
                  />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to={APP_ROUTES.DASHBOARD} replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
