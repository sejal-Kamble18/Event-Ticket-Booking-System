import { Route, Routes } from "react-router-dom";
import { SiteLayout } from "./components/SiteLayout";
import {
  AccountOverviewPage,
  NotificationsPage,
  ProfileSettingsPage,
} from "./features/account/AccountPages";
import { AdminDashboardPage } from "./features/admin/AdminPages";
import { AuthPage } from "./features/auth/AuthPage";
import {
  BookingDetailsPage,
  BookingsPage,
} from "./features/bookings/BookingsPage";
import { CheckoutPage } from "./features/bookings/CheckoutPage";
import { PaymentConfirmationPage } from "./features/bookings/PaymentConfirmationPage";
import { TicketBookingPage } from "./features/bookings/TicketBookingPage";
import { EventDetailsPage } from "./features/events/EventDetailsPage";
import { EventFormPage } from "./features/organizer/EventFormPage";
import { OrganizerBookingsPage } from "./features/organizer/OrganizerBookingsPage";
import { OrganizerDashboardPage } from "./features/organizer/OrganizerDashboardPage";
import { AuthProvider } from "./lib/AuthProvider";
import { brand } from "./config/brand";
import { CategoriesPage, ExplorePage } from "./pages/DiscoveryPages";
import { LandingPage } from "./features/landing/LandingPage";
import {
  ConnectedFeature,
  ContactPage,
  HelpCentrePage,
  InformationPage,
  NotFound,
} from "./pages/StaticPages";

const pendingEmailRoutes = [
  ["/organizers/:organizerId", "Organizer profile"],
  ["/forgot-password", "Reset your password"],
  ["/reset-password", "Set a new password"],
] as const;

export function App() {
  return (
    <AuthProvider>
      <SiteLayout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/events" element={<ExplorePage />} />
          <Route path="/events/:eventId" element={<EventDetailsPage />} />
          <Route path="/events/:eventId/book" element={<TicketBookingPage />} />
          <Route path="/checkout/:bookingId" element={<CheckoutPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/categories/:categoryId" element={<ExplorePage />} />
          <Route path="/industries" element={<CategoriesPage industry />} />
          <Route path="/industries/:industryId" element={<ExplorePage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />

          <Route path="/account" element={<AccountOverviewPage />} />
          <Route path="/account/bookings" element={<BookingsPage />} />
          <Route
            path="/account/bookings/:bookingId"
            element={<BookingDetailsPage />}
          />
          <Route
            path="/account/bookings/:bookingId/confirmation"
            element={<PaymentConfirmationPage />}
          />
          <Route
            path="/account/profile"
            element={<ProfileSettingsPage title="Profile Settings" />}
          />
          <Route
            path="/account/settings"
            element={<ProfileSettingsPage title="Account Settings" />}
          />
          <Route
            path="/account/notifications"
            element={<NotificationsPage />}
          />

          <Route
            path="/organizer"
            element={<OrganizerDashboardPage view="dashboard" />}
          />
          <Route
            path="/organizer/events"
            element={<OrganizerDashboardPage view="events" />}
          />
          <Route
            path="/organizer/events/new"
            element={<EventFormPage mode="create" />}
          />
          <Route
            path="/organizer/events/:eventId"
            element={<EventFormPage mode="edit" />}
          />
          <Route
            path="/organizer/events/:eventId/edit"
            element={<EventFormPage mode="edit" />}
          />
          <Route
            path="/organizer/events/:eventId/bookings"
            element={<OrganizerBookingsPage />}
          />
          <Route
            path="/organizer/bookings"
            element={<OrganizerBookingsPage />}
          />
          <Route
            path="/organizer/analytics"
            element={<OrganizerDashboardPage view="analytics" />}
          />
          <Route
            path="/organizer/earnings"
            element={<OrganizerDashboardPage view="earnings" />}
          />
          <Route
            path="/organizer/settings"
            element={<OrganizerDashboardPage view="settings" />}
          />

          <Route
            path="/admin"
            element={<AdminDashboardPage section="overview" />}
          />
          <Route
            path="/admin/events"
            element={<AdminDashboardPage section="events" />}
          />
          <Route
            path="/admin/events/new"
            element={<EventFormPage mode="create" scope="admin" />}
          />
          <Route
            path="/admin/events/:eventId/edit"
            element={<EventFormPage mode="edit" scope="admin" />}
          />
          <Route
            path="/admin/users"
            element={<AdminDashboardPage section="users" />}
          />
          <Route
            path="/admin/bookings"
            element={<AdminDashboardPage section="bookings" />}
          />
          <Route
            path="/admin/payments"
            element={<AdminDashboardPage section="payments" />}
          />
          <Route
            path="/admin/reports"
            element={<AdminDashboardPage section="reports" />}
          />
          <Route
            path="/admin/settings"
            element={<AdminDashboardPage section="settings" />}
          />

          <Route
            path="/about"
            element={
              <InformationPage
                title="Events deserve better digital rooms."
                copy={`${brand.name} is a deliberately calm interface for real events, not fabricated discovery data.`}
              />
            }
          />
          <Route path="/help" element={<HelpCentrePage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="/pricing"
            element={
              <InformationPage
                title="Pricing details"
                copy="No platform fee schedule is configured in this application. Event and payment information shown here comes from the active event and payment services."
              />
            }
          />
          {pendingEmailRoutes.map(([path, title]) => (
            <Route
              key={path}
              path={path}
              element={<ConnectedFeature title={title} />}
            />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SiteLayout>
    </AuthProvider>
  );
}
