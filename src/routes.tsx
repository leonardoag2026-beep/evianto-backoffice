import {
  Routes as ReactRouterRoutes,
  Route as ReactRouterRoute,
} from "react-router-dom";

import GuestRoute from "./shared/components/guest-route";
import ProtectedLayout from "./shared/components/protected-layout";

import EventsManager from "./pages/events-manager/events-manager";
import LocationManager from "./pages/location-manager/location-manager";
import PerformerManager from "./pages/performer-manager/performer-manager";
import UserManager from "./pages/user-manager/user-manager";
import TaskManager from "./pages/task-manager/task-manager";
import OrdersManager from "./pages/orders-manager/orders-manager";
import BackofficeUserManager from "./pages/backoffice-user-manager/backoffice-user-manager";
import BackofficeProfilePage from "./pages/backoffice-profile/backoffice-profile";
import CustomerServicePage from "./pages/customer-service/subpages/index";
import Login from "./pages/login/login";
import EmailManager from "./pages/email-manager/email-manager";
import AdminEmailManager from "./pages/email-manager/admin-email-manager";
import AjudaInbox from "./pages/email-manager/ajuda-inbox";
import PlatformStatusPage from "./pages/platform-status/platform-status";
import AnalyticsPage from "./pages/analytics/analytics";
import AnalyticsDetailPage from "./pages/analytics/analytics-detail";
import AnalyticsErrorDetailPage from "./pages/analytics/analytics-error-detail";
import FinanceiroPage from "./pages/financeiro/financeiro";

/* Backoffice User Manager Subpages */
import BackofficeUserManagerIndex from "./pages/backoffice-user-manager/subpages/index";
import BackofficeUserCreate from "./pages/backoffice-user-manager/subpages/user-create";
import BackofficeUserEdit from "./pages/backoffice-user-manager/subpages/user-edit";

const Routes = () => {
  return (
    <ReactRouterRoutes>
      {/* Guest Routes - Only accessible when NOT logged in */}
      <ReactRouterRoute
         path="/login"
         element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
       />

      {/* Protected Routes - With Layout */}
      <ReactRouterRoute element={<ProtectedLayout />}>
        <ReactRouterRoute path="events/*" element={<EventsManager />} />
        <ReactRouterRoute path="locations/*" element={<LocationManager />} />
        <ReactRouterRoute path="performers/*" element={<PerformerManager />} />
        <ReactRouterRoute path="users/*" element={<UserManager />} />
        <ReactRouterRoute path="tasks/*" element={<TaskManager />} />
        <ReactRouterRoute path="orders/*" element={<OrdersManager />} />

        <ReactRouterRoute path="backoffice-users" element={<BackofficeUserManager />}>
          <ReactRouterRoute index element={<BackofficeUserManagerIndex />} />
          <ReactRouterRoute path="create" element={<BackofficeUserCreate />} />
          <ReactRouterRoute path=":userId/edit" element={<BackofficeUserEdit />} />
        </ReactRouterRoute>

        <ReactRouterRoute path="profile" element={<BackofficeProfilePage />} />
        <ReactRouterRoute path="customer-service" element={<CustomerServicePage />} />
        <ReactRouterRoute path="email/*" element={<EmailManager />} />
        <ReactRouterRoute path="ajuda-inbox" element={<AjudaInbox />} />
        <ReactRouterRoute path="platform-status" element={<PlatformStatusPage />} />
        <ReactRouterRoute path="financeiro" element={<FinanceiroPage />} />
        <ReactRouterRoute path="analytics/server/errors/:id" element={<AnalyticsErrorDetailPage />} />
        <ReactRouterRoute path="analytics" element={<AnalyticsPage />} />
        <ReactRouterRoute path="analytics/:platform" element={<AnalyticsDetailPage />} />
        <ReactRouterRoute path="admin/email/*" element={<AdminEmailManager />} />
        <ReactRouterRoute index element={<EventsManager />} />
      </ReactRouterRoute>
    </ReactRouterRoutes>
  );
};

export default Routes;
