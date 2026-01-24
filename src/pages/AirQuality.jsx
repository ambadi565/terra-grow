import { useState, useEffect } from 'react';
import {
    Wind,
    Leaf,
    Sun,
    Droplets,
    ThermometerSun,
    TrendingUp,
    TrendingDown,
    AlertCircle,
    CheckCircle,
    Info,
    Plus
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useGarden } from '../context/GardenContext';
import { Link } from 'react-router-dom';

// Air quality estimation based on plants and environment
function estimateAirQuality(plants, userProfile) {
    let score = 40; // Base score
    let factors = [];

    // Plant contribution (air-purifying plants help)
    const airPurifyingPlants = plants.filter(p => p.airPurifying);
    const plantBonus = Math.min(airPurifyingPlants.length * 8, 30);
    score += plantBonus;

    if (airPurifyingPlants.length > 0) {
        factors.push({
            type: 'positive',
            label: `${airPurifyingPlants.length} air-purifying plant${airPurifyingPlants.length > 1 ? 's' : ''}`,
            impact: `+${plantBonus} points`
        });
    }

    // Window contribution
    const windowBonus = Math.min(userProfile.windowCount * 5, 15);
    score += windowBonus;
    if (userProfile.windowCount > 0) {
        factors.push({
            type: 'positive',
            label: `${userProfile.windowCount} window${userProfile.windowCount > 1 ? 's' : ''} for ventilation`,
            impact: `+${windowBonus} points`
        });
    }

    // Sunlight contribution
    const sunlightBonus = Math.min(userProfile.sunlightHours * 2, 10);
    score += sunlightBonus;
    if (userProfile.sunlightHours >= 4) {
        factors.push({
            type: 'positive',
            label: 'Good natural light exposure',
            impact: `+${sunlightBonus} points`
        });
    }

    // Room size consideration
    if (userProfile.spaceSize === 'small' && plants.length > 5) {
        score += 5;
        factors.push({
            type: 'positive',
            label: 'Good plant density for room size',
            impact: '+5 points'
        });
    }

    // Penalties
    if (userProfile.hasObstructions) {
        score -= 5;
        factors.push({
            type: 'negative',
            label: 'Window obstructions reducing airflow',
            impact: '-5 points'
        });
    }

    if (plants.length === 0) {
        factors.push({
            type: 'negative',
            label: 'No plants for air purification',
            impact: 'Consider adding air-purifying plants'
        });
    }

    score = Math.min(100, Math.max(0, score));

    let level, color, label;
    if (score >= 70) {
        level = 'good';
        color = 'var(--success-500)';
        label = 'Good';
    } else if (score >= 45) {
        level = 'moderate';
        color = 'var(--accent-500)';
        label = 'Moderate';
    } else {
        level = 'poor';
        color = 'var(--error-500)';
        label = 'Needs Improvement';
    }

    return { score, level, color, label, factors };
}

function getRecommendations(airQuality, plants, userProfile) {
    const recommendations = [];

    // Plant recommendations
    const airPurifyingPlants = plants.filter(p => p.airPurifying);
    if (airPurifyingPlants.length < 3) {
        recommendations.push({
            title: 'Add More Air-Purifying Plants',
            description: 'Snake plants, pothos, and peace lilies are excellent at filtering indoor air pollutants.',
            priority: 'high',
            icon: Leaf
        });
    }

    // Ventilation
    if (userProfile.windowCount < 2) {
        recommendations.push({
            title: 'Improve Ventilation',
            description: 'Open windows regularly to allow fresh air circulation, especially in the morning.',
            priority: 'medium',
            icon: Wind
        });
    }

    // Light
    if (userProfile.sunlightHours < 3) {
        recommendations.push({
            title: 'Increase Light Exposure',
            description: 'More natural light helps plants photosynthesize and produce oxygen.',
            priority: 'medium',
            icon: Sun
        });
    }

    // Humidity
    if (userProfile.roomType === 'office' || userProfile.roomType === 'bedroom') {
        recommendations.push({
            title: 'Monitor Humidity Levels',
            description: 'Indoor humidity between 40-60% is ideal. Consider humidity-loving plants or a humidifier.',
            priority: 'low',
            icon: Droplets
        });
    }

    // Space optimization
    if (userProfile.spaceSize === 'large' && plants.length < 5) {
        recommendations.push({
            title: 'Utilize Available Space',
            description: 'Your large space could benefit from more plants distributed throughout the room.',
            priority: 'low',
            icon: Plus
        });
    }

    return recommendations;
}

export default function AirQuality() {
    const { user } = useUser();
    const { plants } = useGarden();
    const [airQuality, setAirQuality] = useState(null);
    const [recommendations, setRecommendations] = useState([]);

    useEffect(() => {
        const aq = estimateAirQuality(plants, user);
        setAirQuality(aq);
        setRecommendations(getRecommendations(aq, plants, user));
    }, [plants, user]);

    if (!airQuality) return null;

    const airPurifyingPlants = plants.filter(p => p.airPurifying);

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1 className="page-title">
                    <Wind size={32} style={{ marginRight: 'var(--space-sm)', color: 'var(--primary-400)' }} />
                    Indoor Air Quality
                </h1>
                <p className="page-subtitle">
                    Software-based estimation of your indoor air conditions
                </p>
            </div>

            <div className="grid grid-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
                {/* Main Score Card */}
                <div className="glass-card" style={{ gridColumn: 'span 2' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2xl)' }}>
                        {/* Score Circle */}
                        <div style={{ position: 'relative', width: 180, height: 180 }}>
                            <svg viewBox="0 0 180 180" style={{ transform: 'rotate(-90deg)' }}>
                                <circle
                                    cx="90"
                                    cy="90"
                                    r="80"
                                    fill="none"
                                    stroke="var(--bg-tertiary)"
                                    strokeWidth="12"
                                />
                                <circle
                                    cx="90"
                                    cy="90"
                                    r="80"
                                    fill="none"
                                    stroke={airQuality.color}
                                    strokeWidth="12"
                                    strokeLinecap="round"
                                    strokeDasharray={`${(airQuality.score / 100) * 502} 502`}
                                    style={{ transition: 'stroke-dasharray 1s ease' }}
                                />
                            </svg>
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <span style={{ fontSize: '3rem', fontWeight: 800, color: airQuality.color }}>
                                    {airQuality.score}
                                </span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>out of 100</span>
                            </div>
                        </div>

                        {/* Status Info */}
                        <div style={{ flex: 1 }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-md)',
                                marginBottom: 'var(--space-md)'
                            }}>
                                {airQuality.level === 'good' ? (
                                    <CheckCircle size={32} color={airQuality.color} />
                                ) : airQuality.level === 'moderate' ? (
                                    <Info size={32} color={airQuality.color} />
                                ) : (
                                    <AlertCircle size={32} color={airQuality.color} />
                                )}
                                <h2 style={{ color: airQuality.color }}>{airQuality.label}</h2>
                            </div>

                            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-lg)' }}>
                                {airQuality.level === 'good'
                                    ? 'Your indoor environment is well-optimized with plants that help purify the air.'
                                    : airQuality.level === 'moderate'
                                        ? 'Your air quality is acceptable, but there\'s room for improvement.'
                                        : 'Consider adding more air-purifying plants and improving ventilation.'}
                            </p>

                            {/* Quick Stats */}
                            <div style={{ display: 'flex', gap: 'var(--space-xl)' }}>
                                <div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary-400)' }}>
                                        {airPurifyingPlants.length}
                                    </div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                        Air-Purifying Plants
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--secondary-400)' }}>
                                        {user.windowCount}
                                    </div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                        Windows
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent-400)' }}>
                                        {user.sunlightHours}h
                                    </div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                        Daily Sunlight
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contributing Factors */}
                <div className="glass-card-static">
                    <h3 style={{ marginBottom: 'var(--space-lg)' }}>Contributing Factors</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                        {airQuality.factors.map((factor, index) => (
                            <div
                                key={index}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: 'var(--space-md)',
                                    background: factor.type === 'positive'
                                        ? 'rgba(16, 185, 129, 0.1)'
                                        : 'rgba(239, 68, 68, 0.1)',
                                    borderRadius: 'var(--radius-md)'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                    {factor.type === 'positive' ? (
                                        <TrendingUp size={18} color="var(--success-500)" />
                                    ) : (
                                        <TrendingDown size={18} color="var(--error-500)" />
                                    )}
                                    <span style={{ fontSize: '0.875rem' }}>{factor.label}</span>
                                </div>
                                <span style={{
                                    fontSize: '0.75rem',
                                    color: factor.type === 'positive' ? 'var(--success-500)' : 'var(--error-500)',
                                    fontWeight: 600
                                }}>
                                    {factor.impact}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recommendations */}
                <div className="glass-card-static">
                    <h3 style={{ marginBottom: 'var(--space-lg)' }}>Recommendations</h3>
                    {recommendations.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            {recommendations.map((rec, index) => (
                                <div
                                    key={index}
                                    style={{
                                        padding: 'var(--space-md)',
                                        background: 'var(--bg-tertiary)',
                                        borderRadius: 'var(--radius-md)',
                                        borderLeft: `3px solid ${rec.priority === 'high' ? 'var(--error-500)' :
                                                rec.priority === 'medium' ? 'var(--accent-500)' : 'var(--primary-500)'
                                            }`
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-xs)' }}>
                                        <rec.icon size={16} color="var(--primary-400)" />
                                        <strong style={{ fontSize: '0.875rem' }}>{rec.title}</strong>
                                    </div>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                        {rec.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--text-muted)' }}>
                            <CheckCircle size={32} color="var(--success-500)" style={{ marginBottom: 'var(--space-md)' }} />
                            <p>Great job! Your indoor environment is well-optimized.</p>
                        </div>
                    )}
                </div>

                {/* Air-Purifying Plants in Garden */}
                <div className="glass-card-static" style={{ gridColumn: 'span 2' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                        <h3>Your Air-Purifying Plants</h3>
                        <Link to="/recommendations" className="btn btn-sm btn-primary">
                            <Plus size={16} /> Add More
                        </Link>
                    </div>

                    {airPurifyingPlants.length > 0 ? (
                        <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
                            {airPurifyingPlants.map(plant => (
                                <div
                                    key={plant.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--space-md)',
                                        padding: 'var(--space-md)',
                                        background: 'var(--bg-tertiary)',
                                        borderRadius: 'var(--radius-md)'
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
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{plant.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--primary-400)' }}>
                                            🌬️ Air Purifying
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--text-muted)' }}>
                            <Leaf size={48} style={{ marginBottom: 'var(--space-md)', opacity: 0.5 }} />
                            <p style={{ marginBottom: 'var(--space-md)' }}>
                                You don't have any air-purifying plants yet.
                            </p>
                            <Link to="/recommendations?filter=air-purifying" className="btn btn-primary">
                                Browse Air-Purifying Plants
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Disclaimer */}
            <div style={{
                marginTop: 'var(--space-xl)',
                padding: 'var(--space-md)',
                background: 'rgba(59, 130, 246, 0.1)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                color: 'var(--text-muted)'
            }}>
                <Info size={16} style={{ display: 'inline', marginRight: 'var(--space-sm)' }} />
                <strong>Note:</strong> This is a software-based estimation using your profile data and plant information.
                For accurate air quality measurements, consider using a dedicated air quality monitor device.
            </div>
        </div>
    );
}
