import plantsData from '../data/plants.json';

// Get all plants from database
export function getAllPlants() {
    return plantsData.plants;
}

// Get plant by ID
export function getPlantById(id) {
    return plantsData.plants.find(p => p.id === id);
}

// Search plants by query
export function searchPlants(query) {
    const lowerQuery = query.toLowerCase();
    return plantsData.plants.filter(plant =>
        plant.name.toLowerCase().includes(lowerQuery) ||
        plant.scientificName.toLowerCase().includes(lowerQuery) ||
        plant.tags.some(tag => tag.includes(lowerQuery))
    );
}

// Filter plants by category
export function filterPlantsByCategory(category) {
    if (!category || category === 'all') return plantsData.plants;
    return plantsData.plants.filter(p => p.category === category);
}

// Filter plants by difficulty
export function filterPlantsByDifficulty(difficulty) {
    if (!difficulty || difficulty === 'all') return plantsData.plants;
    return plantsData.plants.filter(p => p.difficulty === difficulty);
}

// Get medicinal plants
export function getMedicinalPlants() {
    return plantsData.plants.filter(p => p.medicinal);
}

// Get pet-safe plants
export function getPetSafePlants() {
    return plantsData.plants.filter(p => !p.toxicToPets);
}

// Get air-purifying plants
export function getAirPurifyingPlants() {
    return plantsData.plants.filter(p => p.airPurifying);
}

// Get plant recommendations based on user profile
export function getRecommendedPlants(userProfile) {
    const allPlants = plantsData.plants;

    return allPlants.map(plant => {
        let score = 50; // Base score
        let reasons = [];

        // Match watering frequency to habits
        if (userProfile.wateringFrequency === 'forgetful') {
            if (plant.waterFrequency.includes('2-3 weeks')) {
                score += 25;
                reasons.push('Drought tolerant - perfect for forgetful waterers');
            } else if (plant.waterFrequency.includes('2-3 days')) {
                score -= 20;
            }
        } else if (userProfile.wateringFrequency === 'daily') {
            if (plant.waterFrequency.includes('2-3 days') || plant.waterFrequency.includes('1 week')) {
                score += 15;
                reasons.push('Matches your watering routine');
            }
        }

        // Match experience level
        if (userProfile.wateringExperience === 'beginner' && plant.difficulty === 'easy') {
            score += 20;
            reasons.push('Great for beginners');
        } else if (userProfile.wateringExperience === 'expert' && plant.difficulty === 'challenging') {
            score += 15;
            reasons.push('A rewarding challenge');
        }

        // Match sunlight
        const sunlightHours = userProfile.sunlightHours || 4;
        if (sunlightHours <= 3) {
            if (plant.sunlight.includes('low')) {
                score += 20;
                reasons.push('Thrives in low light');
            } else if (plant.sunlight.includes('direct')) {
                score -= 25;
            }
        } else if (sunlightHours >= 6) {
            if (plant.sunlight.includes('bright') || plant.sunlight.includes('direct')) {
                score += 20;
                reasons.push('Loves bright light');
            }
        }

        // Pet safety
        if (userProfile.hasPets && !plant.toxicToPets) {
            score += 15;
            reasons.push('Pet-safe');
        } else if (userProfile.hasPets && plant.toxicToPets) {
            score -= 30;
            reasons.push('Caution: toxic to pets');
        }

        // Time availability
        if (userProfile.dailyTime <= 10) {
            if (plant.difficulty === 'easy') {
                score += 15;
                reasons.push('Low maintenance');
            } else if (plant.difficulty === 'challenging') {
                score -= 15;
            }
        }

        // Room humidity matching
        if (userProfile.roomType === 'bathroom' && plant.humidity === 'high') {
            score += 15;
            reasons.push('Perfect for bathroom humidity');
        }

        // Air purifying preference
        if (plant.airPurifying) {
            score += 10;
            if (!reasons.some(r => r.includes('purifying'))) {
                reasons.push('Purifies indoor air');
            }
        }

        // Travel frequency
        if (userProfile.travelFrequency === 'weekly' && plant.tags.includes('drought-tolerant')) {
            score += 20;
            reasons.push('Survives neglect while you travel');
        }

        return {
            ...plant,
            compatibilityScore: Math.min(100, Math.max(0, score)),
            matchReasons: reasons.slice(0, 3)
        };
    })
        .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
}

// Get plants by tags
export function getPlantsByTags(tags) {
    return plantsData.plants.filter(plant =>
        tags.some(tag => plant.tags.includes(tag))
    );
}

// Get unique categories
export function getCategories() {
    const categories = [...new Set(plantsData.plants.map(p => p.category))];
    return categories;
}

// Get unique tags
export function getAllTags() {
    const tags = plantsData.plants.flatMap(p => p.tags);
    return [...new Set(tags)].sort();
}
