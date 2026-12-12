import React, { useState, useEffect, useRef } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Send, TrendingUp, DollarSign, Bot } from 'lucide-react';
import './Prices.css';

const mockPriceData = [
    { month: 'Jan', tomato: 2800, onion: 2100, potato: 1500, maize: 1200, beans: 2800 },
    { month: 'Feb', tomato: 3200, onion: 2200, potato: 1600, maize: 1250, beans: 2900 },
    { month: 'Mar', tomato: 3000, onion: 2500, potato: 1400, maize: 1300, beans: 3100 },
    { month: 'Apr', tomato: 4000, onion: 2800, potato: 1800, maize: 1400, beans: 3000 },
    { month: 'May', tomato: 4500, onion: 2600, potato: 2000, maize: 1500, beans: 3200 },
    { month: 'Jun', tomato: 3800, onion: 2400, potato: 1800, maize: 1450, beans: 3000 },
];

const Prices = () => {
    // --- Chat State ---
    const [messages, setMessages] = useState([
        { id: 1, text: "Welcome! I'm your Market Analyst. Ask me about price trends or market predictions.", sender: 'bot' }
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
            // Contextualize the message for the AI
            const contextMessage = `[Market Analysis Request] ${userMessage}`;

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
            return "I'm having trouble connecting to the market server. Please try again later.";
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
        <div className="prices-page container">
            {/* Chart Section */}
            <div className="chart-section">
                <div className="chart-header">
                    <h2><TrendingUp size={24} style={{ marginRight: '10px' }} /> Market Trends ({new Date().getFullYear()})</h2>
                </div>
                <div className="chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={mockPriceData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis unit=" UGX" />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="tomato" stroke="#ef4444" strokeWidth={2} name="Tomato" />
                            <Line type="monotone" dataKey="onion" stroke="#8b5cf6" strokeWidth={2} name="Onion" />
                            <Line type="monotone" dataKey="potato" stroke="#eab308" strokeWidth={2} name="Potato" />
                            <Line type="monotone" dataKey="maize" stroke="#f97316" strokeWidth={2} name="Maize" />
                            <Line type="monotone" dataKey="beans" stroke="#22c55e" strokeWidth={2} name="Beans" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="current-prices-section" style={{ marginTop: '20px' }}>
                    <h3 style={{ marginBottom: '15px', color: 'var(--primary-dark)', fontSize: '1.2rem' }}>Current Market Prices ({new Date().getFullYear()})</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid var(--border)' }}>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)' }}>Crop</th>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)' }}>Price per Kg (UGX)</th>
                                <th style={{ padding: '12px', color: 'var(--text-secondary)' }}>Trend</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '12px', fontWeight: 'bold' }}>🍅 Tomato</td>
                                <td style={{ padding: '12px', color: '#ef4444', fontWeight: 'bold' }}>3,800</td>
                                <td style={{ padding: '12px', color: '#dc2626' }}>↓ Down</td>
                            </tr>
                            <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '12px', fontWeight: 'bold' }}>🧅 Onion</td>
                                <td style={{ padding: '12px', color: '#8b5cf6', fontWeight: 'bold' }}>2,400</td>
                                <td style={{ padding: '12px', color: '#dc2626' }}>↓ Down</td>
                            </tr>
                            <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '12px', fontWeight: 'bold' }}>🥔 Potato</td>
                                <td style={{ padding: '12px', color: '#eab308', fontWeight: 'bold' }}>1,800</td>
                                <td style={{ padding: '12px', color: '#dc2626' }}>↓ Down</td>
                            </tr>
                            <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '12px', fontWeight: 'bold' }}>🌽 Maize</td>
                                <td style={{ padding: '12px', color: '#f97316', fontWeight: 'bold' }}>1,450</td>
                                <td style={{ padding: '12px', color: '#dc2626' }}>↓ Down</td>
                            </tr>
                            <tr style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '12px', fontWeight: 'bold' }}>🫘 Beans</td>
                                <td style={{ padding: '12px', color: '#22c55e', fontWeight: 'bold' }}>3,000</td>
                                <td style={{ padding: '12px', color: '#dc2626' }}>↓ Down</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* AI Analyst Chat Section */}
            <div className="analyst-chat-section">
                <div className="analyst-header">
                    <Bot size={24} />
                    <h2>AI Market Analyst</h2>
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
                        placeholder="Ask about price forecasts..."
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

export default Prices;
