import { Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './context/UserContext';
import { GardenProvider } from './context/GardenContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Auth from './pages/Auth';
import Home from './pages/Home';
import Onboarding from './pages/Onboarding';
import Garden from './pages/Garden';
import Chatbot from './pages/Chatbot';
import Community from './pages/Community';
import PlantLibrary from './pages/PlantLibrary';
import VirtualGarden from './pages/VirtualGarden';
import AirQuality from './pages/AirQuality';
import KnowledgeHub from './pages/KnowledgeHub';
import Recommendations from './pages/Recommendations';
import Profile from './pages/Profile';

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
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    );
  }

  return (
    <Layout>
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
