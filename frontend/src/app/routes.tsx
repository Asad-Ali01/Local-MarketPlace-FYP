
import { Route, Routes } from "react-router";
import { lazy, Suspense } from "react";
import { Spin } from "antd";

// Shared components: normal imports
import { GlobalLoader } from "@/components/shared/GlobalLoader";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import PageNotFound from "@/components/shared/PageNotFound";
import LoginReminder from "@/components/shared/LoginReminder";

// Layouts: lazy imports
const MainLayout = lazy(() => import("@/layouts/MainLayout"));
const AdminLayout = lazy(() => import("@/layouts/AdminLayout"));
const ProviderLayout = lazy(() => import("@/layouts/ProviderLayout"));
const ClientLayout = lazy(() => import("@/layouts/ClientLayout"));

// Home and authentication pages
const HomePage = lazy(() => import("@/pages/home/HomePage"));
const RegisterPage = lazy(() => import("@/pages/auth/RegisterPage"));
const LoginPage = lazy(() => import("@/pages/auth/LoginPage"));
const UnAuthorizedPage = lazy(() => import("@/components/shared/UnAuthorizedPage"));

// Admin pages
const AdminLoginPage = lazy(() => import("@/pages/admin/AdminLoginPage"));
const AdminDashboardPage = lazy(() => import("@/pages/admin/AdminDashboardPage"));
const AdminUserManagementPage = lazy(() => import("@/pages/admin/AdminUserManagementPage"));
const AdminUserEditPage = lazy(() => import("@/pages/admin/AdminUserEditPage"));
const CategoryManagement = lazy(() => import("@/pages/admin/CategoryManagement"));
const ContactInquiriesPage = lazy(() => import("@/pages/contact/ContactInquiriesPage"));

// OTP pages
const OtpSendPage = lazy(() => import("@/pages/otp/OtpSendPage"));
const OtpVerifyPage = lazy(() => import("@/pages/otp/OtpVerifyPage"));
const OtpResetPasswordPage = lazy(() => import("@/pages/otp/OtpResetPasswordPage"));

// Gig pages and components
const ProviderGigPage = lazy(() => import("@/pages/gig/ProviderCreateGigPage"));
const ProviderLandingPage = lazy(() => import("@/pages/gig/ProviderLandingPage"));
const ProviderDashboardPage = lazy(() => import("@/pages/gig/ProviderDashboardPage"));
const GetMyAllGigs = lazy(() => import("@/components/gig/GetMyAllGigs"));
const GigDetailsViewPage = lazy(() => import("@/pages/gig/GigDetailsViewPage"));
const GigListings = lazy(() => import("@/components/gig/giglisting/GigListing"));
const GigListingPage = lazy(() => import("@/pages/providerlisting/providerListingPage"));
const SearchServices = lazy(() => import("@/components/search/SearchServices"));
const HomeCategory = lazy(() => import("@/components/home/HomeCategory"));

// Client pages
const ClientDashboard = lazy(() => import("@/pages/dashboard/ClientDashboardPage"));

// Chat
const ChatPage = lazy(() => import("@/pages/chat/ChatPage"));

// Job pages
const CreateJobPage = lazy(() => import("@/pages/job/CreatejobPage"));
const OpenJobsPage = lazy(() => import("@/pages/job/OpenJobsPage"));
const JobDetailspage = lazy(() => import("@/pages/job/JobDetailspage"));
const UpdateJobPage = lazy(() => import("@/pages/job/UpdateJobPage"));
const MyJobsPage = lazy(() => import("@/pages/job/MyJobsPage"));

// Proposal pages
const SubmitProposalPage = lazy(() => import("@/pages/proposal/SubmitProposalPage"));
const ProviderProposalsPage = lazy(() => import("@/pages/proposal/ProviderProposalsPage"));
const ProviderProposalDetailsPage = lazy(() => import("@/pages/proposal/ProviderProposalDetailsPage"));
const ClientJobProposalsPage = lazy(() => import("@/pages/client/ClientJobProposalsPage"));
const ClientAllProposalsPage = lazy(() => import("@/pages/proposal/ClientProposalsPage"));

// Orders
const OrdersPage = lazy(() => import("@/pages/order/OrderListPage"));
const OrderDetailsPage = lazy(() => import("@/pages/order/OrderDetailsPage"));

// Recommendations
const JobRecommendations = lazy(() => import("@/components/recommendation/JobRecommendations"));
const GigRecommendation = lazy(() => import("@/components/recommendation/GigRecommendations"));

function AppRoutes() {
  return (
    <>
      <GlobalLoader />

      <Suspense
        fallback={
          <div className="h-screen grid place-items-center">
            <Spin size="large" />
          </div>
        }
      >
        <Routes>
          <Route path="*" element={<PageNotFound />} />

          {/* Public routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="unauthorized" element={<UnAuthorizedPage />} />
            <Route path="forgot-password" element={<OtpSendPage />} />
            <Route path="otp/send" element={<OtpSendPage />} />
            <Route path="otp/verify" element={<OtpVerifyPage />} />
            <Route path="gig/details/:gigId" element={<GigDetailsViewPage />} />
            <Route path="otp/reset-password" element={<OtpResetPasswordPage />} />

            <Route
              path="giglistings/:slug"
              element={
                <ErrorBoundary fallback={<div className="h-80">Gig Listing failed</div>}>
                  <GigListingPage />
                </ErrorBoundary>
              }
            />

            <Route
              path="search"
              element={
                <ErrorBoundary fallback={<div className="h-80">Gig Listing failed</div>}>
                  <SearchServices />
                </ErrorBoundary>
              }
            />

            <Route path="login/reminder" element={<LoginReminder />} />
          </Route>

          {/* Admin routes */}
          <Route path="admin" element={<AdminLayout />}>
            <Route path="login" element={<AdminLoginPage />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="user-management" element={<AdminUserManagementPage />} />
            <Route path="edit-user/:userId" element={<AdminUserEditPage />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="contact-inquiries" element={<ContactInquiriesPage />} />
          </Route>

          {/* Provider routes */}
          <Route path="provider" element={<ProviderLayout />}>
            <Route index element={<ProviderLandingPage />} />
            <Route path="dashboard" element={<ProviderDashboardPage />} />
            <Route path="create-gig" element={<ProviderGigPage />} />
            <Route path="gigs" element={<GetMyAllGigs />} />

            <Route path="gig/details/:gigId" element={<GigDetailsViewPage />} />

            <Route
              path="messages/:conversationId?"
              element={
                <ErrorBoundary fallback={<div className="h-80">Chat loading failed</div>}>
                  <ChatPage />
                </ErrorBoundary>
              }
            />

            <Route path="gig/:gigId/recommendations" element={<GigRecommendation />} />

            <Route path="jobs/:jobId" element={<JobDetailspage />} />
            <Route path="jobs/:jobId/edit" element={<UpdateJobPage />} />
            <Route path="jobs/:jobId/proposal" element={<SubmitProposalPage />} />

            <Route
              path="jobs"
              element={
                <ErrorBoundary fallback={<div className="h-80">Jobs Listing failed</div>}>
                  <OpenJobsPage />
                </ErrorBoundary>
              }
            />

            <Route path="proposals" element={<ProviderProposalsPage />} />
            <Route
              path="proposals/:proposalId"
              element={<ProviderProposalDetailsPage role="provider" />}
            />
            <Route path="orders" element={<OrdersPage role="provider" />} />
            <Route path="orders/:orderId" element={<OrderDetailsPage role="provider" />} />
          </Route>

          {/* Client routes */}
          <Route path="client" element={<ClientLayout />}>
            <Route path="dashboard" element={<ClientDashboard />} />
            <Route path="jobs" element={<MyJobsPage />} />
            <Route path="jobs/:jobId" element={<JobDetailspage />} />
            <Route path="jobs/:jobId/proposals" element={<ClientJobProposalsPage />} />
            <Route path="orders" element={<OrdersPage role="client" />} />
            <Route path="orders/:orderId" element={<OrderDetailsPage role="client" />} />
            <Route path="proposals" element={<ClientAllProposalsPage />} />
            <Route path="gig/details/:gigId" element={<GigDetailsViewPage />} />

            <Route
              path="proposals/:proposalId"
              element={<ProviderProposalDetailsPage role="client" />}
            />

            <Route path="job/:jobId/recommendations" element={<JobRecommendations />} />

            <Route path="messages">
              <Route
                index
                element={
                  <ErrorBoundary fallback={<div className="h-80">Chat loading failed</div>}>
                    <ChatPage />
                  </ErrorBoundary>
                }
              />

              <Route
                path="new"
                element={
                  <ErrorBoundary fallback={<div className="h-80">Chat loading failed</div>}>
                    <ChatPage />
                  </ErrorBoundary>
                }
              />

              <Route
                path=":conversationId"
                element={
                  <ErrorBoundary fallback={<div className="h-80">Chat loading failed</div>}>
                    <ChatPage />
                  </ErrorBoundary>
                }
              />
            </Route>

            <Route path="categories" element={<HomeCategory isClientLogin={true} />} />
            <Route path="jobs/create" element={<CreateJobPage />} />
            <Route path="jobs/update/:jobId" element={<UpdateJobPage />} />

            <Route
              path="giglistings/:slug"
              element={
                <ErrorBoundary fallback={<div className="h-80">Provider Listing failed</div>}>
                  <GigListings />
                </ErrorBoundary>
              }
            />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}

export default AppRoutes;
