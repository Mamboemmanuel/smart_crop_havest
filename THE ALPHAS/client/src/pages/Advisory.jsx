import React, { useState, useEffect, useRef } from 'react';
import { Send, Sprout, User, Sparkles } from 'lucide-react';
import './Advisory.css';

const Advisory = () => {
    const [messages, setMessages] = useState([
        { id: 1, text: "Hello! I am your AI agricultural expert. How can I help you today?", sender: 'bot' }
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
            const response = await fetch('http://localhost:5000/api/advisory/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: userMessage }),
            });

            if (!response.ok) {
                throw new Error('Failed to get response');
            }

            const data = await response.json();
            return data.reply;
        } catch (error) {
            console.error("Error fetching AI response:", error);
            return "I'm having trouble connecting to the server. Please ensure the backend is running.";
        }
    };

    const handleSend = async (e, textOverride = null) => {
        if (e) e.preventDefault();
        const userText = textOverride || input;

        if (!userText.trim()) return;

        const userMsg = { id: Date.now(), text: userText, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        const aiReply = await getAIResponse(userText);

        const botMsg = { id: Date.now() + 1, text: aiReply, sender: 'bot' };
        setMessages(prev => [...prev, botMsg]);
        setIsTyping(false);
    };

    const QuickTips = [
        "Why are leaves yellow?",
        "How to treat whiteflies?",
        "Best fertilizer?",
        "Black spots on fruit"
    ];

    return (
        <div className="advisory-page container">
            <div className="chat-container">
                <div className="chat-header">
                    <div className="header-title">
                        <Sprout size={24} />
                        <h2>Smart Advisory Agent</h2>
                    </div>
                    <span className="status-dot"></span>
                </div>

                <div className="messages-area">
                    {messages.map((msg) => (
                        <div key={msg.id} className={`message-bubble ${msg.sender}`}>
                            <div className="avatar">
                                {msg.sender === 'bot' ? <Sprout size={16} /> : <User size={16} />}
                            </div>
                            <div className="message-content">
                                <div className="text">
                                    {msg.text.split('\n').map((line, i) => (
                                        <p key={i}>{line}</p>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="message-bubble bot">
                            <div className="avatar"><Sprout size={16} /></div>
                            <div className="text typing-indicator">
                                <span>.</span><span>.</span><span>.</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div className="quick-tips">
                    {QuickTips.map((tip, idx) => (
                        <button
                            key={idx}
                            className="chip"
                            onClick={() => handleSend(null, tip)}
                            disabled={isTyping}
                        >
                            <Sparkles size={12} /> {tip}
                        </button>
                    ))}
                </div>

                <form className="input-area" onSubmit={handleSend}>
                    <input
                        type="text"
                        placeholder="Describe your crop issue..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isTyping}
                    />
                    <button type="submit" className="btn-primary" disabled={!input.trim() || isTyping}>
                        <Send size={20} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Advisory;
