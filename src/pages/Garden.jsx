import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Flower2,
    Droplets,
    Sun,
    Trash2,
    Heart,
    Plus,
    Calendar,
    MoreVertical,
    CheckCircle,
    AlertCircle,
    Sparkles
} from 'lucide-react';
import { useGarden } from '../context/GardenContext';

export default function Garden() {
    const { plants, waterPlant, removePlant, updatePlant } = useGarden();
    const [selectedPlant, setSelectedPlant] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

    const getHealthStatus = (plant) => {
        if (!plant.lastWatered) {
            return { status: 'needs-attention', label: 'Needs water', color: 'var(--accent-500)' };
        }

        const daysSinceWatered = Math.floor((new Date() - new Date(plant.lastWatered)) / (1000 * 60 * 60 * 24));

        if (daysSinceWatered > 7) {
            return { status: 'needs-attention', label: 'Needs water', color: 'var(--error-500)' };
        } else if (daysSinceWatered > 3) {
            return { status: 'ok', label: 'Check soon', color: 'var(--accent-500)' };
        } else {
            return { status: 'healthy', label: 'Healthy', color: 'var(--success-500)' };
        }
    };

    const formatLastWatered = (date) => {
        if (!date) return 'Never';
        const days = Math.floor((new Date() - new Date(date)) / (1000 * 60 * 60 * 24));
        if (days === 0) return 'Today';
        if (days === 1) return 'Yesterday';
        return `${days} days ago`;
    };

    const handleWater = (plantId, e) => {
        e.stopPropagation();
        waterPlant(plantId);
    };

    const handleDelete = (plantId) => {
        removePlant(plantId);
        setShowDeleteConfirm(null);
        setSelectedPlant(null);
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <h1 className="page-title">
                        <Flower2 size={32} style={{ marginRight: 'var(--space-sm)', color: 'var(--primary-400)' }} />
                        My Garden
                    </h1>
                    <p className="page-subtitle">
                        {plants.length} plant{plants.length !== 1 ? 's' : ''} in your collection
                    </p>
                </div>
                <Link to="/recommendations" className="btn btn-primary">
                    <Plus size={20} /> Add Plants
                </Link>
            </div>

            {plants.length === 0 ? (
                <div className="glass-card-static text-center" style={{ padding: 'var(--space-3xl)' }}>
                    <div className="empty-state-icon">
                        <Flower2 size={48} />
                    </div>
                    <h3 className="empty-state-title">Your garden is empty</h3>
                    <p className="empty-state-text">Start building your indoor garden with personalized plant recommendations.</p>
                    <Link to="/recommendations" className="btn btn-primary btn-lg">
                        <Sparkles size={20} /> Get Recommendations
                    </Link>
                </div>
            ) : (
                <div className="grid grid-3 stagger">
                    {plants.map((plant) => {
                        const health = getHealthStatus(plant);
                        return (
                            <div
                                key={plant.id}
                                className="plant-card"
                                onClick={() => setSelectedPlant(plant)}
                                style={{ cursor: 'pointer' }}
                            >
                                <div className="plant-card-image">
                                    <img src={plant.image} alt={plant.name} />
                                    <div
                                        className="plant-card-badge"
                                        style={{ background: health.color }}
                                    >
                                        {health.label}
                                    </div>
                                </div>
                                <div className="plant-card-content">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <h4 className="plant-card-title">{plant.name}</h4>
                                            <p className="plant-card-subtitle">{plant.scientificName}</p>
                                        </div>
                                        <button
                                            className="btn btn-icon btn-ghost"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setShowDeleteConfirm(plant.id);
                                            }}
                                        >
                                            <MoreVertical size={18} />
                                        </button>
                                    </div>

                                    <div className="plant-card-meta mb-md">
                                        <span className="plant-meta-item">
                                            <Droplets size={14} />
                                            {formatLastWatered(plant.lastWatered)}
                                        </span>
                                        <span className="plant-meta-item">
                                            <Calendar size={14} />
                                            Added {new Date(plant.addedAt).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <button
                                        className="btn btn-primary w-full"
                                        onClick={(e) => handleWater(plant.id, e)}
                                    >
                                        <Droplets size={16} /> Water Now
                                    </button>
                                </div>

                                {/* Delete confirmation */}
                                {showDeleteConfirm === plant.id && (
                                    <div
                                        style={{
                                            position: 'absolute',
                                            inset: 0,
                                            background: 'rgba(0,0,0,0.9)',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            borderRadius: 'var(--radius-lg)',
                                            padding: 'var(--space-xl)'
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <Trash2 size={32} color="var(--error-500)" style={{ marginBottom: 'var(--space-md)' }} />
                                        <p style={{ marginBottom: 'var(--space-lg)', textAlign: 'center' }}>
                                            Remove {plant.name} from your garden?
                                        </p>
                                        <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                                            <button
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => setShowDeleteConfirm(null)}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                className="btn btn-sm"
                                                style={{ background: 'var(--error-500)', color: 'white' }}
                                                onClick={() => handleDelete(plant.id)}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Plant Detail Modal */}
            {selectedPlant && (
                <div
                    className="modal-overlay open"
                    onClick={() => setSelectedPlant(null)}
                >
                    <div
                        className="modal"
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: '600px' }}
                    >
                        <div className="modal-header">
                            <h3>{selectedPlant.name}</h3>
                            <button
                                className="btn btn-icon btn-ghost"
                                onClick={() => setSelectedPlant(null)}
                            >
                                ×
                            </button>
                        </div>

                        <img
                            src={selectedPlant.image}
                            alt={selectedPlant.name}
                            style={{
                                width: '100%',
                                height: 200,
                                objectFit: 'cover',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: 'var(--space-lg)'
                            }}
                        />

                        <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
                            {selectedPlant.scientificName}
                        </p>

                        <p style={{ marginBottom: 'var(--space-lg)' }}>
                            {selectedPlant.description}
                        </p>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, 1fr)',
                            gap: 'var(--space-md)',
                            marginBottom: 'var(--space-lg)'
                        }}>
                            <div className="glass-card-static" style={{ padding: 'var(--space-md)' }}>
                                <Droplets size={20} color="var(--secondary-400)" />
                                <div style={{ fontWeight: 600, marginTop: 'var(--space-xs)' }}>Water</div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{selectedPlant.waterFrequency}</div>
                            </div>
                            <div className="glass-card-static" style={{ padding: 'var(--space-md)' }}>
                                <Sun size={20} color="var(--accent-400)" />
                                <div style={{ fontWeight: 600, marginTop: 'var(--space-xs)' }}>Light</div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{selectedPlant.sunlight}</div>
                            </div>
                        </div>

                        {selectedPlant.careGuide && (
                            <div>
                                <h4 style={{ marginBottom: 'var(--space-md)' }}>Care Guide</h4>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    <p style={{ marginBottom: 'var(--space-sm)' }}><strong>Watering:</strong> {selectedPlant.careGuide.watering}</p>
                                    <p style={{ marginBottom: 'var(--space-sm)' }}><strong>Light:</strong> {selectedPlant.careGuide.light}</p>
                                    <p><strong>Soil:</strong> {selectedPlant.careGuide.soil}</p>
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-xl)' }}>
                            <button
                                className="btn btn-primary"
                                style={{ flex: 1 }}
                                onClick={() => {
                                    waterPlant(selectedPlant.id);
                                    setSelectedPlant(null);
                                }}
                            >
                                <Droplets size={16} /> Mark as Watered
                            </button>
                            <button
                                className="btn btn-secondary"
                                onClick={() => {
                                    setShowDeleteConfirm(selectedPlant.id);
                                    setSelectedPlant(null);
                                }}
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
