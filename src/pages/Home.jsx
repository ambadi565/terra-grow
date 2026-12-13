import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
    Flower2,
    Sparkles,
    MessageCircle,
    Users,
    Wind,
    Droplets,
    Sun,
    ThermometerSun,
    TrendingUp,
    Plus,
    ArrowRight
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useGarden } from '../context/GardenContext';
import { getCurrentWeather, getWeatherIcon } from '../services/weatherApi';
import { getRecommendedPlants } from '../services/plantApi';

export default function Home() {
    const { user } = useUser();
    const { plants } = useGarden();
    // No city and no geolocation: nothing to fetch, so start with the message
    const [weather, setWeather] = useState(() =>
        !user.city && !navigator.geolocation
            ? { error: 'No location or city set. Weather unavailable.' }
            : null
    );
    const recommendations = useMemo(() => getRecommendedPlants(user).slice(0, 3), [user]);

    useEffect(() => {
        // Fetch weather based on user city or geolocation
        if (user.city) {
            getCurrentWeather(user.city)
                .then((data) => {
                    if (data && !data.error) setWeather(data);
                    else setWeather({ error: data?.error || 'Weather data unavailable.' });
                })
                .catch(() => setWeather({ error: 'Weather data unavailable.' }));
        } else if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const { latitude, longitude } = pos.coords;
                    getCurrentWeather(null, latitude, longitude)
                        .then((data) => {
                            if (data && !data.error) setWeather(data);
                            else setWeather({ error: data?.error || 'Weather data unavailable.' });
                        })
                        .catch(() => setWeather({ error: 'Weather data unavailable.' }));
                },
                () => {
                    setWeather({ error: 'Location denied. Weather unavailable.' });
                }
            );
        }
    }, [user]);

    const getPlantsNeedingWater = () => {
        const now = new Date();
        return plants.filter(plant => {
            if (!plant.lastWatered) return true;
            const lastWatered = new Date(plant.lastWatered);
            const daysSince = Math.floor((now - lastWatered) / (1000 * 60 * 60 * 24));
            return daysSince >= 3; // Simple check - needs water if 3+ days
        });
    };

    const plantsNeedingWater = getPlantsNeedingWater();

    return (
        <div className="animate-fade-in">
            {/* Welcome Header */}
            <div className="page-header">
                <h1 className="page-title">
                    Welcome back, <span className="text-gradient">{user.name || 'Gardener'}</span>! 🌱
                </h1>
                <p className="page-subtitle">
                    Here's what's happening in your indoor garden today.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-4 mb-xl">
                <div className="stat-card">
                    <Flower2 size={32} className="text-gradient" style={{ marginBottom: 'var(--space-sm)' }} />
                    <div className="stat-value">{plants.length}</div>
                    <div className="stat-label">Plants in Garden</div>
                </div>
                <div className="stat-card">
                    <Droplets size={32} style={{ color: 'var(--secondary-400)', marginBottom: 'var(--space-sm)' }} />
                    <div className="stat-value" style={{ color: plantsNeedingWater.length > 0 ? 'var(--accent-500)' : 'var(--primary-400)' }}>
                        {plantsNeedingWater.length}
                    </div>
                    <div className="stat-label">Need Watering</div>
                </div>
                <div className="stat-card">
                    <Sun size={32} style={{ color: 'var(--accent-400)', marginBottom: 'var(--space-sm)' }} />
                    <div className="stat-value">{user.sunlightHours}h</div>
                    <div className="stat-label">Daily Sunlight</div>
                </div>
                <div className="stat-card">
                    <TrendingUp size={32} style={{ color: 'var(--success-500)', marginBottom: 'var(--space-sm)' }} />
                    <div className="stat-value">{plants.filter(p => p.health === 'thriving').length}</div>
                    <div className="stat-label">Thriving Plants</div>
                </div>
            </div>

            <div className="grid grid-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
                {/* Main content */}
                <div>
                    {/* Weather Card */}
                    {weather && !weather.error && (
                        <div className="glass-card mb-lg" style={{
                            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.1))'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 'var(--space-sm)' }}>
                                        Current Weather in {weather.city}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                        <span style={{ fontSize: '3rem' }}>{getWeatherIcon(weather.icon)}</span>
                                        <div>
                                            <div style={{ fontSize: '2.5rem', fontWeight: 700 }}>{weather.temperature}°C</div>
                                            <div style={{ color: 'var(--text-muted)', textTransform: 'capitalize' }}>{weather.description}</div>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 'var(--space-xl)' }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <Droplets size={24} style={{ color: 'var(--secondary-400)' }} />
                                        <div style={{ fontWeight: 600 }}>{weather.humidity}%</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Humidity</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <ThermometerSun size={24} style={{ color: 'var(--accent-400)' }} />
                                        <div style={{ fontWeight: 600 }}>{weather.feelsLike}°C</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Feels Like</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    {weather && weather.error && (
                        <div className="glass-card mb-lg" style={{ background: 'rgba(255,0,0,0.05)', color: 'var(--text-muted)' }}>
                            <div style={{ padding: '1rem' }}>
                                <strong>Weather unavailable:</strong> {weather.error}
                            </div>
                        </div>
                    )}

                    {/* Quick Actions */}
                    <h3 style={{ marginBottom: 'var(--space-lg)' }}>Quick Actions</h3>
                    <div className="grid grid-2 mb-xl">
                        <Link to="/recommendations" className="glass-card" style={{ textDecoration: 'none' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                <div style={{
                                    width: 48,
                                    height: 48,
                                    background: 'rgba(16, 185, 129, 0.2)',
                                    borderRadius: 'var(--radius-md)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Sparkles size={24} color="var(--primary-400)" />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Get Recommendations</div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>AI-powered plant suggestions</div>
                                </div>
                                <ArrowRight size={20} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                            </div>
                        </Link>
                        <Link to="/chatbot" className="glass-card" style={{ textDecoration: 'none' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                <div style={{
                                    width: 48,
                                    height: 48,
                                    background: 'rgba(59, 130, 246, 0.2)',
                                    borderRadius: 'var(--radius-md)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <MessageCircle size={24} color="var(--secondary-400)" />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Plant Doctor</div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Diagnose plant issues</div>
                                </div>
                                <ArrowRight size={20} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                            </div>
                        </Link>
                        <Link to="/community" className="glass-card" style={{ textDecoration: 'none' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                <div style={{
                                    width: 48,
                                    height: 48,
                                    background: 'rgba(245, 158, 11, 0.2)',
                                    borderRadius: 'var(--radius-md)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Users size={24} color="var(--accent-400)" />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Community</div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Connect with gardeners</div>
                                </div>
                                <ArrowRight size={20} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                            </div>
                        </Link>
                        <Link to="/air-quality" className="glass-card" style={{ textDecoration: 'none' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                <div style={{
                                    width: 48,
                                    height: 48,
                                    background: 'rgba(16, 185, 129, 0.2)',
                                    borderRadius: 'var(--radius-md)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Wind size={24} color="var(--primary-400)" />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Air Quality</div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Check indoor air health</div>
                                </div>
                                <ArrowRight size={20} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                            </div>
                        </Link>
                    </div>

                    {/* Plants Needing Attention */}
                    {plantsNeedingWater.length > 0 && (
                        <>
                            <h3 style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                <Droplets size={20} color="var(--accent-500)" />
                                Plants Needing Water
                            </h3>
                            <div className="glass-card mb-xl">
                                {plantsNeedingWater.slice(0, 3).map((plant, index) => (
                                    <div
                                        key={plant.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 'var(--space-md)',
                                            padding: 'var(--space-md) 0',
                                            borderBottom: index < plantsNeedingWater.length - 1 ? '1px solid var(--glass-border)' : 'none'
                                        }}
                                    >
                                        <img
                                            src={plant.image}
                                            alt={plant.name}
                                            style={{
                                                width: 48,
                                                height: 48,
                                                borderRadius: 'var(--radius-md)',
                                                objectFit: 'cover'
                                            }}
                                        />
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 600 }}>{plant.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                {plant.lastWatered
                                                    ? `Last watered ${Math.floor((new Date() - new Date(plant.lastWatered)) / (1000 * 60 * 60 * 24))} days ago`
                                                    : 'Never watered'
                                                }
                                            </div>
                                        </div>
                                        <span className="badge badge-warning">Needs water</span>
                                    </div>
                                ))}
                                {plantsNeedingWater.length > 3 && (
                                    <Link to="/garden" style={{ display: 'block', textAlign: 'center', paddingTop: 'var(--space-md)' }}>
                                        View all {plantsNeedingWater.length} plants →
                                    </Link>
                                )}
                            </div>
                        </>
                    )}
                </div>

                {/* Sidebar */}
                <div>
                    {/* Top Recommendations */}
                    <div className="glass-card-static mb-lg">
                        <h4 style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <Sparkles size={18} color="var(--primary-400)" />
                            For You
                        </h4>
                        {recommendations.map((plant, index) => (
                            <div
                                key={plant.id}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--space-md)',
                                    padding: 'var(--space-md) 0',
                                    borderBottom: index < recommendations.length - 1 ? '1px solid var(--glass-border)' : 'none'
                                }}
                            >
                                <img
                                    src={plant.image}
                                    alt={plant.name}
                                    style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 'var(--radius-md)',
                                        objectFit: 'cover'
                                    }}
                                />
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{plant.name}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--primary-400)' }}>
                                        {plant.compatibilityScore}% match
                                    </div>
                                </div>
                            </div>
                        ))}
                        <Link
                            to="/recommendations"
                            className="btn btn-primary w-full"
                            style={{ marginTop: 'var(--space-md)' }}
                        >
                            View All Recommendations
                        </Link>
                    </div>

                    {/* My Garden Preview */}
                    <div className="glass-card-static">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                <Flower2 size={18} color="var(--primary-400)" />
                                My Garden
                            </h4>
                            <Link to="/garden" style={{ fontSize: '0.875rem' }}>View all →</Link>
                        </div>

                        {plants.length === 0 ? (
                            <div className="empty-state" style={{ padding: 'var(--space-xl)' }}>
                                <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
                                    Your garden is empty
                                </p>
                                <Link to="/recommendations" className="btn btn-secondary btn-sm">
                                    <Plus size={16} /> Add Plants
                                </Link>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                                {plants.slice(0, 6).map((plant) => (
                                    <img
                                        key={plant.id}
                                        src={plant.image}
                                        alt={plant.name}
                                        title={plant.name}
                                        style={{
                                            width: 48,
                                            height: 48,
                                            borderRadius: 'var(--radius-md)',
                                            objectFit: 'cover',
                                            border: '2px solid var(--glass-border)'
                                        }}
                                    />
                                ))}
                                {plants.length > 6 && (
                                    <div style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 'var(--radius-md)',
                                        background: 'var(--bg-tertiary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.875rem',
                                        fontWeight: 600
                                    }}>
                                        +{plants.length - 6}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
