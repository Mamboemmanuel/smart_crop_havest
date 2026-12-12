import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Package, Thermometer, Droplets, Bot, Send, Archive, Flame } from 'lucide-react';
import './Storage.css';

const Storage = () => {
    // --- Chat State ---
    const [messages, setMessages] = useState([
        { id: 1, text: "Hello! I'm your Post-Harvest Expert. Ask me how to store, pack, or transport your crops to keep them fresh.", sender: 'bot' }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const getAIResponse = async (userMessage) => {
        try {
            const contextMessage = `[Post-Harvest Expert Request - Harvest, Storage, Transport & Market Prep] ${userMessage}`;

            const response = await fetch('http://localhost:5000/api/advisory/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: contextMessage }),
            });

            if (!response.ok) throw new Error('Failed to get response');
            const data = await response.json();
            return data.reply;
        } catch (error) {
            console.error("Error fetching AI response:", error);
            return "Connection error. Please try again later.";
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { id: Date.now(), text: input, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        const aiReply = await getAIResponse(input);

        const botMsg = { id: Date.now() + 1, text: aiReply, sender: 'bot' };
        setMessages(prev => [...prev, botMsg]);
        setIsTyping(false);
    };

    return (
        <div className="storage-page container">
            <div className="storage-hero">
                <h2><Archive size={32} style={{ verticalAlign: 'middle', marginRight: '8px' }} /> Post-Harvest & Storage</h2>
                <p>Reduce losses and keep your produce fresh longer.</p>
                <div style={{ marginTop: '15px' }}>
                    <Link to="/preservation" style={{
                        background: 'white',
                        color: 'var(--primary)',
                        padding: '8px 16px',
                        borderRadius: '20px',
                        textDecoration: 'none',
                        fontWeight: 'bold',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                    }}>
                        <Flame size={16} /> Learn Crop Preservation
                    </Link>
                </div>
            </div>

            <div className="tips-grid">
                {/* Tomato Card */}
                <div className="tip-card">
                    <div className="tip-header">
                        <span style={{ fontSize: '24px' }}>🍅</span>
                        <h3>Tomatoes</h3>
                    </div>
                    <div className="tip-content">
                        <h4><Archive size={16} /> Harvest to Market Guide</h4>
                        <ul className="timeline">
                            <li><strong>Harvest:</strong> Pick when mature green or breaker stage (turning pink). Do not harvest wet fruit.</li>
                            <li><strong>Sorting:</strong> Remove damaged or diseased fruits immediately.</li>
                            <li><strong>Cleaning:</strong> Wipe gently with a dry cloth. Avoid washing unless necessary (dry completely if washed).</li>
                            <li><strong>Packing:</strong> Place in crates with smooth liners. Stack max 2-3 layers.</li>
                            <li><strong>Transport:</strong> Cover crates to shade from sun. Transport during cool hours (morning/night).</li>
                        </ul>
                        <h4><Thermometer size={16} /> Storage Temps</h4>
                        <ul>
                            <li>Mature Green: 12-15°C (Ripen slowly)</li>
                            <li>Fully Ripe: 10-12°C (Shelf life: 1 week)</li>
                        </ul>
                    </div>
                </div>

                {/* Potato Card */}
                <div className="tip-card">
                    <div className="tip-header">
                        <span style={{ fontSize: '24px' }}>🥔</span>
                        <h3>Potatoes</h3>
                    </div>
                    <div className="tip-content">
                        <h4><Thermometer size={16} /> Environment</h4>
                        <ul>
                            <li>Cool, dark, and well-ventilated place.</li>
                            <li>Ideal Temp: 7-10°C.</li>
                        </ul>
                        <h4><Droplets size={16} /> Caution</h4>
                        <ul>
                            <li>Keep dry to prevent rotting.</li>
                            <li>Do not store near onions (causes sprouting).</li>
                            <li>Avoid light to prevent greening (solanine).</li>
                        </ul>
                    </div>
                </div>

                {/* Onion Card */}
                <div className="tip-card">
                    <div className="tip-header">
                        <span style={{ fontSize: '24px' }}>🧅</span>
                        <h3>Onions</h3>
                    </div>
                    <div className="tip-content">
                        <h4><Package size={16} /> Curing</h4>
                        <ul>
                            <li>Dry in sun for 2-3 days after harvest.</li>
                            <li>Cut tops 2cm when fully dry.</li>
                        </ul>
                        <h4><Archive size={16} /> Storage</h4>
                        <ul>
                            <li>Use mesh bags or open crates for airflow.</li>
                            <li>Keep dry and cool (0-4°C represents ideal, but ambient dry air works).</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* AI Expert Chat Section */}
            <div className="storage-chat-section">
                <div className="storage-chat-header">
                    <Bot size={24} />
                    <h2>Storage Assistant</h2>
                </div>

                <div className="analyst-messages">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`message-bubble ${msg.sender}`}>
                            {msg.sender === 'bot' && <div className="avatar"><Bot size={16} /></div>}
                            <div className="text">
                                {msg.text.split('\n').map((line, i) => (
                                    <p key={i} style={{ margin: 0 }}>{line}</p>
                                ))}
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="message-bubble bot">
                            <div className="avatar"><Bot size={16} /></div>
                            <div className="text typing-indicator">
                                <span>.</span><span>.</span><span>.</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <form className="analyst-input-area" onSubmit={handleSend}>
                    <input
                        type="text"
                        placeholder="Ask about storage, packing, or transporting..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isTyping}
                    />
                    <button type="submit" disabled={!input.trim() || isTyping}>
                        <Send size={20} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Storage;
