import { useState, useRef, useEffect } from 'react';
import {
    Palette,
    Maximize2,
    RotateCcw,
    Camera,
    Move,
    Trash2,
    Plus,
    Save,
    Download,
    Grid3X3,
    Eye
} from 'lucide-react';
import { useGarden } from '../context/GardenContext';
import { getAllPlants } from '../services/plantApi';

const roomShapes = [
    { id: 'rectangle', name: 'Rectangle', width: 600, height: 400 },
    { id: 'square', name: 'Square', width: 500, height: 500 },
    { id: 'lshape', name: 'L-Shape', width: 600, height: 500 }
];

export default function VirtualGarden() {
    const { plants: gardenPlants } = useGarden();
    const allPlants = getAllPlants();
    const canvasRef = useRef(null);

    const [roomConfig, setRoomConfig] = useState({
        width: 600,
        height: 400,
        shape: 'rectangle'
    });

    const [placedPlants, setPlacedPlants] = useState([]);
    const [selectedPlantToPlace, setSelectedPlantToPlace] = useState(null);
    const [draggedPlant, setDraggedPlant] = useState(null);
    const [showARMode, setShowARMode] = useState(false);
    const [showGrid, setShowGrid] = useState(true);

    const handleCanvasClick = (e) => {
        if (!selectedPlantToPlace) return;

        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const newPlant = {
            id: Date.now(),
            plantId: selectedPlantToPlace.id,
            name: selectedPlantToPlace.name,
            image: selectedPlantToPlace.image,
            x,
            y,
            scale: 1
        };

        setPlacedPlants(prev => [...prev, newPlant]);
        setSelectedPlantToPlace(null);
    };

    const handleDragStart = (e, plant) => {
        e.dataTransfer.setData('text/plain', JSON.stringify(plant));
        setDraggedPlant(plant);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        try {
            const plant = JSON.parse(e.dataTransfer.getData('text/plain'));
            const newPlant = {
                id: Date.now(),
                plantId: plant.id,
                name: plant.name,
                image: plant.image,
                x,
                y,
                scale: 1
            };
            setPlacedPlants(prev => [...prev, newPlant]);
        } catch (err) {
            console.error('Drop error:', err);
        }
        setDraggedPlant(null);
    };

    const handleRemovePlant = (plantInstanceId) => {
        setPlacedPlants(prev => prev.filter(p => p.id !== plantInstanceId));
    };

    const handleClearAll = () => {
        setPlacedPlants([]);
    };

    const handleExport = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = roomConfig.width;
        canvas.height = roomConfig.height;

        // Draw background
        ctx.fillStyle = '#1a2420';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw grid
        if (showGrid) {
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.2)';
            ctx.lineWidth = 1;
            for (let x = 0; x < canvas.width; x += 50) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, canvas.height);
                ctx.stroke();
            }
            for (let y = 0; y < canvas.height; y += 50) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(canvas.width, y);
                ctx.stroke();
            }
        }

        // Draw plants as circles with labels
        placedPlants.forEach(plant => {
            ctx.fillStyle = 'var(--primary-500)';
            ctx.beginPath();
            ctx.arc(plant.x, plant.y, 25, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'white';
            ctx.font = '10px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(plant.name, plant.x, plant.y + 40);
        });

        // Download
        const link = document.createElement('a');
        link.download = 'virtual-garden.png';
        link.href = canvas.toDataURL();
        link.click();
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1 className="page-title">
                    <Palette size={32} style={{ marginRight: 'var(--space-sm)', color: 'var(--primary-400)' }} />
                    Virtual Garden
                </h1>
                <p className="page-subtitle">
                    Design your indoor garden layout and visualize plant placement
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 'var(--space-xl)' }}>
                {/* Canvas Area */}
                <div>
                    {/* Toolbar */}
                    <div className="glass-card-static mb-md" style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: 'var(--space-md) var(--space-lg)'
                    }}>
                        <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                            <select
                                className="form-input"
                                style={{ width: 'auto', padding: 'var(--space-sm) var(--space-md)' }}
                                value={roomConfig.shape}
                                onChange={(e) => {
                                    const shape = roomShapes.find(s => s.id === e.target.value);
                                    setRoomConfig({ ...roomConfig, shape: e.target.value, width: shape.width, height: shape.height });
                                }}
                            >
                                {roomShapes.map(shape => (
                                    <option key={shape.id} value={shape.id}>{shape.name}</option>
                                ))}
                            </select>
                            <button
                                className={`btn btn-sm ${showGrid ? 'btn-primary' : 'btn-ghost'}`}
                                onClick={() => setShowGrid(!showGrid)}
                            >
                                <Grid3X3 size={16} />
                            </button>
                        </div>
                        <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                            <button className="btn btn-sm btn-ghost" onClick={handleClearAll}>
                                <RotateCcw size={16} /> Reset
                            </button>
                            <button className="btn btn-sm btn-secondary" onClick={handleExport}>
                                <Download size={16} /> Export
                            </button>
                            <button
                                className={`btn btn-sm ${showARMode ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setShowARMode(!showARMode)}
                            >
                                <Camera size={16} /> AR Preview
                            </button>
                        </div>
                    </div>

                    {/* Canvas */}
                    {!showARMode ? (
                        <div
                            ref={canvasRef}
                            className="glass-card-static"
                            style={{
                                width: roomConfig.width,
                                height: roomConfig.height,
                                position: 'relative',
                                overflow: 'hidden',
                                cursor: selectedPlantToPlace ? 'crosshair' : 'default',
                                background: 'var(--bg-tertiary)'
                            }}
                            onClick={handleCanvasClick}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleDrop}
                        >
                            {/* Grid Lines */}
                            {showGrid && (
                                <svg style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                                    <defs>
                                        <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                                            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(16, 185, 129, 0.15)" strokeWidth="1" />
                                        </pattern>
                                    </defs>
                                    <rect width="100%" height="100%" fill="url(#grid)" />
                                </svg>
                            )}

                            {/* Room Label */}
                            <div style={{
                                position: 'absolute',
                                top: 'var(--space-md)',
                                left: 'var(--space-md)',
                                fontSize: '0.75rem',
                                color: 'var(--text-muted)'
                            }}>
                                {roomConfig.width}px × {roomConfig.height}px
                            </div>

                            {/* Placed Plants */}
                            {placedPlants.map((plant) => (
                                <div
                                    key={plant.id}
                                    style={{
                                        position: 'absolute',
                                        left: plant.x - 30,
                                        top: plant.y - 30,
                                        width: 60,
                                        height: 60,
                                        cursor: 'move'
                                    }}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, plant)}
                                >
                                    <img
                                        src={plant.image}
                                        alt={plant.name}
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            borderRadius: 'var(--radius-full)',
                                            objectFit: 'cover',
                                            border: '3px solid var(--primary-500)',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                                        }}
                                    />
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleRemovePlant(plant.id);
                                        }}
                                        style={{
                                            position: 'absolute',
                                            top: -8,
                                            right: -8,
                                            width: 20,
                                            height: 20,
                                            borderRadius: 'var(--radius-full)',
                                            background: 'var(--error-500)',
                                            color: 'white',
                                            border: 'none',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '12px'
                                        }}
                                    >
                                        ×
                                    </button>
                                    <div style={{
                                        position: 'absolute',
                                        bottom: -20,
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        fontSize: '0.7rem',
                                        color: 'var(--text-secondary)',
                                        whiteSpace: 'nowrap',
                                        background: 'var(--bg-secondary)',
                                        padding: '2px 6px',
                                        borderRadius: 'var(--radius-sm)'
                                    }}>
                                        {plant.name}
                                    </div>
                                </div>
                            ))}

                            {/* Empty State */}
                            {placedPlants.length === 0 && (
                                <div style={{
                                    position: 'absolute',
                                    inset: 0,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--text-muted)',
                                    pointerEvents: 'none'
                                }}>
                                    <Move size={48} style={{ marginBottom: 'var(--space-md)', opacity: 0.5 }} />
                                    <p>Drag plants here or click to place</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* AR Mode */
                        <div className="glass-card-static" style={{
                            width: roomConfig.width,
                            height: roomConfig.height,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'linear-gradient(135deg, var(--bg-tertiary), var(--bg-secondary))'
                        }}>
                            <Camera size={64} style={{ color: 'var(--primary-500)', marginBottom: 'var(--space-lg)' }} />
                            <h3 style={{ marginBottom: 'var(--space-md)' }}>AR Preview Mode</h3>
                            <p style={{ color: 'var(--text-muted)', textAlign: 'center', maxWidth: 400, marginBottom: 'var(--space-lg)' }}>
                                Point your camera at the space where you want to visualize plants.
                                AR features require WebXR support or a compatible device.
                            </p>
                            <button className="btn btn-primary" onClick={() => {
                                // Would request camera access in a real implementation
                                alert('AR camera access would be requested here. This feature requires WebXR support.');
                            }}>
                                <Eye size={18} /> Enable Camera
                            </button>
                            <p style={{
                                color: 'var(--text-dim)',
                                fontSize: '0.75rem',
                                marginTop: 'var(--space-md)'
                            }}>
                                Works best on mobile devices with ARCore/ARKit support
                            </p>
                        </div>
                    )}

                    {/* Instructions */}
                    <div className="glass-card-static mt-md" style={{ padding: 'var(--space-md)' }}>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            <strong>Tip:</strong> Select a plant from the right panel, then click on the canvas to place it.
                            Drag placed plants to reposition them. Click the × to remove a plant.
                        </p>
                    </div>
                </div>

                {/* Plant Selector Panel */}
                <div>
                    <div className="glass-card-static" style={{
                        maxHeight: 'calc(100vh - 200px)',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <h4 style={{ marginBottom: 'var(--space-md)', flexShrink: 0 }}>
                            Available Plants ({allPlants.length})
                        </h4>

                        <div style={{
                            flex: 1,
                            overflowY: 'auto',
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, 1fr)',
                            gap: 'var(--space-sm)'
                        }}>
                            {allPlants.slice(0, 20).map((plant) => (
                                <div
                                    key={plant.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, plant)}
                                    onClick={() => setSelectedPlantToPlace(
                                        selectedPlantToPlace?.id === plant.id ? null : plant
                                    )}
                                    style={{
                                        padding: 'var(--space-sm)',
                                        background: selectedPlantToPlace?.id === plant.id
                                            ? 'rgba(16, 185, 129, 0.2)'
                                            : 'var(--bg-tertiary)',
                                        border: selectedPlantToPlace?.id === plant.id
                                            ? '2px solid var(--primary-500)'
                                            : '1px solid var(--glass-border)',
                                        borderRadius: 'var(--radius-md)',
                                        cursor: 'grab',
                                        textAlign: 'center',
                                        transition: 'all var(--transition-fast)'
                                    }}
                                >
                                    <img
                                        src={plant.image}
                                        alt={plant.name}
                                        style={{
                                            width: 50,
                                            height: 50,
                                            borderRadius: 'var(--radius-md)',
                                            objectFit: 'cover',
                                            marginBottom: 'var(--space-xs)'
                                        }}
                                    />
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                                        {plant.name}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {selectedPlantToPlace && (
                            <div style={{
                                marginTop: 'var(--space-md)',
                                padding: 'var(--space-md)',
                                background: 'rgba(16, 185, 129, 0.1)',
                                borderRadius: 'var(--radius-md)',
                                textAlign: 'center',
                                flexShrink: 0
                            }}>
                                <p style={{ fontSize: '0.875rem' }}>
                                    🌱 Click on the canvas to place <strong>{selectedPlantToPlace.name}</strong>
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Placed Plants Summary */}
                    {placedPlants.length > 0 && (
                        <div className="glass-card-static mt-md">
                            <h4 style={{ marginBottom: 'var(--space-md)' }}>
                                Placed Plants ({placedPlants.length})
                            </h4>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-xs)' }}>
                                {placedPlants.map(plant => (
                                    <span key={plant.id} className="badge badge-primary">
                                        {plant.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
