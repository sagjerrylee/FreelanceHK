import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/JobDetail";
import Freelancers from "./pages/Freelancers";
import FreelancerProfile from "./pages/FreelancerProfile";
import ClientDashboard from "./pages/ClientDashboard";
import FreelancerDashboard from "./pages/FreelancerDashboard";
import PostJob from "./pages/PostJob";
import CreateProfile from "./pages/CreateProfile";
import RoleSelection from "./pages/RoleSelection";
import MyApplications from "./pages/MyApplications";
import JobApplications from "./pages/JobApplications";
import Inbox from "./pages/Inbox";
import EditJob from "./pages/EditJob";
import FreelancerSettings from "./pages/FreelancerSettings";
import FreelancerRecommendations from "./pages/FreelancerRecommendations";
import SavedJobs from "./pages/SavedJobs";
import NotificationCenter from "./pages/NotificationCenter";
import AdminDashboard from "./pages/AdminDashboard";
import ContactUs from "./pages/ContactUs";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/jobs" component={Jobs} />
      <Route path="/jobs/:id" component={JobDetail} />
      <Route path="/freelancers" component={Freelancers} />
      <Route path="/freelancers/:id" component={FreelancerProfile} />
      <Route path="/client/dashboard" component={ClientDashboard} />
      <Route path="/client/post-job" component={PostJob} />
      <Route path="/client/jobs/:id/applications" component={JobApplications} />
      <Route path="/client/jobs/:id/edit" component={EditJob} />
      <Route path="/freelancer/dashboard" component={FreelancerDashboard} />
      <Route path="/freelancer/create-profile" component={CreateProfile} />
      <Route path="/freelancer/applications" component={MyApplications} />
      <Route path="/select-role" component={RoleSelection} />
      <Route path="/inbox" component={Inbox} />
      <Route path="/freelancer/settings" component={FreelancerSettings} />
      <Route path="/freelancer/recommendations" component={FreelancerRecommendations} />
      <Route path="/freelancer/saved-jobs" component={SavedJobs} />
      <Route path="/notifications" component={NotificationCenter} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/contact" component={ContactUs} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
