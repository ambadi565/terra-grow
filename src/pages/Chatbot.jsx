import { useState, useRef, useEffect } from 'react';
import { speakText, pauseSpeech, resumeSpeech } from '../api/elevenlabsTTS';
import {
    MessageCircle,
    Send,
    Image as ImageIcon,
    X,
    Bot,
    User,
    Loader,
    Camera
} from 'lucide-react';
import { analyzeMessage, analyzeImage } from '../services/aiService';
import { useUser } from '../context/UserContext';
import '../wave-anim.css';

export default function Chatbot() {
    const { user } = useUser();

    // Track which bot message is currently being spoken
    const [speakingMsgId, setSpeakingMsgId] = useState(null);
    const [isPaused, setIsPaused] = useState(false);

    // Initialize messages from sessionStorage or default
    const [messages, setMessages] = useState(() => {
        const savedMessages = sessionStorage.getItem('terra-chatbot-messages');
        return savedMessages ? JSON.parse(savedMessages) : [
            {
                id: 1,
                type: 'bot',
                content: `Hello! 🌱 I'm your **Plant Doctor**.\n\nI can help you with:\n- Diagnosing plant problems (yellow leaves, pests, wilting)\n- Care advice for your plants\n- Upload a photo for AI analysis!\n\nHow can I help you today?`
            }
        ];
    });

    // Persist messages to sessionStorage
    useEffect(() => {
        sessionStorage.setItem('terra-chatbot-messages', JSON.stringify(messages));
    }, [messages]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const fileInputRef = useRef(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Auto-scroll when messages update or loading state changes
    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const handleSend = async () => {
        if (!input.trim() && !previewImage) return;

        const userMessage = {
            id: Date.now(),
            type: 'user',
            content: input,
            image: previewImage
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        let response;
        if (previewImage) {
            // Analyze image (await Gemini)
            const analysis = await analyzeImage(previewImage, user);
            response = {
                id: Date.now() + 1,
                type: 'bot',
                content: analysis.message,
                confidence: analysis.confidence
            };
            setPreviewImage(null);
        } else {
            // Analyze text message (await Gemini)
            const analysis = await analyzeMessage(input, user);
            response = {
                id: Date.now() + 1,
                type: 'bot',
                content: analysis.message
            };
        }

        setMessages(prev => [...prev, response]);
        setIsLoading(false);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const formatMessage = (content) => {
        // Simple markdown-like formatting
        return content
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/## (.*?)(?:\n|$)/g, '<h3 style="margin: 1rem 0 0.5rem; font-size: 1.1rem;">$1</h3>')
            .replace(/### (.*?)(?:\n|$)/g, '<h4 style="margin: 0.75rem 0 0.5rem; font-size: 1rem;">$1</h4>')
            .replace(/- (.*?)(?:\n|$)/g, '<li style="margin-left: 1rem;">$1</li>')
            .replace(/(\d+)\. (.*?)(?:\n|$)/g, '<li style="margin-left: 1rem;"><strong>$1.</strong> $2</li>')
            .replace(/\n/g, '<br/>');
    };

    return (
        <div className="animate-fade-in" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
            <div className="page-header" style={{ flexShrink: 0 }}>
                <h1 className="page-title">
                    <MessageCircle size={32} style={{ marginRight: 'var(--space-sm)', color: 'var(--primary-400)' }} />
                    Plant Doctor
                </h1>
                <p className="page-subtitle">
                    AI-powered plant diagnosis and care advice
                </p>
            </div>

            {/* Chat Container */}
            <div className="glass-card-static" style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                padding: 0
            }}>
                {/* Messages */}
                <div style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: 'var(--space-lg)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-md)'
                }}>
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            style={{
                                display: 'flex',
                                justifyContent: msg.type === 'user' ? 'flex-end' : 'flex-start',
                                gap: 'var(--space-sm)'
                            }}
                        >
                            {msg.type === 'bot' && (
                                <div style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--primary-500)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    <Bot size={20} color="white" />
                                </div>
                            )}
                            <div style={{
                                maxWidth: '70%',
                                padding: 'var(--space-md) var(--space-lg)',
                                borderRadius: 'var(--radius-lg)',
                                background: msg.type === 'user' ? 'var(--primary-500)' : 'var(--bg-tertiary)',
                                borderBottomRightRadius: msg.type === 'user' ? 'var(--radius-sm)' : 'var(--radius-lg)',
                                borderBottomLeftRadius: msg.type === 'bot' ? 'var(--radius-sm)' : 'var(--radius-lg)'
                            }}>
                                {msg.image && (
                                    <img
                                        src={msg.image}
                                        alt="Uploaded plant"
                                        style={{
                                            maxWidth: '100%',
                                            maxHeight: 200,
                                            borderRadius: 'var(--radius-md)',
                                            marginBottom: msg.content ? 'var(--space-sm)' : 0
                                        }}
                                    />
                                )}
                                {msg.content && !msg.image && msg.type === 'bot' && (
                                    <div>
                                        <div
                                            dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                                            style={{ lineHeight: 1.6 }}
                                        />
                                        {/* Play icon first, then animated wave as button */}
                                        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            {speakingMsgId === msg.id ? (
                                                <button
                                                    className="btn btn-sm btn-secondary"
                                                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                                                    onClick={() => {
                                                        if (isPaused) {
                                                            resumeSpeech();
                                                        } else {
                                                            pauseSpeech();
                                                        }
                                                    }}
                                                >
                                                    {/* Animated SVG Wave */}
                                                    <svg
                                                        width="40"
                                                        height="24"
                                                        viewBox="0 0 40 24"
                                                        fill="none"
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        style={{ display: 'block' }}
                                                    >
                                                        <rect x="2" y="8" width="4" height="8" rx="2" fill="#4f46e5" className={isPaused ? '' : 'wave-anim'} />
                                                        <rect x="10" y="4" width="4" height="16" rx="2" fill="#4f46e5" className={isPaused ? '' : 'wave-anim'} style={{ animationDelay: '0.1s' }} />
                                                        <rect x="18" y="2" width="4" height="20" rx="2" fill="#4f46e5" className={isPaused ? '' : 'wave-anim'} style={{ animationDelay: '0.2s' }} />
                                                        <rect x="26" y="4" width="4" height="16" rx="2" fill="#4f46e5" className={isPaused ? '' : 'wave-anim'} style={{ animationDelay: '0.3s' }} />
                                                        <rect x="34" y="8" width="4" height="8" rx="2" fill="#4f46e5" className={isPaused ? '' : 'wave-anim'} style={{ animationDelay: '0.4s' }} />
                                                    </svg>
                                                </button>
                                            ) : (
                                                <button
                                                    className="btn btn-sm btn-primary"
                                                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                                                    onClick={async () => {
                                                        await speakText(
                                                            msg.content.replace(/<[^>]+>/g, ''),
                                                            {
                                                                onPlay: () => {
                                                                    setSpeakingMsgId(msg.id);
                                                                    setIsPaused(false);
                                                                },
                                                                onPause: () => setIsPaused(true),
                                                                onEnd: () => {
                                                                    setSpeakingMsgId(null);
                                                                    setIsPaused(false);
                                                                },
                                                            }
                                                        );
                                                    }}
                                                >
                                                    {/* Play Icon */}
                                                    <svg width="32" height="32" viewBox="0 0 32 32">
                                                        <circle cx="16" cy="16" r="16" fill="#4f46e5" />
                                                        <polygon points="12,9 24,16 12,23" fill="#fff" />
                                                    </svg>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {/* Show only the text, no controls, for other message types */}
                                {msg.content && (msg.image || msg.type !== 'bot') && (
                                    <div
                                        dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                                        style={{ lineHeight: 1.6 }}
                                    />
                                )}
                                {msg.confidence && (
                                    <div style={{
                                        marginTop: 'var(--space-sm)',
                                        fontSize: '0.75rem',
                                        color: 'var(--text-muted)'
                                    }}>
                                        Confidence: {Math.round(msg.confidence * 100)}%
                                    </div>
                                )}
                            </div>
                            {msg.type === 'user' && (
                                <div style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--bg-tertiary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0
                                }}>
                                    <User size={20} />
                                </div>
                            )}
                        </div>
                    ))}

                    {isLoading && (
                        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                            <div style={{
                                width: 36,
                                height: 36,
                                borderRadius: 'var(--radius-full)',
                                background: 'var(--primary-500)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Bot size={20} color="white" />
                            </div>
                            <div style={{
                                padding: 'var(--space-md) var(--space-lg)',
                                background: 'var(--bg-tertiary)',
                                borderRadius: 'var(--radius-lg)',
                                borderBottomLeftRadius: 'var(--radius-sm)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-sm)'
                            }}>
                                <Loader size={16} className="animate-spin" />
                                Analyzing...
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Image Preview */}
                {previewImage && (
                    <div style={{
                        padding: 'var(--space-md)',
                        borderTop: '1px solid var(--glass-border)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-md)'
                    }}>
                        <div style={{ position: 'relative' }}>
                            <img
                                src={previewImage}
                                alt="Preview"
                                style={{
                                    height: 60,
                                    borderRadius: 'var(--radius-md)'
                                }}
                            />
                            <button
                                onClick={() => setPreviewImage(null)}
                                style={{
                                    position: 'absolute',
                                    top: -8,
                                    right: -8,
                                    width: 24,
                                    height: 24,
                                    borderRadius: 'var(--radius-full)',
                                    background: 'var(--error-500)',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    border: 'none',
                                    cursor: 'pointer'
                                }}
                            >
                                <X size={14} />
                            </button>
                        </div>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            Image ready for analysis
                        </span>
                    </div>
                )}

                {/* Input */}
                <div style={{
                    padding: 'var(--space-lg)',
                    borderTop: '1px solid var(--glass-border)',
                    display: 'flex',
                    gap: 'var(--space-md)',
                    alignItems: 'flex-end'
                }}>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        accept="image/*"
                        style={{ display: 'none' }}
                    />
                    <button
                        className="btn btn-icon btn-secondary"
                        onClick={() => fileInputRef.current.click()}
                        title="Upload plant image"
                    >
                        <Camera size={20} />
                    </button>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Describe your plant's issue or ask a question..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        style={{ flex: 1 }}
                    />
                    <button
                        className="btn btn-primary btn-icon"
                        onClick={handleSend}
                        disabled={!input.trim() && !previewImage}
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>

            {/* Quick Questions */}
            <div style={{
                marginTop: 'var(--space-lg)',
                display: 'flex',
                gap: 'var(--space-sm)',
                flexWrap: 'wrap'
            }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginRight: 'var(--space-sm)' }}>
                    Quick questions:
                </span>
                {['Yellow leaves', 'Brown tips', 'Pests on plant', 'How to water?', 'Repotting guide'].map((q) => (
                    <button
                        key={q}
                        className="btn btn-sm btn-ghost"
                        onClick={() => {
                            setInput(q);
                            setTimeout(() => handleSend(), 100);
                        }}
                        style={{ fontSize: '0.75rem' }}
                    >
                        {q}
                    </button>
                ))}
            </div>
        </div>
    );
}
