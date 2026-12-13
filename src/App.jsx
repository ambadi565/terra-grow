import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './context/UserContext';
import { GardenProvider } from './context/GardenContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Auth from './pages/Auth';

// Pages load on demand so the first screen downloads less code
const Home = lazy(() => import('./pages/Home'));
const Onboarding = lazy(() => import('./pages/Onboarding'));
const Garden = lazy(() => import('./pages/Garden'));
const Chatbot = lazy(() => import('./pages/Chatbot'));
const Community = lazy(() => import('./pages/Community'));
const PlantLibrary = lazy(() => import('./pages/PlantLibrary'));
const VirtualGarden = lazy(() => import('./pages/VirtualGarden'));
const AirQuality = lazy(() => import('./pages/AirQuality'));
const KnowledgeHub = lazy(() => import('./pages/KnowledgeHub'));
const Recommendations = lazy(() => import('./pages/Recommendations'));
const Profile = lazy(() => import('./pages/Profile'));

function AppRoutes() {
  const { currentUser } = useAuth();
  const { user } = useUser();

  // If not authenticated, show auth page
  if (!currentUser) {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  }

  // If onboarding not completed, redirect to onboarding
  if (!user.completed) {
    return (
      <Suspense fallback={null}>
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="*" element={<Navigate to="/onboarding" replace />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <Layout>
      <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/garden" element={<Garden />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/chatbot" element={<Chatbot />} />
        <Route path="/community" element={<Community />} />
        <Route path="/library" element={<PlantLibrary />} />
        <Route path="/virtual-garden" element={<VirtualGarden />} />
        <Route path="/air-quality" element={<AirQuality />} />
        <Route path="/knowledge" element={<KnowledgeHub />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/auth" element={<Navigate to="/" replace />} />
        <Route path="/onboarding" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </Layout>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserProvider>
          <GardenProvider>
            <AppRoutes />
          </GardenProvider>
        </UserProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
