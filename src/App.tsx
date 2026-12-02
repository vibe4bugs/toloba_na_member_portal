import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ConvexClientProvider } from "./ConvexClientProvider";
import { AuthProvider } from "./context/AuthContext";
import ProtectedLayout from "./components/Layout/ProtectedLayout";
import HubGate from "./components/Layout/HubGate";
import AppErrorBoundary from "./components/AppErrorBoundary";
import OfflineGate from "./components/OfflineGate";

// Pages (to be implemented)
import Login from "./pages/Login";
import Announcements from "./pages/Announcements";
import Participate from "./pages/Participate";
import Toloba from "./pages/Toloba";
import Surveys from "./pages/Surveys";
import SurveyDetail from "./pages/SurveyDetail";
import Hub from "./pages/Hub";
import HubDetail from "./pages/HubDetail";
import Account from "./pages/Account";
import Jamaats from "./pages/Jamaats";
import MyJamaat from "./pages/MyJamaat";
import Collect from "./pages/Collect";
import AdminActions from "./pages/AdminActions";
import HubCollections from "./pages/HubCollections";
import HubCollectionEditor from "./pages/HubCollectionEditor";
import PortalAdminGate from "./components/Layout/PortalAdminGate";

function App() {
  return (
    <AppErrorBoundary>
      <ConvexClientProvider>
        <AuthProvider>
          <OfflineGate>
            <BrowserRouter>
              <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/collect/:slug" element={<Collect />} />

              <Route element={<ProtectedLayout />}>
                <Route path="/" element={<Navigate to="/announcements" replace />} />
                <Route path="/announcements" element={<Announcements />} />
                <Route path="/participate" element={<Participate />} />
                <Route path="/toloba" element={<Toloba />} />
                <Route path="/surveys" element={<Surveys />} />
                <Route path="/surveys/:slug" element={<SurveyDetail />} />
                <Route element={<HubGate />}>
                  <Route path="/hub" element={<Hub />} />
                  <Route path="/hub/:slug" element={<HubDetail />} />
                </Route>
                <Route path="/jamaats" element={<Jamaats />} />
                <Route path="/my-jamaat" element={<MyJamaat />} />
                <Route path="/account" element={<Account />} />
                <Route element={<PortalAdminGate />}>
                  <Route path="/admin" element={<AdminActions />} />
                  <Route path="/hub-collections" element={<HubCollections />} />
                  <Route path="/hub-collections/:hubId" element={<HubCollectionEditor />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </OfflineGate>
        </AuthProvider>
      </ConvexClientProvider>
    </AppErrorBoundary>
  );
}

export default App;
