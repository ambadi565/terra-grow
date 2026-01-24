import { useState } from 'react';
import {
    Library,
    Search,
    Filter,
    Droplets,
    Sun,
    Heart,
    AlertTriangle,
    X,
    Plus
} from 'lucide-react';
import { getAllPlants, searchPlants, getCategories } from '../services/plantApi';
import { useGarden } from '../context/GardenContext';

export default function PlantLibrary() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedDifficulty, setSelectedDifficulty] = useState('all');
    const [showMedicinalOnly, setShowMedicinalOnly] = useState(false);
    const [showPetSafeOnly, setShowPetSafeOnly] = useState(false);
    const [selectedPlant, setSelectedPlant] = useState(null);
    const { addPlant, plants: gardenPlants } = useGarden();

    const allPlants = getAllPlants();
    const categories = ['all', ...getCategories()];

    const filteredPlants = allPlants.filter(plant => {
        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            if (!plant.name.toLowerCase().includes(query) &&
                !plant.scientificName.toLowerCase().includes(query) &&
                !plant.tags.some(tag => tag.includes(query))) {
                return false;
            }
        }

        // Category filter
        if (selectedCategory !== 'all' && plant.category !== selectedCategory) {
            return false;
        }

        // Difficulty filter
        if (selectedDifficulty !== 'all' && plant.difficulty !== selectedDifficulty) {
            return false;
        }

        // Medicinal filter
        if (showMedicinalOnly && !plant.medicinal) {
            return false;
        }

        // Pet safe filter
        if (showPetSafeOnly && plant.toxicToPets) {
            return false;
        }

        return true;
    });

    const isInGarden = (plantId) => gardenPlants.some(p => p.id === plantId);

    const handleAddToGarden = (plant) => {
        addPlant(plant);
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
                    <Library size={32} style={{ marginRight: 'var(--space-sm)', color: 'var(--primary-400)' }} />
                    Plant Library
                </h1>
                <p className="page-subtitle">
                    Explore our comprehensive database of {allPlants.length} indoor plants
                </p>
            </div>

            {/* Search and Filters */}
            <div className="glass-card-static mb-xl">
                <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)', flexWrap: 'wrap' }}>
                    {/* Search */}
                    <div style={{ flex: 1, minWidth: 250, position: 'relative' }}>
                        <Search
                            size={18}
                            style={{
                                position: 'absolute',
                                left: 16,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: 'var(--text-muted)'
                            }}
                        />
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Search plants by name or tag..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ paddingLeft: 44 }}
                        />
                    </div>

                    {/* Category Filter */}
                    <select
                        className="form-input"
                        style={{ width: 'auto', minWidth: 150 }}
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>
                                {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                            </option>
                        ))}
                    </select>

                    {/* Difficulty Filter */}
                    <select
                        className="form-input"
                        style={{ width: 'auto', minWidth: 150 }}
                        value={selectedDifficulty}
                        onChange={(e) => setSelectedDifficulty(e.target.value)}
                    >
                        <option value="all">All Difficulties</option>
                        <option value="easy">Easy</option>
                        <option value="moderate">Moderate</option>
                        <option value="challenging">Challenging</option>
                    </select>
                </div>

                {/* Toggle Filters */}
                <div style={{ display: 'flex', gap: 'var(--space-lg)', flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={showMedicinalOnly}
                            onChange={(e) => setShowMedicinalOnly(e.target.checked)}
                            style={{ accentColor: 'var(--primary-500)' }}
                        />
                        <Heart size={16} color="var(--primary-400)" />
                        <span>Medicinal Plants</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={showPetSafeOnly}
                            onChange={(e) => setShowPetSafeOnly(e.target.checked)}
                            style={{ accentColor: 'var(--primary-500)' }}
                        />
                        <span>🐾 Pet Safe Only</span>
                    </label>
                </div>

                <div style={{ marginTop: 'var(--space-md)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    Showing {filteredPlants.length} of {allPlants.length} plants
                </div>
            </div>

            {/* Plant Grid */}
            <div className="grid grid-4 stagger">
                {filteredPlants.map((plant) => (
                    <div
                        key={plant.id}
                        className="plant-card"
                        onClick={() => setSelectedPlant(plant)}
                        style={{ cursor: 'pointer' }}
                    >
                        <div className="plant-card-image">
                            <img src={plant.image} alt={plant.name} />
                            {plant.medicinal && (
                                <div className="plant-card-badge" style={{ background: 'var(--primary-500)' }}>
                                    💚 Medicinal
                                </div>
                            )}
                            {plant.toxicToPets && (
                                <div style={{
                                    position: 'absolute',
                                    bottom: 'var(--space-md)',
                                    left: 'var(--space-md)',
                                    background: 'rgba(239, 68, 68, 0.9)',
                                    padding: '2px 8px',
                                    borderRadius: 'var(--radius-full)',
                                    fontSize: '0.7rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}>
                                    <AlertTriangle size={12} /> Toxic to pets
                                </div>
                            )}
                        </div>
                        <div className="plant-card-content">
                            <h4 className="plant-card-title">{plant.name}</h4>
                            <p className="plant-card-subtitle">{plant.scientificName}</p>
                            <div className="plant-card-meta">
                                <span className="plant-meta-item">
                                    <Droplets size={14} />
                                    {plant.waterFrequency}
                                </span>
                                <span className="plant-meta-item" style={{ color: getDifficultyColor(plant.difficulty) }}>
                                    {plant.difficulty}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredPlants.length === 0 && (
                <div className="empty-state">
                    <div className="empty-state-icon">
                        <Search size={40} />
                    </div>
                    <h3 className="empty-state-title">No plants found</h3>
                    <p className="empty-state-text">Try adjusting your search or filters.</p>
                    <button className="btn btn-primary" onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('all');
                        setSelectedDifficulty('all');
                        setShowMedicinalOnly(false);
                        setShowPetSafeOnly(false);
                    }}>
                        Clear Filters
                    </button>
                </div>
            )}

            {/* Plant Detail Modal */}
            {selectedPlant && (
                <div className="modal-overlay open" onClick={() => setSelectedPlant(null)}>
                    <div
                        className="modal"
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: 700, maxHeight: '90vh', overflow: 'auto' }}
                    >
                        <div className="modal-header">
                            <h3>{selectedPlant.name}</h3>
                            <button className="btn btn-icon btn-ghost" onClick={() => setSelectedPlant(null)}>
                                <X size={20} />
                            </button>
                        </div>

                        <img
                            src={selectedPlant.image}
                            alt={selectedPlant.name}
                            style={{
                                width: '100%',
                                height: 250,
                                objectFit: 'cover',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: 'var(--space-lg)'
                            }}
                        />

                        <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
                            {selectedPlant.scientificName}
                        </p>

                        <p style={{ marginBottom: 'var(--space-lg)', lineHeight: 1.6 }}>
                            {selectedPlant.description}
                        </p>

                        {/* Quick Info */}
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            gap: 'var(--space-md)',
                            marginBottom: 'var(--space-lg)'
                        }}>
                            <div className="glass-card-static" style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                                <Droplets size={20} color="var(--secondary-400)" />
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 'var(--space-xs)' }}>Water</div>
                                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedPlant.waterFrequency}</div>
                            </div>
                            <div className="glass-card-static" style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                                <Sun size={20} color="var(--accent-400)" />
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 'var(--space-xs)' }}>Light</div>
                                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedPlant.sunlight.split(' ')[0]}</div>
                            </div>
                            <div className="glass-card-static" style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                                <span style={{ fontSize: '1.25rem' }}>💧</span>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 'var(--space-xs)' }}>Humidity</div>
                                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedPlant.humidity}</div>
                            </div>
                            <div className="glass-card-static" style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                                <span style={{ fontSize: '1.25rem' }}>🌡️</span>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 'var(--space-xs)' }}>Temp</div>
                                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{selectedPlant.temperature}</div>
                            </div>
                        </div>

                        {/* Features */}
                        <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', marginBottom: 'var(--space-lg)' }}>
                            {selectedPlant.airPurifying && <span className="badge badge-primary">🌬️ Air Purifying</span>}
                            {selectedPlant.medicinal && <span className="badge badge-primary">💚 Medicinal</span>}
                            {!selectedPlant.toxicToPets && <span className="badge badge-primary">🐾 Pet Safe</span>}
                            {selectedPlant.toxicToPets && <span className="badge badge-error">⚠️ Toxic to Pets</span>}
                            {selectedPlant.tags.slice(0, 4).map(tag => (
                                <span key={tag} className="badge badge-info">{tag}</span>
                            ))}
                        </div>

                        {/* Medicinal Uses */}
                        {selectedPlant.medicinal && selectedPlant.medicinalUses && (
                            <div style={{ marginBottom: 'var(--space-lg)' }}>
                                <h4 style={{ marginBottom: 'var(--space-md)' }}>💚 Medicinal Uses</h4>
                                <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                    {selectedPlant.medicinalUses.map(use => (
                                        <span key={use} className="badge badge-primary">{use}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Care Guide */}
                        {selectedPlant.careGuide && (
                            <div style={{ marginBottom: 'var(--space-lg)' }}>
                                <h4 style={{ marginBottom: 'var(--space-md)' }}>📖 Care Guide</h4>
                                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                                    <p style={{ marginBottom: 'var(--space-sm)' }}>
                                        <strong>💧 Watering:</strong> {selectedPlant.careGuide.watering}
                                    </p>
                                    <p style={{ marginBottom: 'var(--space-sm)' }}>
                                        <strong>☀️ Light:</strong> {selectedPlant.careGuide.light}
                                    </p>
                                    <p style={{ marginBottom: 'var(--space-sm)' }}>
                                        <strong>🌱 Soil:</strong> {selectedPlant.careGuide.soil}
                                    </p>
                                    <p>
                                        <strong>🧪 Fertilizer:</strong> {selectedPlant.careGuide.fertilizer}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Add to Garden Button */}
                        {isInGarden(selectedPlant.id) ? (
                            <button className="btn btn-secondary w-full" disabled>
                                ✓ Already in Your Garden
                            </button>
                        ) : (
                            <button
                                className="btn btn-primary w-full"
                                onClick={() => {
                                    handleAddToGarden(selectedPlant);
                                    setSelectedPlant(null);
                                }}
                            >
                                <Plus size={18} /> Add to My Garden
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
