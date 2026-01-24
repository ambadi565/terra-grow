import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import {
    Sparkles,
    Filter,
    Plus,
    Check,
    X,
    Droplets,
    Sun,
    Heart,
    AlertTriangle
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useGarden } from '../context/GardenContext';
import { getRecommendedPlants } from '../services/plantApi';

export default function Recommendations() {
    const { user } = useUser();
    const { plants: gardenPlants, addPlant } = useGarden();
    const location = useLocation();
    const [recommendations, setRecommendations] = useState([]);
    const [filter, setFilter] = useState('all');
    const [addedPlants, setAddedPlants] = useState(new Set());

    // Set filter from query string on mount
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const filterParam = params.get('filter');
        if (filterParam) setFilter(filterParam);
    }, [location.search]);

    useEffect(() => {
        const recs = getRecommendedPlants(user);
        setRecommendations(recs);

        // Track already added plants
        const added = new Set(gardenPlants.map(p => p.id));
        setAddedPlants(added);
    }, [user, gardenPlants]);

    const filteredRecommendations = recommendations.filter(plant => {
        if (filter === 'all') return true;
        if (filter === 'easy') return plant.difficulty === 'easy';
        if (filter === 'pet-safe') return !plant.toxicToPets;
        if (filter === 'air-purifying') return plant.airPurifying;
        if (filter === 'medicinal') return plant.medicinal;
        return true;
    });

    const handleAddPlant = (plant) => {
        addPlant(plant);
        setAddedPlants(prev => new Set([...prev, plant.id]));
    };

    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case 'easy': return 'var(--success-500)';
            case 'moderate': return 'var(--accent-500)';
            case 'challenging': return 'var(--error-500)';
            default: return 'var(--text-muted)';
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1 className="page-title">
                    <Sparkles size={32} style={{ marginRight: 'var(--space-sm)', color: 'var(--primary-400)' }} />
                    Plant Recommendations
                </h1>
                <p className="page-subtitle">
                    All {recommendations.length} plants sorted by your preferences - highest compatibility first!
                </p>
            </div>

            {/* Filters */}
            <div className="glass-card-static mb-xl">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-md)', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                    <Filter size={20} color="var(--text-muted)" />
                    <button
                        className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setFilter('all')}
                    >
                        All Plants
                    </button>
                    <button
                        className={`btn btn-sm ${filter === 'easy' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setFilter('easy')}
                    >
                        Easy Care
                    </button>
                    <button
                        className={`btn btn-sm ${filter === 'pet-safe' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setFilter('pet-safe')}
                    >
                        🐾 Pet Safe
                    </button>
                    <button
                        className={`btn btn-sm ${filter === 'air-purifying' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setFilter('air-purifying')}
                    >
                        🌬️ Air Purifying
                    </button>
                    <button
                        className={`btn btn-sm ${filter === 'medicinal' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setFilter('medicinal')}
                    >
                        💚 Medicinal
                    </button>
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    Showing {filteredRecommendations.length} of {recommendations.length} plants
                </div>
            </div>

            {/* Recommendation Grid */}
            <div className="grid grid-3 stagger">
                {filteredRecommendations.map((plant) => (
                    <div key={plant.id} className="plant-card">
                        <div className="plant-card-image">
                            <img src={plant.image} alt={plant.name} />
                            <div className="plant-card-badge" style={{
                                background: `linear-gradient(135deg, var(--primary-500), var(--primary-600))`
                            }}>
                                {plant.compatibilityScore}% Match
                            </div>
                            {plant.toxicToPets && (
                                <div style={{
                                    position: 'absolute',
                                    top: 'var(--space-md)',
                                    left: 'var(--space-md)',
                                    background: 'rgba(239, 68, 68, 0.9)',
                                    padding: '2px 8px',
                                    borderRadius: 'var(--radius-full)',
                                    fontSize: '0.7rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}>
                                    <AlertTriangle size={12} /> Not pet-safe
                                </div>
                            )}
                        </div>
                        <div className="plant-card-content">
                            <h4 className="plant-card-title">{plant.name}</h4>
                            <p className="plant-card-subtitle">{plant.scientificName}</p>

                            <div className="plant-card-meta mb-md">
                                <span className="plant-meta-item">
                                    <Droplets size={14} />
                                    {plant.waterFrequency}
                                </span>
                                <span className="plant-meta-item">
                                    <Sun size={14} />
                                    {plant.sunlight.split(' ')[0]}
                                </span>
                                <span className="plant-meta-item" style={{ color: getDifficultyColor(plant.difficulty) }}>
                                    {plant.difficulty}
                                </span>
                            </div>

                            {/* Match Reasons */}
                            {plant.matchReasons.length > 0 && (
                                <div style={{ marginBottom: 'var(--space-md)' }}>
                                    {plant.matchReasons.map((reason, i) => (
                                        <div
                                            key={i}
                                            style={{
                                                fontSize: '0.75rem',
                                                color: 'var(--primary-400)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 'var(--space-xs)',
                                                marginBottom: '2px'
                                            }}
                                        >
                                            <Check size={12} /> {reason}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Tags */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-xs)', marginBottom: 'var(--space-md)' }}>
                                {plant.tags.slice(0, 3).map(tag => (
                                    <span key={tag} className="badge badge-primary">{tag}</span>
                                ))}
                            </div>

                            {/* Add Button */}
                            {addedPlants.has(plant.id) ? (
                                <button className="btn btn-secondary w-full" disabled>
                                    <Check size={16} /> Added to Garden
                                </button>
                            ) : (
                                <button
                                    className="btn btn-primary w-full"
                                    onClick={() => handleAddPlant(plant)}
                                >
                                    <Plus size={16} /> Add to My Garden
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {filteredRecommendations.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon">
                        <Sparkles size={40} />
                    </div>
                    <h3 className="empty-state-title">No plants match this filter</h3>
                    <p className="empty-state-text">Try adjusting your filters to see more recommendations.</p>
                    <button className="btn btn-primary" onClick={() => setFilter('all')}>
                        Show All Plants
                    </button>
                </div>
            )}
        </div>
    );
}
