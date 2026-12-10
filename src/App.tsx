import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ScrollToTop } from "./components/ScrollToTop";
import { MetaPixelPageView } from "./components/MetaPixelPageView";
import { CookieConsentBanner } from "./components/CookieConsentBanner";
import { AuthProvider } from "@/hooks/useAuth";
import ErrorBoundary from "./components/ErrorBoundary";
import DynamicHead from "./components/DynamicHead";
import Index from "./pages/Index";
import PersonalLoan from "./pages/PersonalLoan";
import AutoLoan from "./pages/AutoLoan";
import ApplyPage from "./pages/ApplyPage";
import ProjectFinancing from "./pages/ProjectFinancing";
import ProjectLeadCampaign from "./pages/ProjectLeadCampaign";
import ResourcesHub from "./pages/resources/ResourcesHub";
import Glossary from "./pages/resources/Glossary";
import FAQ from "./pages/resources/FAQ";
import CreditGuide from "./pages/resources/CreditGuide";
import HomeImprovement from "./pages/HomeImprovement";
import Consolidation from "./pages/Consolidation";
import BusinessLoan from "./pages/BusinessLoan";
import ApplyConfirmation from "./pages/ApplyConfirmation";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import MentionsLegales from "./pages/MentionsLegales";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import ResetPassword from "./pages/ResetPassword";
import NetworkPage from "./pages/NetworkPage";
import NetworkCheckout from "./pages/NetworkCheckout";
import NetworkDashboard from "./pages/NetworkDashboard";
import NetworkExplore from "./pages/NetworkExplore";
import NetworkFunderProfile from "./pages/NetworkFunderProfile";
import NetworkAdmin from "./pages/admin/NetworkAdmin";
import NotFound from "./pages/NotFound";

// Admin pages
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Analytics from "./pages/admin/Analytics";
import RequestsList from "./pages/admin/RequestsList";
import RequestDetail from "./pages/admin/RequestDetail";
import Documents from "./pages/admin/Documents";
import ClientDocuments from "./pages/admin/ClientDocuments";
import Settings from "./pages/admin/Settings";
import TeamManagement from "./pages/admin/TeamManagement";
import BlockedUsers from "./pages/admin/BlockedUsers";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <DynamicHead />
          <ScrollToTop />
          <MetaPixelPageView />
          <CookieConsentBanner />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/personal-loan" element={<PersonalLoan />} />
            <Route path="/auto-loan" element={<AutoLoan />} />
            <Route path="/home-improvement" element={<HomeImprovement />} />
            <Route path="/consolidation" element={<Consolidation />} />
            <Route path="/business-loan" element={<BusinessLoan />} />
            <Route path="/network" element={<NetworkPage />} />
            <Route path="/network/checkout" element={<NetworkCheckout />} />
            <Route path="/network/dashboard" element={<NetworkDashboard />} />
            <Route path="/network/explore" element={<NetworkExplore />} />
            <Route path="/network/explore/:id" element={<NetworkFunderProfile />} />
            <Route path="/apply" element={<ApplyPage />} />
            <Route path="/project-financing" element={<ProjectFinancing />} />
            <Route path="/porteurs-de-projet" element={<ProjectLeadCampaign />} />
            <Route path="/apply/confirmation" element={<ApplyConfirmation />} />
            
            {/* Admin routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="requests" element={<RequestsList />} />
              <Route path="requests/:id" element={<RequestDetail />} />
              <Route path="documents" element={<Documents />} />
              <Route path="client-documents" element={<ClientDocuments />} />
              <Route path="team" element={<TeamManagement />} />
              <Route path="blocked-users" element={<BlockedUsers />} />
              <Route path="settings" element={<Settings />} />
              <Route path="network" element={<NetworkAdmin />} />
            </Route>
            
            <Route path="/auth" element={<Auth />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/resources" element={<ResourcesHub />} />
            <Route path="/resources/glossary" element={<Glossary />} />
            <Route path="/resources/faq" element={<FAQ />} />
            <Route path="/resources/guide" element={<CreditGuide />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/mentions-legales" element={<MentionsLegales />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
