import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Droplets,
    Clock,
    Home,
    Sun,
    Grid3X3,
    Briefcase,
    ChevronRight,
    ChevronLeft,
    Leaf,
    Check,
    Dog,
    Plane
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { countries } from '../data/countries';

const steps = [
    { id: 'welcome', title: 'Welcome', icon: Leaf },
    { id: 'watering', title: 'Watering Habits', icon: Droplets },
    { id: 'time', title: 'Time Availability', icon: Clock },
    { id: 'space', title: 'Indoor Space', icon: Home },
    { id: 'sunlight', title: 'Sunlight', icon: Sun },
    { id: 'windows', title: 'Windows', icon: Grid3X3 },
    { id: 'lifestyle', title: 'Lifestyle', icon: Briefcase },
];

export default function Onboarding() {
    const [currentStep, setCurrentStep] = useState(0);
    const { user, updateUser, completeOnboarding } = useUser();
    const navigate = useNavigate();

    const [error, setError] = useState('');

    // Validation function to check if current step is complete
    const isStepValid = useCallback(() => {
        switch (currentStep) {
            case 0: // Welcome
                return user.name?.trim() && user.city?.trim() && user.country?.trim();
            case 1: // Watering
                return user.wateringFrequency && user.wateringExperience;
            case 2: // Time
                return user.dailyTime && user.preferredTime;
            case 3: // Space
                return user.roomType && user.spaceSize;
            case 4: // Sunlight
                return user.sunlightHours !== undefined && user.windowDirection;
            case 5: // Windows
                return user.windowCount !== undefined && user.availableSpots !== undefined;
            case 6: // Lifestyle
                return user.travelFrequency;
            default:
                return true;
        }
    }, [currentStep, user]);

    const nextStep = useCallback(() => {
        if (!isStepValid()) {
            setError('Please complete all fields to proceed.');
            return;
        }

        setError(''); // Clear error if valid

        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            completeOnboarding();
            navigate('/');
        }
    }, [currentStep, isStepValid, completeOnboarding, navigate]);

    const prevStep = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    // Handle Enter key to proceed
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                // Don't trigger if focus is on a textarea
                if (e.target.tagName !== 'TEXTAREA') {
                    e.preventDefault();
                    nextStep();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [nextStep]);

    const progress = ((currentStep + 1) / steps.length) * 100;

    return (
        <div className="onboarding-container" style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--space-md)'
        }}>
            <div className="glass-card-static" style={{
                maxWidth: '600px',
                width: '100%',
                animation: 'slideUp 0.5s ease'
            }}>
                {/* Progress bar */}
                <div style={{ marginBottom: 'var(--space-md)' }}>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginTop: 'var(--space-sm)',
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)'
                    }}>
                        <span>Step {currentStep + 1} of {steps.length}</span>
                        <span>{steps[currentStep].title}</span>
                    </div>
                </div>

                {/* Step content */}
                <div className="step-content">
                    {currentStep === 0 && (
                        <WelcomeStep user={user} updateUser={updateUser} />
                    )}
                    {currentStep === 1 && (
                        <WateringStep user={user} updateUser={updateUser} />
                    )}
                    {currentStep === 2 && (
                        <TimeStep user={user} updateUser={updateUser} />
                    )}
                    {currentStep === 3 && (
                        <SpaceStep user={user} updateUser={updateUser} />
                    )}
                    {currentStep === 4 && (
                        <SunlightStep user={user} updateUser={updateUser} />
                    )}
                    {currentStep === 5 && (
                        <WindowsStep user={user} updateUser={updateUser} />
                    )}
                    {currentStep === 6 && (
                        <LifestyleStep user={user} updateUser={updateUser} />
                    )}
                </div>

                {/* Navigation */}
                <div style={{
                    marginBottom: 'var(--space-md)',
                    minHeight: '24px',
                    textAlign: 'center',
                    color: 'var(--error, #ef4444)',
                    fontSize: '0.875rem'
                }}>
                    {error && <span>{error}</span>}
                </div>

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                }}>
                    <button
                        className="btn btn-ghost"
                        onClick={prevStep}
                        disabled={currentStep === 0}
                        style={{ opacity: currentStep === 0 ? 0.5 : 1 }}
                    >
                        <ChevronLeft size={20} />
                        Back
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={nextStep}
                    // removed disabled={!isStepValid()} to allow click for error message
                    >
                        {currentStep === steps.length - 1 ? (
                            <>
                                Start Growing
                                <Check size={20} />
                            </>
                        ) : (
                            <>
                                Continue
                                <ChevronRight size={20} />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

function WelcomeStep({ user, updateUser }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const [filteredCountries, setFilteredCountries] = useState(countries);

    const nameInputRef = useRef(null);
    const cityInputRef = useRef(null);
    const countryInputRef = useRef(null);

    useEffect(() => {
        if (user.country) {
            setSearchTerm(user.country);
        }
    }, [user.country]);

    useEffect(() => {
        const filtered = countries.filter(country =>
            country.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredCountries(filtered);
    }, [searchTerm]);

    const handleCountrySelect = (country) => {
        updateUser({ country });
        setSearchTerm(country);
        setShowDropdown(false);
    };

    const handleKeyDown = (e, nextRef) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (nextRef && nextRef.current) {
                nextRef.current.focus();
            }
        }
    };

    // Handle click outside to close dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (countryInputRef.current && !countryInputRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        }
    }, []);


    return (
        <div className="animate-fade-in text-center">
            <div style={{
                width: 60,
                height: 60,
                margin: '0 auto var(--space-md)',
                background: 'var(--glass-bg)',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Leaf size={30} color="var(--primary-500)" />
            </div>
            <h2 style={{ marginBottom: 'var(--space-sm)', fontSize: '1.5rem' }}>
                Welcome to <span className="text-gradient">Terra</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)', fontSize: '0.875rem' }}>
                Let's personalize your indoor gardening experience.
                This quick assessment helps us recommend the perfect plants for you.
            </p>
            <div className="form-group">
                <label className="form-label">What should we call you?</label>
                <input
                    ref={nameInputRef}
                    type="text"
                    className="form-input"
                    placeholder="Enter your name"
                    value={user.name}
                    onChange={(e) => updateUser({ name: e.target.value })}
                    onKeyDown={(e) => handleKeyDown(e, cityInputRef)}
                />
            </div>
            <div className="form-group">
                <label className="form-label">Your City (for weather data)</label>
                <input
                    ref={cityInputRef}
                    type="text"
                    className="form-input"
                    placeholder="e.g., Mumbai, New York, London"
                    value={user.city}
                    onChange={(e) => updateUser({ city: e.target.value })}
                    onKeyDown={(e) => handleKeyDown(e, countryInputRef)}
                />
            </div>
            <div className="form-group" style={{ position: 'relative' }} ref={countryInputRef}>
                <label className="form-label">Your Country</label>
                <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., India, USA, United Kingdom"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setShowDropdown(true);
                        updateUser({ country: e.target.value }); // Keep parent state updated too
                    }}
                    onFocus={() => setShowDropdown(true)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            if (filteredCountries.length > 0 && showDropdown) {
                                e.preventDefault();
                                handleCountrySelect(filteredCountries[0]);
                            } else {
                                // Default Enter behavior (submit/next step if handled by parent)
                            }
                        }
                    }}
                />
                {showDropdown && (
                    <div style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        maxHeight: '200px',
                        overflowY: 'auto',
                        background: 'var(--card-bg)', // Fallback
                        backgroundColor: 'var(--bg-secondary)', // Use theme background
                        backdropFilter: 'blur(10px)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 'var(--radius-md)',
                        zIndex: 1000,
                        marginTop: 'var(--space-xs)',
                        boxShadow: 'var(--shadow-lg)'
                    }} className="custom-scrollbar">
                        {filteredCountries.length > 0 ? (
                            filteredCountries.map((country, index) => (
                                <div
                                    key={index}
                                    onClick={() => handleCountrySelect(country)}
                                    style={{
                                        padding: 'var(--space-sm) var(--space-md)',
                                        cursor: 'pointer',
                                        borderBottom: '1px solid var(--glass-border)',
                                        fontSize: '0.875rem',
                                        color: 'var(--text-primary)'
                                    }}
                                    onMouseEnter={(e) => e.target.style.background = 'var(--bg-tertiary)'}
                                    onMouseLeave={(e) => e.target.style.background = 'transparent'}
                                >
                                    {country}
                                </div>
                            ))
                        ) : (
                            <div style={{ padding: 'var(--space-sm)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                No country found
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

function WateringStep({ user, updateUser }) {
    const options = [
        { value: 'daily', label: 'Daily Waterer', desc: 'I check my plants every day' },
        { value: 'weekly', label: 'Weekly Routine', desc: 'I water on a weekly schedule' },
        { value: 'forgetful', label: 'Forgetful Gardner', desc: 'I sometimes forget to water' }
    ];

    const experience = [
        { value: 'beginner', label: 'Beginner', desc: 'New to plant care' },
        { value: 'intermediate', label: 'Intermediate', desc: 'Some experience' },
        { value: 'expert', label: 'Expert', desc: 'Experienced gardener' }
    ];

    return (
        <div className="animate-fade-in">
            <h3 style={{ marginBottom: 'var(--space-sm)', fontSize: '1.25rem' }}>
                <Droplets size={20} style={{ marginRight: 'var(--space-xs)', color: 'var(--primary-500)' }} />
                Watering Habits
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)', fontSize: '0.875rem' }}>
                How often do you typically check on your plants?
            </p>

            <div className="option-grid" style={{ display: 'grid', gap: 'var(--space-sm)' }}>
                {options.map((opt) => (
                    <button
                        key={opt.value}
                        className={`option-card ${user.wateringFrequency === opt.value ? 'selected' : ''}`}
                        onClick={() => updateUser({ wateringFrequency: opt.value })}
                        style={{
                            padding: 'var(--space-md)',
                            background: user.wateringFrequency === opt.value
                                ? 'rgba(16, 185, 129, 0.2)'
                                : 'var(--bg-tertiary)',
                            border: user.wateringFrequency === opt.value
                                ? '2px solid var(--primary-500)'
                                : '1px solid var(--glass-border)',
                            borderRadius: 'var(--radius-md)',
                            textAlign: 'left',
                            transition: 'all var(--transition-fast)',
                            color: 'var(--text-primary)'
                        }}
                    >
                        <div style={{ fontWeight: 600, marginBottom: 'var(--space-xs)', color: 'var(--text-primary)' }}>{opt.label}</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{opt.desc}</div>
                    </button>
                ))}
            </div>

            <h4 style={{ margin: 'var(--space-md) 0 var(--space-sm)', fontSize: '1rem' }}>Experience Level</h4>
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                {experience.map((exp) => (
                    <button
                        key={exp.value}
                        className={`btn ${user.wateringExperience === exp.value ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => updateUser({ wateringExperience: exp.value })}
                        style={{ flex: 1 }}
                    >
                        {exp.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

function TimeStep({ user, updateUser }) {
    const timeOptions = [5, 10, 15, 30, 60];
    const preferredTimes = [
        { value: 'morning', label: '🌅 Morning' },
        { value: 'afternoon', label: '☀️ Afternoon' },
        { value: 'evening', label: '🌙 Evening' }
    ];

    return (
        <div className="animate-fade-in">
            <h3 style={{ marginBottom: 'var(--space-sm)', fontSize: '1.25rem' }}>
                <Clock size={20} style={{ marginRight: 'var(--space-xs)', color: 'var(--primary-500)' }} />
                Time Availability
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)', fontSize: '0.875rem' }}>
                How much time can you dedicate to plant care daily?
            </p>

            <div className="form-group">
                <label className="form-label">Minutes per day: {user.dailyTime} min</label>
                <input
                    type="range"
                    min="5"
                    max="60"
                    step="5"
                    value={user.dailyTime}
                    onChange={(e) => updateUser({ dailyTime: parseInt(e.target.value) })}
                    style={{
                        width: '100%',
                        accentColor: 'var(--primary-500)'
                    }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>5 min</span>
                    <span>60 min</span>
                </div>
            </div>

            <h4 style={{ margin: 'var(--space-md) 0 var(--space-sm)', fontSize: '1rem' }}>Preferred Care Time</h4>
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                {preferredTimes.map((time) => (
                    <button
                        key={time.value}
                        className={`btn ${user.preferredTime === time.value ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => updateUser({ preferredTime: time.value })}
                        style={{ flex: 1 }}
                    >
                        {time.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

function SpaceStep({ user, updateUser }) {
    const rooms = [
        { value: 'living', label: '🛋️ Living Room', desc: 'Spacious with good light' },
        { value: 'bedroom', label: '🛏️ Bedroom', desc: 'Cozy personal space' },
        { value: 'kitchen', label: '🍳 Kitchen', desc: 'Warm and functional' },
        { value: 'bathroom', label: '🚿 Bathroom', desc: 'High humidity' },
        { value: 'office', label: '💼 Office', desc: 'Professional space' },
        { value: 'balcony', label: '🌇 Balcony', desc: 'Semi-outdoor' }
    ];

    const sizes = [
        { value: 'small', label: 'Small', desc: '1-2 plant spots' },
        { value: 'medium', label: 'Medium', desc: '3-5 plant spots' },
        { value: 'large', label: 'Large', desc: '6+ plant spots' }
    ];

    return (
        <div className="animate-fade-in">
            <h3 style={{ marginBottom: 'var(--space-sm)', fontSize: '1.25rem' }}>
                <Home size={20} style={{ marginRight: 'var(--space-xs)', color: 'var(--primary-500)' }} />
                Indoor Space
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)', fontSize: '0.875rem' }}>
                Where will you primarily keep your plants?
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-sm)' }}>
                {rooms.map((room) => (
                    <button
                        key={room.value}
                        onClick={() => updateUser({ roomType: room.value })}
                        style={{
                            padding: 'var(--space-sm) var(--space-md)',
                            background: user.roomType === room.value
                                ? 'rgba(16, 185, 129, 0.2)'
                                : 'var(--bg-tertiary)',
                            border: user.roomType === room.value
                                ? '2px solid var(--primary-500)'
                                : '1px solid var(--glass-border)',
                            borderRadius: 'var(--radius-md)',
                            textAlign: 'left',
                            transition: 'all var(--transition-fast)',
                            color: 'var(--text-primary)'
                        }}
                    >
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{room.label}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{room.desc}</div>
                    </button>
                ))}
            </div>

            <h4 style={{ margin: 'var(--space-md) 0 var(--space-sm)', fontSize: '1rem' }}>Available Space Size</h4>
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                {sizes.map((size) => (
                    <button
                        key={size.value}
                        className={`btn ${user.spaceSize === size.value ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => updateUser({ spaceSize: size.value })}
                        style={{ flex: 1, flexDirection: 'column', padding: 'var(--space-md)' }}
                    >
                        <span>{size.label}</span>
                        <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{size.desc}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}

function SunlightStep({ user, updateUser }) {
    const directions = [
        { value: 'north', label: '⬆️ North', desc: 'Low light' },
        { value: 'south', label: '⬇️ South', desc: 'Bright light' },
        { value: 'east', label: '➡️ East', desc: 'Morning sun' },
        { value: 'west', label: '⬅️ West', desc: 'Afternoon sun' }
    ];

    return (
        <div className="animate-fade-in">
            <h3 style={{ marginBottom: 'var(--space-sm)', fontSize: '1.25rem' }}>
                <Sun size={20} style={{ marginRight: 'var(--space-xs)', color: 'var(--primary-500)' }} />
                Sunlight Exposure
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)', fontSize: '0.875rem' }}>
                Tell us about the natural light in your space.
            </p>

            <div className="form-group">
                <label className="form-label">Hours of sunlight per day: {user.sunlightHours} hours</label>
                <input
                    type="range"
                    min="0"
                    max="12"
                    value={user.sunlightHours}
                    onChange={(e) => updateUser({ sunlightHours: parseInt(e.target.value) })}
                    style={{
                        width: '100%',
                        accentColor: 'var(--primary-500)'
                    }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>0 hrs (dark)</span>
                    <span>12 hrs (very bright)</span>
                </div>
            </div>

            <h4 style={{ margin: 'var(--space-md) 0 var(--space-sm)', fontSize: '1rem' }}>Window Direction</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-sm)' }}>
                {directions.map((dir) => (
                    <button
                        key={dir.value}
                        className={`btn ${user.windowDirection === dir.value ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => updateUser({ windowDirection: dir.value })}
                        style={{ flexDirection: 'column' }}
                    >
                        <span>{dir.label}</span>
                        <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{dir.desc}</span>
                    </button>
                ))}
            </div>

            <div style={{ marginTop: 'var(--space-md)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', cursor: 'pointer' }}>
                    <input
                        type="checkbox"
                        checked={user.directSunlight}
                        onChange={(e) => updateUser({ directSunlight: e.target.checked })}
                        style={{ width: 20, height: 20, accentColor: 'var(--primary-500)' }}
                    />
                    <span>Direct sunlight hits the plants</span>
                </label>
            </div>
        </div>
    );
}

function WindowsStep({ user, updateUser }) {
    return (
        <div className="animate-fade-in">
            <h3 style={{ marginBottom: 'var(--space-sm)', fontSize: '1.25rem' }}>
                <Grid3X3 size={20} style={{ marginRight: 'var(--space-xs)', color: 'var(--primary-500)' }} />
                Window Details
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)', fontSize: '0.875rem' }}>
                Windows affect light and air circulation for your plants.
            </p>

            <div className="form-group">
                <label className="form-label">Number of Windows: {user.windowCount}</label>
                <input
                    type="range"
                    min="0"
                    max="6"
                    value={user.windowCount}
                    onChange={(e) => updateUser({ windowCount: parseInt(e.target.value) })}
                    style={{
                        width: '100%',
                        accentColor: 'var(--primary-500)'
                    }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>0</span>
                    <span>6+</span>
                </div>
            </div>

            <div className="form-group">
                <label className="form-label">Available Plant Spots: {user.availableSpots}</label>
                <input
                    type="range"
                    min="1"
                    max="20"
                    value={user.availableSpots}
                    onChange={(e) => updateUser({ availableSpots: parseInt(e.target.value) })}
                    style={{
                        width: '100%',
                        accentColor: 'var(--primary-500)'
                    }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>1</span>
                    <span>20+</span>
                </div>
            </div>

            <div style={{ marginTop: 'var(--space-md)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', cursor: 'pointer' }}>
                    <input
                        type="checkbox"
                        checked={user.hasObstructions}
                        onChange={(e) => updateUser({ hasObstructions: e.target.checked })}
                        style={{ width: 20, height: 20, accentColor: 'var(--primary-500)' }}
                    />
                    <span>Windows have trees/buildings blocking light</span>
                </label>
            </div>
        </div>
    );
}

function LifestyleStep({ user, updateUser }) {
    const travelOptions = [
        { value: 'rarely', label: '🏠 Rarely', desc: 'Almost always home' },
        { value: 'monthly', label: '✈️ Monthly', desc: 'Travel once a month' },
        { value: 'weekly', label: '🌍 Weekly', desc: 'Frequently away' }
    ];

    return (
        <div className="animate-fade-in">
            <h3 style={{ marginBottom: 'var(--space-sm)', fontSize: '1.25rem' }}>
                <Briefcase size={20} style={{ marginRight: 'var(--space-xs)', color: 'var(--primary-500)' }} />
                Lifestyle Factors
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)', fontSize: '0.875rem' }}>
                These factors help us recommend plants that fit your life.
            </p>

            <h4 style={{ marginBottom: 'var(--space-sm)', fontSize: '1rem' }}>
                <Plane size={16} style={{ marginRight: 'var(--space-xs)' }} />
                Travel Frequency
            </h4>
            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                {travelOptions.map((opt) => (
                    <button
                        key={opt.value}
                        className={`btn ${user.travelFrequency === opt.value ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => updateUser({ travelFrequency: opt.value })}
                        style={{ flex: 1, flexDirection: 'column' }}
                    >
                        <span>{opt.label}</span>
                        <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{opt.desc}</span>
                    </button>
                ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', cursor: 'pointer' }}>
                    <input
                        type="checkbox"
                        checked={user.hasPets}
                        onChange={(e) => updateUser({ hasPets: e.target.checked })}
                        style={{ width: 20, height: 20, accentColor: 'var(--primary-500)' }}
                    />
                    <Dog size={20} />
                    <span>I have pets (dogs, cats, etc.)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', cursor: 'pointer' }}>
                    <input
                        type="checkbox"
                        checked={user.hasAllergies}
                        onChange={(e) => updateUser({ hasAllergies: e.target.checked })}
                        style={{ width: 20, height: 20, accentColor: 'var(--primary-500)' }}
                    />
                    <span>🤧 I have plant/pollen allergies</span>
                </label>
            </div>

            <div style={{
                marginTop: 'var(--space-md)',
                padding: 'var(--space-md)',
                background: 'rgba(16, 185, 129, 0.1)',
                borderRadius: 'var(--radius-md)',
                textAlign: 'center'
            }}>
                <Check size={24} color="var(--primary-500)" style={{ marginBottom: 'var(--space-xs)' }} />
                <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>You're all set!</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Click "Start Growing" to get your personalized plant recommendations.
                </p>
            </div>
        </div>
    );
}
