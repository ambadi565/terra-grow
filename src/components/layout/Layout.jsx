import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
    Home,
    Flower2,
    MessageCircle,
    Users,
    Library,
    Palette,
    Wind,
    BookOpen,
    Sparkles,
    Menu,
    X,
    Settings,
    LogOut
} from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { useAuth } from '../../context/AuthContext';

const navItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/garden', icon: Flower2, label: 'My Garden' },
    { path: '/recommendations', icon: Sparkles, label: 'Recommendations' },
    { path: '/chatbot', icon: MessageCircle, label: 'Plant Doctor' },
    { path: '/community', icon: Users, label: 'Community' },
    { path: '/library', icon: Library, label: 'Plant Library' },
    { path: '/virtual-garden', icon: Palette, label: 'Virtual Garden' },
    { path: '/air-quality', icon: Wind, label: 'Air Quality' },
    { path: '/knowledge', icon: BookOpen, label: 'Knowledge Hub' },
];

export default function Layout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const { user, resetUser } = useUser();
    const { logout } = useAuth();

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    const handleLogout = async () => {
        try {
            await logout();
            resetUser();
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <div className="app-layout">
            {/* Mobile menu toggle */}
            <button
                className="mobile-menu-toggle"
                onClick={toggleSidebar}
                aria-label="Toggle menu"
            >
                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}> 
                <div className="sidebar-logo" style={{ position: 'relative' }}>
                    <img src="/leaf.svg" alt="Terra" />
                    <h1 className="text-gradient">Terra</h1>
                    {/* Profile button top right */}
                    <NavLink
                        to="/profile"
                        className="profile-btn"
                        style={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            background: 'var(--glass-bg)',
                            borderRadius: '50%',
                            width: 40,
                            height: 40,
                            justifyContent: 'center',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                            textDecoration: 'none',
                            zIndex: 2
                        }}
                        title="Profile"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <div className="avatar" style={{ fontSize: 18 }}>
                            {user.name ? user.name.charAt(0).toUpperCase() : 'G'}
                        </div>
                    </NavLink>
                </div>

                <nav className="sidebar-nav">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <item.icon size={20} />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Logout button */}
                <div style={{ marginTop: 'auto', padding: 'var(--space-md)' }}>
                    <button
                        className="nav-link"
                        onClick={handleLogout}
                        style={{
                            width: '100%',
                            justifyContent: 'flex-start',
                            color: 'var(--error-400)',
                            border: 'none',
                            background: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="main-content">
                {children}
            </main>

            {/* Overlay for mobile */}
            {sidebarOpen && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.5)',
                        zIndex: 99,
                        display: 'none'
                    }}
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <style>{`
        @media (max-width: 768px) {
          .sidebar-overlay {
            display: block !important;
          }
        }
      `}</style>
        </div>
    );
}
