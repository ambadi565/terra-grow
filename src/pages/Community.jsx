import { useState, useEffect, useRef } from 'react';
import {
    Users,
    Heart,
    MessageSquare,
    Share2,
    Plus,
    Image as ImageIcon,
    Send,
    X,
    Filter,
    TrendingUp
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
    createPost,
    subscribeToPosts,
    likePost,
    unlikePost,
    addComment,
    subscribeToComments,
    uploadImage,
    getFeaturedUsers
} from '../services/communityService';

// Mock community data
const mockPosts = [
    {
        id: 1,
        user: { name: 'Sarah Green', avatar: 'S', level: 'Plant Expert' },
        content: 'My Monstera finally unfurled a new leaf! 🌿 The fenestrations are getting better with each leaf. Tip: Make sure yours gets bright indirect light!',
        image: 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=600',
        plants: ['Monstera'],
        likes: 42,
        comments: 8,
        timestamp: '2 hours ago',
        liked: false
    },
    {
        id: 2,
        user: { name: 'Mike Bloom', avatar: 'M', level: 'Beginner' },
        content: 'First time propagating my pothos in water. Any tips on when to transfer to soil? The roots are about 2 inches now.',
        image: 'https://images.unsplash.com/photo-1620127252536-03bdfab7a1b5?w=600',
        plants: ['Pothos'],
        likes: 18,
        comments: 12,
        timestamp: '5 hours ago',
        liked: true
    },
    {
        id: 3,
        user: { name: 'Luna Garden', avatar: 'L', level: 'Enthusiast' },
        content: 'Sunday plant care routine complete! 🌱 Watered everyone, rotated for even light exposure, and checked for pests. Self-care includes plant care!',
        plants: ['Snake Plant', 'Peace Lily', 'Spider Plant'],
        likes: 67,
        comments: 15,
        timestamp: '1 day ago',
        liked: false
    },
    {
        id: 4,
        user: { name: 'Alex Fernandez', avatar: 'A', level: 'Plant Parent' },
        content: 'My fiddle leaf fig is dropping leaves 😢 It gets 6 hours of indirect light and I water when the top inch is dry. Any suggestions?',
        image: 'https://images.unsplash.com/photo-1545241047-6083a3684587?w=600',
        plants: ['Fiddle Leaf Fig'],
        likes: 23,
        comments: 31,
        timestamp: '1 day ago',
        liked: false
    },
    {
        id: 5,
        user: { name: 'Garden Goddess', avatar: 'G', level: 'Expert' },
        content: 'Harvested fresh basil and mint from my kitchen garden today! Nothing beats growing your own herbs. Started these from seeds 8 weeks ago.',
        image: 'https://images.unsplash.com/photo-1518843875459-f738682238a6?w=600',
        plants: ['Basil', 'Mint'],
        likes: 89,
        comments: 24,
        timestamp: '2 days ago',
        liked: true
    }
];

export default function Community() {
    const { currentUser } = useAuth();
    const [posts, setPosts] = useState([]);
    const [showNewPost, setShowNewPost] = useState(false);
    const [newPostContent, setNewPostContent] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [activeFilter, setActiveFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [posting, setPosting] = useState(false);

    // Comment State
    const [activeCommentPostId, setActiveCommentPostId] = useState(null);
    const [postComments, setPostComments] = useState([]);
    const [commentText, setCommentText] = useState('');
    const [loadingComments, setLoadingComments] = useState(false);

    // Featured Users State
    const [featuredUsers, setFeaturedUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const fileInputRef = useRef(null);

    useEffect(() => {
        const fetchUsers = async () => {
            const users = await getFeaturedUsers(5);
            setFeaturedUsers(users);
            setLoadingUsers(false);
        };
        fetchUsers();
    }, []);

    useEffect(() => {
        setLoading(true);
        const unsubscribe = subscribeToPosts((postsData) => {
            setPosts(postsData);
            setLoading(false);
        }, activeFilter);

        return () => unsubscribe();
    }, [activeFilter]);

    const handleLike = async (postId) => {
        try {
            const post = posts.find(p => p.id === postId);
            const isLiked = post.likedBy?.includes(currentUser.uid);

            if (isLiked) {
                await unlikePost(postId, currentUser.uid);
            } else {
                await likePost(postId, currentUser.uid);
            }
        } catch (error) {
            console.error('Error toggling like:', error);
        }
    };

    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onload = (e) => setImagePreview(e.target.result);
            reader.readAsDataURL(file);
        }
    };

    const handlePost = async () => {
        if (!newPostContent.trim() || posting) return;

        setPosting(true);
        try {
            let imageUrl = null;
            if (selectedImage) {
                imageUrl = await uploadImage(selectedImage, currentUser.uid);
            }

            await createPost({
                content: newPostContent,
                image: imageUrl,
                plants: [], // TODO: Add plant tagging
                userId: currentUser.uid,
                userName: currentUser.displayName || currentUser.email,
                userAvatar: currentUser.avatar || currentUser.displayName?.charAt(0).toUpperCase() || 'U',
                userLevel: currentUser.level || 'Beginner'
            });

            setNewPostContent('');
            setSelectedImage(null);
            setImagePreview(null);
            setShowNewPost(false);
        } catch (error) {
            console.error('Error creating post:', error);
        } finally {
            setPosting(false);
        }
    };

    // Comment Logic
    useEffect(() => {
        let unsubscribe = () => { };

        if (activeCommentPostId) {
            setLoadingComments(true);
            setPostComments([]); // Clear previous comments
            unsubscribe = subscribeToComments(activeCommentPostId, (commentsData) => {
                setPostComments(commentsData);
                setLoadingComments(false);
            });
        }

        return () => unsubscribe();
    }, [activeCommentPostId]);

    const toggleComments = (postId) => {
        if (activeCommentPostId === postId) {
            setActiveCommentPostId(null);
            setPostComments([]);
        } else {
            setActiveCommentPostId(postId);
        }
    };

    const handleCommentSubmit = async (postId) => {
        if (!commentText.trim()) return;

        try {
            await addComment(postId, {
                content: commentText,
                userId: currentUser.uid,
                userName: currentUser.displayName || currentUser.email,
                userAvatar: currentUser.avatar || currentUser.displayName?.charAt(0).toUpperCase() || 'U',
            });
            setCommentText('');
        } catch (error) {
            console.error("Failed to add comment", error);
        }
    };

    return (
        <div className="animate-fade-in">
            <div className="page-header">
                <h1 className="page-title">
                    <Users size={32} style={{ marginRight: 'var(--space-sm)', color: 'var(--primary-400)' }} />
                    Community
                </h1>
                <p className="page-subtitle">
                    Connect with fellow plant lovers and share your growing journey
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 'var(--space-xl)' }}>
                {/* Main Feed */}
                <div>
                    {/* New Post Button */}
                    <div className="glass-card mb-lg" style={{ padding: 'var(--space-lg)' }}>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-md)',
                                cursor: 'pointer'
                            }}
                            onClick={() => setShowNewPost(true)}
                        >
                            <div className="avatar">Y</div>
                            <div
                                style={{
                                    flex: 1,
                                    padding: 'var(--space-md) var(--space-lg)',
                                    background: 'var(--bg-tertiary)',
                                    borderRadius: 'var(--radius-full)',
                                    color: 'var(--text-muted)'
                                }}
                            >
                                Share what's growing...
                            </div>
                            <button className="btn btn-primary btn-sm">
                                <Plus size={16} /> Post
                            </button>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="flex gap-sm mb-lg">
                        <button
                            className={`btn btn-sm ${activeFilter === 'all' ? 'btn-primary' : 'btn-ghost'}`}
                            onClick={() => setActiveFilter('all')}
                        >
                            All Posts
                        </button>
                        <button
                            className={`btn btn-sm ${activeFilter === 'trending' ? 'btn-primary' : 'btn-ghost'}`}
                            onClick={() => setActiveFilter('trending')}
                        >
                            <TrendingUp size={14} /> Trending
                        </button>
                    </div>

                    {/* Posts Feed */}
                    <div className="stagger">
                        {loading ? (
                            <div className="glass-card">
                                <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading posts...</p>
                            </div>
                        ) : posts.length === 0 ? (
                            <div className="glass-card">
                                <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No posts yet. Be the first to share!</p>
                            </div>
                        ) : (
                            posts.map((post) => (
                                <div key={post.id} className="glass-card mb-lg">
                                    {/* Post Header */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                                        <div className="avatar" style={{ background: 'var(--primary-600)' }}>
                                            {post.userAvatar}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 600 }}>{post.userName}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                {post.userLevel} • {post.createdAt?.toDate ? new Date(post.createdAt.toDate()).toLocaleString() : 'Just now'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Post Content */}
                                    <p style={{ marginBottom: 'var(--space-md)', lineHeight: 1.6 }}>
                                        {post.content}
                                    </p>

                                    {/* Post Image */}
                                    {post.image && (
                                        <img
                                            src={post.image}
                                            alt="Post"
                                            style={{
                                                width: '100%',
                                                borderRadius: 'var(--radius-md)',
                                                marginBottom: 'var(--space-md)',
                                                maxHeight: 400,
                                                objectFit: 'cover'
                                            }}
                                        />
                                    )}

                                    {/* Plant Tags */}
                                    {post.plants && post.plants.length > 0 && (
                                        <div style={{ display: 'flex', gap: 'var(--space-xs)', marginBottom: 'var(--space-md)', flexWrap: 'wrap' }}>
                                            {post.plants.map(plant => (
                                                <span key={plant} className="badge badge-primary">🌱 {plant}</span>
                                            ))}
                                        </div>
                                    )}

                                    {/* Post Actions */}
                                    <div style={{
                                        display: 'flex',
                                        gap: 'var(--space-lg)',
                                        paddingTop: 'var(--space-md)',
                                        borderTop: '1px solid var(--glass-border)'
                                    }}>
                                        <button
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => handleLike(post.id)}
                                            style={{ color: post.likedBy?.includes(currentUser.uid) ? 'var(--error-500)' : 'var(--text-muted)' }}
                                        >
                                            <Heart size={18} fill={post.likedBy?.includes(currentUser.uid) ? 'currentColor' : 'none'} />
                                            {post.likes || 0}
                                        </button>
                                        <button
                                            className="btn btn-ghost btn-sm"
                                            onClick={() => toggleComments(post.id)}
                                            style={{ color: activeCommentPostId === post.id ? 'var(--primary-500)' : 'inherit' }}
                                        >
                                            <MessageSquare size={18} />
                                            {post.commentsCount || 0}
                                        </button>
                                        {/* Share button removed */}
                                    </div>

                                    {/* Comments Section */}
                                    {activeCommentPostId === post.id && (
                                        <div style={{
                                            marginTop: 'var(--space-md)',
                                            paddingTop: 'var(--space-md)',
                                            borderTop: '1px solid var(--glass-border)'
                                        }}>
                                            {/* Comment List */}
                                            <div style={{ marginBottom: 'var(--space-md)', maxHeight: '300px', overflowY: 'auto' }} className="custom-scrollbar">
                                                {loadingComments ? (
                                                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Loading comments...</div>
                                                ) : postComments.length === 0 ? (
                                                    <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No comments yet.</div>
                                                ) : (
                                                    postComments.map(comment => (
                                                        <div key={comment.id} style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                                                            <div className="avatar" style={{ width: 24, height: 24, fontSize: '0.75rem' }}>{comment.userAvatar}</div>
                                                            <div style={{ background: 'var(--bg-tertiary)', padding: 'var(--space-sm)', borderRadius: 'var(--radius-md)', flex: 1 }}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                    <span style={{ fontWeight: 600, fontSize: '0.75rem' }}>{comment.userName}</span>
                                                                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                                                        {comment.createdAt?.toDate ? new Date(comment.createdAt.toDate()).toLocaleDateString() : 'Just now'}
                                                                    </span>
                                                                </div>
                                                                <p style={{ fontSize: '0.875rem', marginTop: 2 }}>{comment.content}</p>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>

                                            {/* Comment Input */}
                                            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                                <input
                                                    type="text"
                                                    className="form-input"
                                                    placeholder="Write a comment..."
                                                    value={commentText}
                                                    onChange={(e) => setCommentText(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            handleCommentSubmit(post.id);
                                                        }
                                                    }}
                                                    style={{ height: '36px', fontSize: '0.875rem' }}
                                                />
                                                <button
                                                    className="btn btn-primary btn-sm"
                                                    onClick={() => handleCommentSubmit(post.id)}
                                                    disabled={!commentText.trim()}
                                                >
                                                    <Send size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar */}
                <div>
                    {/* Featured Users */}
                    <div className="glass-card-static mb-lg">
                        <h4 style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <Users size={18} color="var(--primary-400)" />
                            Featured Users
                        </h4>
                        {loadingUsers ? (
                            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>Loading users...</div>
                        ) : featuredUsers.length === 0 ? (
                            <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No users found.</div>
                        ) : (
                            featuredUsers.map((user, index) => (
                                <div
                                    key={user.id || index}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 'var(--space-md)',
                                        padding: 'var(--space-md) 0',
                                        borderBottom: index < featuredUsers.length - 1 ? '1px solid var(--glass-border)' : 'none'
                                    }}
                                >
                                    <div className="avatar">{user.avatar || user.displayName?.charAt(0) || 'U'}</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user.displayName || 'Unnamed User'}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            {user.level || 'Beginner'}
                                        </div>
                                    </div>
                                    <button className="btn btn-sm btn-secondary">Profile</button>
                                </div>
                            ))
                        )}
                    </div>

                </div>
            </div>

            {/* New Post Modal */}
            {
                showNewPost && (
                    <div className="modal-overlay open" onClick={() => setShowNewPost(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3>Create Post</h3>
                                <button className="btn btn-icon btn-ghost" onClick={() => setShowNewPost(false)}>
                                    <X size={20} />
                                </button>
                            </div>

                            <textarea
                                className="form-input"
                                placeholder="Share your plant journey..."
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                                rows={5}
                                autoFocus
                            />

                            {imagePreview && (
                                <div style={{ position: 'relative', marginTop: 'var(--space-md)' }}>
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        style={{
                                            width: '100%',
                                            maxHeight: '300px',
                                            objectFit: 'cover',
                                            borderRadius: 'var(--radius-md)'
                                        }}
                                    />
                                    <button
                                        onClick={() => {
                                            setImagePreview(null);
                                            setSelectedImage(null);
                                            if (fileInputRef.current) fileInputRef.current.value = '';
                                        }}
                                        style={{
                                            position: 'absolute',
                                            top: 'var(--space-sm)',
                                            right: 'var(--space-sm)',
                                            background: 'rgba(0,0,0,0.5)',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '50%',
                                            width: '32px',
                                            height: '32px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            )}

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-lg)' }}>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    style={{ display: 'none' }}
                                    accept="image/*"
                                    onChange={handleImageSelect}
                                />
                                <button className="btn btn-ghost" onClick={() => fileInputRef.current?.click()}>
                                    <ImageIcon size={18} /> Add Image
                                </button>
                                <button
                                    className="btn btn-primary"
                                    onClick={handlePost}
                                    disabled={!newPostContent.trim()}
                                >
                                    <Send size={16} /> Post
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
