import { Route, Routes } from 'react-router';
import { lazy, Suspense } from 'react';
const HomePage = lazy(() => import('../pages/home/HomePage'));
const MainLayout = lazy(() => import('../layouts/MainLayout'));
import { Spin } from 'antd';
import RegisterPage from '../pages/auth/RegisterPage';
import { GlobalLoader } from '@/components/shared/GlobalLoader';
import LoginPage from '@/pages/auth/LoginPage';
import AdminLoginPage from '@/pages/admin/AdminLoginPage';
import UnAuthorizedPage from '@/components/shared/UnAuthorizedPage';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminUserManagementPage from '@/pages/admin/AdminUserManagementPage';
import AdminUserEditPage from '@/pages/admin/AdminUserEditPage';
import AdminLayout from '@/layouts/AdminLayout';
import ProviderGigPage from '@/pages/gig/ProviderCreateGigPage';
import PageNotFound from '@/components/shared/PageNotFound';
import OtpSendPage from '@/pages/otp/OtpSendPage';
import OtpVerifyPage from '@/pages/otp/OtpVerifyPage';
import OtpResetPasswordPage from '@/pages/otp/OtpResetPasswordPage';
import ProviderLayout from '@/layouts/ProviderLayout';
import ProviderLandingPage from '@/pages/gig/ProviderLandingPage';
import ProviderDashboardPage from '@/pages/gig/ProviderDashboardPage';
import CategoryManagement from '@/pages/admin/CategoryManagement';
import GetMyAllGigs from '@/components/gig/GetMyAllGigs';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import GigDetailsViewPage from '@/pages/gig/GigDetailsViewPage';
import ClientLayout from '@/layouts/ClientLayout';
import ClientDashboard from '@/pages/dashboard/ClientDashboardPage';
import LoginReminder from '@/components/shared/LoginReminder';
import GigListings from '@/components/gig/giglisting/GigListing';
import HomeCategory from '@/components/home/HomeCategory';
import ChatPage from '@/pages/chat/ChatPage';
import GigListingPage from '@/pages/providerlisting/providerListingPage';
import SearchServices from '@/components/search/SearchServices';
import CreateJobPage from '@/pages/job/CreatejobPage';
import OpenJobsPage from '@/pages/job/OpenJobsPage';
import JobDetailspage from '@/pages/job/JobDetailspage';
import UpdateJobPage from '@/pages/job/UpdateJobPage';
import MyJobsPage from '@/pages/job/MyJobsPage';
import SubmitProposalPage from '@/pages/proposal/SubmitProposalPage';
import ProviderProposalsPage from '@/pages/proposal/ProviderProposalsPage';
import ProviderProposalDetailsPage from '@/pages/proposal/ProviderProposalDetailsPage';
import ClientJobProposalsPage from '@/pages/client/ClientJobProposalsPage';
import OrdersPage from '@/pages/order/OrderListPage';
import OrderDetailsPage from '@/pages/order/OrderDetailsPage';
import ClientAllProposalsPage from '@/pages/proposal/ClientProposalsPage';
import JobRecommendations from '@/components/recommendation/JobRecommendations';
import GigRecommendation from '@/components/recommendation/GigRecommendations';
import ContactInquiriesPage from '@/pages/contact/ContactInquiriesPage';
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
                  <GigListingPage />{' '}
                </ErrorBoundary>
              }
            />
            <Route
              path="search"
              element={
                <ErrorBoundary fallback={<div className="h-80">Gig Listing failed</div>}>
                  <SearchServices />{' '}
                </ErrorBoundary>
              }
            />
            <Route path="login/reminder" element={<LoginReminder />} />
          </Route>

          {/* ADMIN ROUTES */}
          {/* Admin protected routes */}
          <Route path="admin" element={<AdminLayout />}>
            <Route path="login" element={<AdminLoginPage />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="user-management" element={<AdminUserManagementPage />} />
            <Route path="edit-user/:userId" element={<AdminUserEditPage />} />
            <Route path="categories" element={<CategoryManagement />} />
            <Route path="contact-inquiries" element={<ContactInquiriesPage />} />
          </Route>
          {/* Provider  */}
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
            <Route path="gig/:gigId/recommendations" element={<GigRecommendation/>} />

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
            <Route path="proposals/:proposalId" element={<ProviderProposalDetailsPage  role='provider'/>} />
            <Route path="orders" element={<OrdersPage role="provider" />} />
            <Route path="orders/:orderId" element={<OrderDetailsPage role="provider" />} />
          </Route>

          {/* CLient */}
          <Route path="client" element={<ClientLayout />}>
            <Route path='dashboard' element={<ClientDashboard />} />
            <Route path="jobs" element={<MyJobsPage />} />
            <Route path="jobs/:jobId" element={<JobDetailspage />} />
            <Route path="jobs/:jobId/proposals" element={<ClientJobProposalsPage />} />
            <Route path="orders" element={<OrdersPage role="client" />} />
            <Route path="orders/:orderId" element={<OrderDetailsPage role="client" />} />
            <Route path="proposals" element={<ClientAllProposalsPage />} />
            <Route path="gig/details/:gigId" element={<GigDetailsViewPage />} />
            <Route path="proposals/:proposalId" element={<ProviderProposalDetailsPage role='client'/>} />
            <Route path="job/:jobId/recommendations" element={<JobRecommendations/>} />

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
                  <GigListings />{' '}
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
