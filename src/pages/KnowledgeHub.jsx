import { useState } from 'react';
import {
    BookOpen,
    Search,
    Clock,
    Star,
    ChevronRight,
    Play,
    FileText,
    Lightbulb,
    Leaf,
    Droplets,
    Sun,
    Bug,
    Scissors,
    Repeat
} from 'lucide-react';

const categories = [
    { id: 'all', name: 'All Topics', icon: BookOpen },
    { id: 'basics', name: 'Plant Care Basics', icon: Leaf },
    { id: 'watering', name: 'Watering Guide', icon: Droplets },
    { id: 'light', name: 'Light Requirements', icon: Sun },
    { id: 'pests', name: 'Pest Control', icon: Bug },
    { id: 'propagation', name: 'Propagation', icon: Repeat },
    { id: 'pruning', name: 'Pruning & Maintenance', icon: Scissors },
];

const articles = [
    {
        id: 1,
        title: 'Complete Beginner\'s Guide to Indoor Plants',
        category: 'basics',
        readTime: '8 min',
        featured: true,
        image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400',
        excerpt: 'Everything you need to know to start your indoor gardening journey, from choosing your first plant to understanding basic care requirements.',
        content: `# Complete Beginner's Guide to Indoor Plants

Starting your indoor gardening journey can feel overwhelming, but with the right knowledge, anyone can become a successful plant parent.

## Choosing Your First Plant

For beginners, we recommend starting with these forgiving plants:
- **Pothos** - Nearly indestructible and thrives on neglect
- **Snake Plant** - Tolerates low light and irregular watering
- **Spider Plant** - Fast-growing and produces babies you can share

## Understanding Basic Needs

Every plant needs three things:
1. **Light** - Research your plant's specific needs
2. **Water** - More plants die from overwatering than underwatering
3. **Soil** - Well-draining potting mix is essential

## Common Beginner Mistakes
- Overwatering (let soil dry between waterings)
- Placing plants in too little light
- Repotting too soon after purchase
- Ignoring drainage holes

## Your First Month

Week 1-2: Observe and don't change anything
Week 3-4: Establish a watering routine based on soil moisture`
    },
    {
        id: 2,
        title: 'The Science of Watering: When, How, and How Much',
        category: 'watering',
        readTime: '6 min',
        featured: true,
        image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=400',
        excerpt: 'Master the art of watering with our comprehensive guide. Learn to read your plants and develop the perfect watering routine.',
        content: `# The Science of Watering

## The Golden Rule
Never water on a schedule. Instead, check your plant's soil moisture.

## How to Check Soil Moisture
1. **Finger Test** - Insert finger 1-2 inches into soil
2. **Weight Test** - Lift the pot; dry soil is lighter
3. **Moisture Meter** - For precision

## Signs of Overwatering
- Yellow leaves
- Mushy stems
- Fungus gnats
- Root rot smell

## Signs of Underwatering  
- Crispy brown leaf edges
- Wilting that doesn't recover
- Soil pulling away from pot edges

## Best Practices
- Water thoroughly until it drains from the bottom
- Empty saucers after 30 minutes
- Use room-temperature water
- Water in the morning when possible`
    },
    {
        id: 3,
        title: 'Understanding Light: Finding the Perfect Spot',
        category: 'light',
        readTime: '5 min',
        featured: false,
        image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400',
        excerpt: 'Light is the most important factor for plant health. Learn to match your plants with the right light conditions.',
        content: `# Understanding Light Requirements

## Types of Indoor Light

### Bright Direct Light
- South-facing windows
- Best for: Succulents, cacti, herbs
- 6+ hours of direct sun

### Bright Indirect Light
- Near windows but no direct rays
- Best for: Most tropical houseplants
- 4-6 hours of bright light

### Medium Light
- A few feet from windows
- Best for: Philodendrons, ferns
- 2-4 hours of indirect light

### Low Light
- Far from windows
- Best for: Snake plants, ZZ plants
- 1-2 hours of indirect light

## Reading Your Plant
- Leggy growth = needs more light
- Pale leaves = too much direct sun
- Slow growth = insufficient light`
    },
    {
        id: 4,
        title: 'Identifying and Treating Common Plant Pests',
        category: 'pests',
        readTime: '7 min',
        featured: true,
        image: 'https://images.unsplash.com/photo-1550483024-7c1c8d13696d?w=400',
        excerpt: 'Don\'t let pests destroy your plants! Learn to identify common indoor plant pests and how to eliminate them naturally.',
        content: `# Common Plant Pests and Solutions

## Spider Mites
**Signs:** Tiny webs, speckled leaves
**Solution:** Spray with water, apply neem oil

## Mealybugs
**Signs:** White cottony masses
**Solution:** Wipe with alcohol, apply insecticidal soap

## Fungus Gnats
**Signs:** Small flies around soil
**Solution:** Let soil dry, add sand layer, use sticky traps

## Scale
**Signs:** Brown bumps on stems
**Solution:** Scrape off, apply neem oil

## Prevention Tips
1. Inspect new plants before bringing home
2. Quarantine new additions for 2 weeks
3. Keep leaves clean
4. Maintain proper humidity
5. Check plants weekly`
    },
    {
        id: 5,
        title: 'Propagation 101: Multiply Your Plant Collection',
        category: 'propagation',
        readTime: '9 min',
        featured: false,
        image: 'https://images.unsplash.com/photo-1520412099551-62b6bafeb5bb?w=400',
        excerpt: 'Free plants! Learn various propagation methods to expand your collection and share with friends.',
        content: `# Plant Propagation Methods

## Water Propagation
Best for: Pothos, Philodendron, Monstera

1. Cut below a node (where leaves meet stem)
2. Remove bottom leaves
3. Place in water, node submerged
4. Change water weekly
5. Plant when roots are 2-3 inches

## Soil Propagation
Best for: Succulents, some herbs

1. Take cutting and let callous (24-48 hrs)
2. Plant in moist soil
3. Keep in bright indirect light
4. Mist occasionally

## Division
Best for: Snake plants, Peace lilies

1. Remove plant from pot
2. Separate root ball into sections
3. Ensure each has roots and leaves
4. Repot separately

## Leaf Cuttings
Best for: African violets, Begonias

1. Cut healthy leaf with stem
2. Plant in moist soil
3. Cover with plastic for humidity
4. Wait for new growth`
    },
    {
        id: 6,
        title: 'Seasonal Care: Adjusting for Winter',
        category: 'basics',
        readTime: '5 min',
        featured: false,
        image: 'https://images.unsplash.com/photo-1509587584298-0f3b3a3a1797?w=400',
        excerpt: 'Your plants\' needs change with the seasons. Here\'s how to adjust your care routine for the winter months.',
        content: `# Winter Plant Care

## Key Changes

### Reduce Watering
Plants grow slower and need less water. Reduce frequency by 30-50%.

### Watch for Dry Air
Heating dries indoor air. Increase humidity with:
- Pebble trays
- Grouping plants
- Humidifiers

### Adjust Light Exposure
Days are shorter. Move plants closer to windows or supplement with grow lights.

### Stop Fertilizing
Most plants are dormant. Resume feeding in spring.

### Avoid Cold Drafts
Keep plants away from:
- Cold windows
- Exterior doors
- Heating vents

## Signs of Winter Stress
- Dropping leaves (normal for some)
- Slower growth
- Brown leaf tips (humidity issue)`
    },
    {
        id: 7,
        title: 'The Art of Pruning: Shape and Health',
        category: 'pruning',
        readTime: '6 min',
        featured: false,
        image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400',
        excerpt: 'Regular pruning keeps plants healthy and looking their best. Learn when and how to prune different plant types.',
        content: `# Pruning Your Houseplants

## Why Prune?
- Remove dead or diseased growth
- Encourage bushier growth
- Control size and shape
- Improve air circulation

## When to Prune
- Spring is best (growth season starting)
- Remove dead leaves anytime
- After flowering for flowering plants

## Basic Techniques

### Pinching
For bushy growth, pinch off growing tips with fingers.

### Heading
Cut stems back to just above a node to encourage branching.

### Thinning
Remove entire stems at the base to improve airflow.

## Tools
- Clean, sharp scissors or pruners
- Wipe with alcohol between plants
- Make clean cuts at 45° angles

## Plant-Specific Tips
- **Pothos:** Prune to control length
- **Ficus:** Prune in spring only
- **Herbs:** Regular harvesting = pruning`
    },
    {
        id: 8,
        title: 'Repotting Guide: When and How',
        category: 'basics',
        readTime: '7 min',
        featured: false,
        image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400',
        excerpt: 'Know when your plant needs a new home and how to repot without causing stress.',
        content: `# Complete Repotting Guide

## Signs It's Time to Repot
- Roots growing out of drainage holes
- Water runs straight through
- Plant is top-heavy
- Growth has slowed
- It's been 2+ years

## Best Time to Repot
- Spring or early summer
- When plant is actively growing
- Never during dormancy

## Step-by-Step

1. **Prepare**
   - Water plant day before
   - Choose pot 1-2 inches larger
   - Prepare fresh potting mix

2. **Remove**
   - Tip pot sideways
   - Gently slide plant out
   - Don't pull by stems

3. **Inspect Roots**
   - Trim dead or rotting roots
   - Loosen root ball gently
   - Check for pests

4. **Repot**
   - Add soil to new pot
   - Position plant at same depth
   - Fill around with soil
   - Firm gently

5. **Aftercare**
   - Water thoroughly
   - Keep in indirect light
   - Skip fertilizer for 4 weeks`
    }
];

const videoTutorials = [
    { title: 'Watering Basics for Beginners', duration: '5:32', views: '12K' },
    { title: 'How to Propagate Pothos', duration: '8:15', views: '8.5K' },
    { title: 'Repotting Step by Step', duration: '10:22', views: '15K' },
    { title: 'Identifying Common Pests', duration: '7:48', views: '6.2K' },
];

const quickTips = [
    'Yellow leaves usually mean overwatering, not underwatering',
    'Most houseplants prefer to dry out slightly between waterings',
    'Rotate your plants quarterly for even growth',
    'Clean leaves regularly to help photosynthesis',
    'Quarantine new plants for 2 weeks before adding to your collection',
    'Morning is the best time to water your plants',
];

export default function KnowledgeHub() {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('all');
    const [selectedArticle, setSelectedArticle] = useState(null);
    const [currentTipIndex, setCurrentTipIndex] = useState(0);

    const filteredArticles = articles.filter(article => {
        const matchesSearch = searchQuery === '' ||
            article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            article.excerpt.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory = activeCategory === 'all' || article.category === activeCategory;

        return matchesSearch && matchesCategory;
    });

    const featuredArticles = articles.filter(a => a.featured);

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1 className="page-title">
                    <BookOpen size={32} style={{ marginRight: 'var(--space-sm)', color: 'var(--primary-400)' }} />
                    Knowledge Hub
                </h1>
                <p className="page-subtitle">
                    Guides, tutorials, and tips to help you become a better plant parent
                </p>
            </div>

            {/* Search */}
            <div className="glass-card-static mb-xl" style={{ position: 'relative' }}>
                <Search
                    size={20}
                    style={{
                        position: 'absolute',
                        left: 'var(--space-md)',
                        top: '50%',
                        transform: 'translate(170%, -50%)',
                        color: 'var(--text-muted)'
                    }}
                />
                <input
                    type="text"
                    className="form-input"
                    placeholder="Search guides, articles, and tutorials..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: 52 }}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 280px', gap: 'var(--space-xl)' }}>
                {/* Category Sidebar */}
                <div>
                    <div className="glass-card-static" style={{ position: 'sticky', top: 'var(--space-xl)' }}>
                        <h4 style={{ marginBottom: 'var(--space-md)' }}>Categories</h4>
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setActiveCategory(cat.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--space-sm)',
                                    width: '100%',
                                    padding: 'var(--space-md)',
                                    background: activeCategory === cat.id ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                                    border: 'none',
                                    borderRadius: 'var(--radius-md)',
                                    color: activeCategory === cat.id ? 'var(--primary-400)' : 'var(--text-secondary)',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    transition: 'all var(--transition-fast)',
                                    fontSize: '0.875rem'
                                }}
                            >
                                <cat.icon size={16} />
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Content */}
                <div>
                    {/* Featured Articles */}
                    {activeCategory === 'all' && searchQuery === '' && (
                        <div style={{ marginBottom: 'var(--space-2xl)' }}>
                            <h3 style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                <Star size={20} color="var(--accent-400)" />
                                Featured Guides
                            </h3>
                            <div className="grid grid-2">
                                {featuredArticles.slice(0, 2).map(article => (
                                    <div
                                        key={article.id}
                                        className="glass-card"
                                        onClick={() => setSelectedArticle(article)}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <img
                                            src={article.image}
                                            alt={article.title}
                                            style={{
                                                width: '100%',
                                                height: 150,
                                                objectFit: 'cover',
                                                borderRadius: 'var(--radius-md)',
                                                marginBottom: 'var(--space-md)'
                                            }}
                                        />
                                        <span className="badge badge-primary" style={{ marginBottom: 'var(--space-sm)' }}>
                                            {categories.find(c => c.id === article.category)?.name}
                                        </span>
                                        <h4 style={{ marginBottom: 'var(--space-sm)' }}>{article.title}</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
                                            {article.excerpt}
                                        </p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', color: 'var(--text-dim)', fontSize: '0.75rem' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                                <Clock size={12} /> {article.readTime}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* All Articles */}
                    <h3 style={{ marginBottom: 'var(--space-lg)' }}>
                        {activeCategory === 'all' ? 'All Articles' : categories.find(c => c.id === activeCategory)?.name}
                        <span style={{ color: 'var(--text-muted)', fontWeight: 400, marginLeft: 'var(--space-sm)' }}>
                            ({filteredArticles.length})
                        </span>
                    </h3>

                    {filteredArticles.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                            {filteredArticles.map(article => (
                                <div
                                    key={article.id}
                                    className="glass-card"
                                    onClick={() => setSelectedArticle(article)}
                                    style={{
                                        display: 'flex',
                                        gap: 'var(--space-lg)',
                                        cursor: 'pointer',
                                        padding: 'var(--space-lg)'
                                    }}
                                >
                                    <img
                                        src={article.image}
                                        alt={article.title}
                                        style={{
                                            width: 120,
                                            height: 90,
                                            objectFit: 'cover',
                                            borderRadius: 'var(--radius-md)',
                                            flexShrink: 0
                                        }}
                                    />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-xs)' }}>
                                            <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
                                                {categories.find(c => c.id === article.category)?.name}
                                            </span>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                                                <Clock size={12} style={{ marginRight: 4 }} />
                                                {article.readTime}
                                            </span>
                                        </div>
                                        <h4 style={{ marginBottom: 'var(--space-xs)' }}>{article.title}</h4>
                                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                            {article.excerpt}
                                        </p>
                                    </div>
                                    <ChevronRight size={20} style={{ color: 'var(--text-muted)', alignSelf: 'center' }} />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <div className="empty-state-icon">
                                <Search size={40} />
                            </div>
                            <h3 className="empty-state-title">No articles found</h3>
                            <p className="empty-state-text">Try a different search term or category.</p>
                        </div>
                    )}
                </div>

                {/* Right Sidebar */}
                <div>
                    {/* Quick Tip */}
                    <div className="glass-card-static mb-lg" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                            <Lightbulb size={20} color="var(--accent-400)" />
                            <h4>Quick Tip</h4>
                        </div>
                        <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
                            {quickTips[currentTipIndex]}
                        </p>
                        <button
                            className="btn btn-ghost btn-sm mt-md"
                            onClick={() => setCurrentTipIndex((currentTipIndex + 1) % quickTips.length)}
                        >
                            Next tip →
                        </button>
                    </div>

                    {/* Video Tutorials */}
                    <div className="glass-card-static">
                        <h4 style={{ marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <Play size={18} color="var(--error-500)" />
                            Video Tutorials
                        </h4>
                        {videoTutorials.map((video, index) => (
                            <div
                                key={index}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 'var(--space-md)',
                                    padding: 'var(--space-md) 0',
                                    borderBottom: index < videoTutorials.length - 1 ? '1px solid var(--glass-border)' : 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                <div style={{
                                    width: 40,
                                    height: 40,
                                    background: 'var(--bg-tertiary)',
                                    borderRadius: 'var(--radius-md)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Play size={16} color="var(--primary-400)" />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{video.title}</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        {video.duration} • {video.views} views
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Article Modal */}
            {selectedArticle && (
                <div className="modal-overlay open" onClick={() => setSelectedArticle(null)}>
                    <div
                        className="modal"
                        onClick={(e) => e.stopPropagation()}
                        style={{ maxWidth: 800, maxHeight: '90vh', overflow: 'auto' }}
                    >
                        <button
                            className="btn btn-icon btn-ghost"
                            onClick={() => setSelectedArticle(null)}
                            style={{ position: 'absolute', top: 'var(--space-lg)', right: 'var(--space-lg)' }}
                        >
                            ×
                        </button>

                        <img
                            src={selectedArticle.image}
                            alt={selectedArticle.title}
                            style={{
                                width: '100%',
                                height: 250,
                                objectFit: 'cover',
                                borderRadius: 'var(--radius-md)',
                                marginBottom: 'var(--space-lg)'
                            }}
                        />

                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                            <span className="badge badge-primary">
                                {categories.find(c => c.id === selectedArticle.category)?.name}
                            </span>
                            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                <Clock size={14} style={{ marginRight: 4 }} />
                                {selectedArticle.readTime} read
                            </span>
                        </div>

                        <h2 style={{ marginBottom: 'var(--space-lg)' }}>{selectedArticle.title}</h2>

                        <div
                            className="article-content"
                            style={{
                                lineHeight: 1.8,
                                color: 'var(--text-secondary)',
                                fontSize: '1rem'
                            }}
                        >
                            {selectedArticle.content.split('\n').map((line, i) => {
                                if (line.startsWith('# ')) {
                                    return <h2 key={i} style={{ marginTop: 'var(--space-xl)', marginBottom: 'var(--space-md)' }}>{line.slice(2)}</h2>;
                                }
                                if (line.startsWith('## ')) {
                                    return <h3 key={i} style={{ marginTop: 'var(--space-lg)', marginBottom: 'var(--space-md)', color: 'var(--primary-400)' }}>{line.slice(3)}</h3>;
                                }
                                if (line.startsWith('### ')) {
                                    return <h4 key={i} style={{ marginTop: 'var(--space-md)', marginBottom: 'var(--space-sm)' }}>{line.slice(4)}</h4>;
                                }
                                if (line.startsWith('- ')) {
                                    return <li key={i} style={{ marginLeft: 'var(--space-lg)', marginBottom: 'var(--space-xs)' }}>{line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').split('<strong>').map((part, j) => {
                                        if (part.includes('</strong>')) {
                                            const [bold, rest] = part.split('</strong>');
                                            return <span key={j}><strong>{bold}</strong>{rest}</span>;
                                        }
                                        return part;
                                    })}</li>;
                                }
                                if (line.match(/^\d+\./)) {
                                    return <li key={i} style={{ marginLeft: 'var(--space-lg)', marginBottom: 'var(--space-xs)' }}>{line}</li>;
                                }
                                if (line.trim() === '') {
                                    return <br key={i} />;
                                }
                                return <p key={i} style={{ marginBottom: 'var(--space-md)' }}>{line}</p>;
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
