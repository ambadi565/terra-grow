import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const UserContext = createContext();

const defaultUserProfile = {
    completed: false,
    name: '',
    // Watering habits
    wateringFrequency: '', // daily, weekly, forgetful
    wateringExperience: '', // beginner, intermediate, expert
    // Time availability
    dailyTime: 15, // minutes per day
    preferredTime: 'morning', // morning, afternoon, evening
    // Indoor space
    roomType: '', // living room, bedroom, kitchen, bathroom, office
    spaceSize: 'medium', // small, medium, large
    availableSpots: 3,
    // Sunlight exposure
    sunlightHours: 4,
    windowDirection: '', // north, south, east, west
    directSunlight: false,
    // Window placement
    windowCount: 2,
    hasObstructions: false,
    // Lifestyle
    travelFrequency: 'rarely', // rarely, monthly, weekly
    hasPets: false,
    hasAllergies: false,
    petTypes: [],
    // Location
    city: '',
    country: ''
};

export function UserProvider({ children }) {
    const { currentUser, updateUserProfile } = useAuth();
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('terra-user');
        return saved ? JSON.parse(saved) : defaultUserProfile;
    });

    // 1. Sync UserContext state with AuthContext (Server Truth)
    // An effect is right here: it copies the signed-in name once when auth
    // changes, and later local edits must still be able to replace it.
    useEffect(() => {
        if (currentUser) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setUser(prev => ({
                ...prev,
                name: currentUser.displayName || prev.name, // Prefer server name
                // You could also sync other fields if they existed on the server object
            }));
        }
    }, [currentUser]);

    // 2. Persist local changes to localStorage (for guest/offline support)
    useEffect(() => {
        // If logged in, we verify against server, but still keep local copy for speed/offline
        localStorage.setItem('terra-user', JSON.stringify(user));
    }, [user]);

    const updateUser = async (updates) => {
        // Optimistic local update
        setUser(prev => ({ ...prev, ...updates }));

        // If logged in and name is changing, sync to server
        if (currentUser && (updates.name !== undefined || updates.displayName !== undefined)) {
            try {
                // Map local 'name' to server 'displayName'
                const serverUpdates = {};
                if (updates.name) serverUpdates.displayName = updates.name;

                // Add any other fields that map directly to server schema here

                if (Object.keys(serverUpdates).length > 0) {
                    await updateUserProfile(serverUpdates);
                }
            } catch (error) {
                console.error("Failed to sync profile to server:", error);
                // Optionally revert local state here if strict consistency is needed
            }
        }
    };

    const resetUser = () => {
        setUser(defaultUserProfile);
        localStorage.removeItem('terra-user');
    };

    const completeOnboarding = () => {
        setUser(prev => ({ ...prev, completed: true }));
    };

    return (
        <UserContext.Provider value={{ user, updateUser, resetUser, completeOnboarding }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
}
