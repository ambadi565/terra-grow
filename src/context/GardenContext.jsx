import { createContext, useContext, useState, useEffect } from 'react';

const GardenContext = createContext();

export function GardenProvider({ children }) {
    const [plants, setPlants] = useState(() => {
        const saved = localStorage.getItem('terra-garden');
        return saved ? JSON.parse(saved) : [];
    });

    const [careLog, setCareLog] = useState(() => {
        const saved = localStorage.getItem('terra-care-log');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('terra-garden', JSON.stringify(plants));
    }, [plants]);

    useEffect(() => {
        localStorage.setItem('terra-care-log', JSON.stringify(careLog));
    }, [careLog]);

    const addPlant = (plant) => {
        const newPlant = {
            ...plant,
            plantId: plant.plantId ?? plant.id, // library id, kept so pages can match it
            id: Date.now(),
            addedAt: new Date().toISOString(),
            lastWatered: null,
            health: 'healthy', // healthy, needs-attention, thriving
            notes: []
        };
        setPlants(prev => [...prev, newPlant]);
        return newPlant;
    };

    const removePlant = (plantId) => {
        setPlants(prev => prev.filter(p => p.id !== plantId));
    };

    const updatePlant = (plantId, updates) => {
        setPlants(prev => prev.map(p =>
            p.id === plantId ? { ...p, ...updates } : p
        ));
    };

    const waterPlant = (plantId) => {
        const now = new Date().toISOString();
        updatePlant(plantId, { lastWatered: now });
        addCareLogEntry(plantId, 'watered', 'Plant watered');
    };

    const addCareLogEntry = (plantId, type, note) => {
        const entry = {
            id: Date.now(),
            plantId,
            type, // watered, fertilized, pruned, repotted, note
            note,
            timestamp: new Date().toISOString()
        };
        setCareLog(prev => [...prev, entry]);
    };

    const getPlantCareLog = (plantId) => {
        return careLog.filter(entry => entry.plantId === plantId);
    };

    return (
        <GardenContext.Provider value={{
            plants,
            careLog,
            addPlant,
            removePlant,
            updatePlant,
            waterPlant,
            addCareLogEntry,
            getPlantCareLog
        }}>
            {children}
        </GardenContext.Provider>
    );
}

export function useGarden() {
    const context = useContext(GardenContext);
    if (!context) {
        throw new Error('useGarden must be used within a GardenProvider');
    }
    return context;
}
