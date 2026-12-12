import React, { useState, useEffect, useRef } from 'react';
import { Sun, Wind, Package, Flame, Clock, Bot, Send } from 'lucide-react';
import sunDriedImg from '../assets/preservation/dry tomatoes.jpg';
import tomatoPowderImg from '../assets/preservation/dry tomamto powder.webp';
import canningImg from '../assets/preservation/Canning Whole Tomatoes.jpg';
import tomatoPasteImg from '../assets/preservation/Homemade Tomato Paste.jpg';
import './Preservation.css';

const Preservation = () => {
    // --- Chat State ---
    const [messages, setMessages] = useState([
        { id: 1, text: "Hello! I'm your Preservation Expert. Ask me how to preserve your harvest!", sender: 'bot' }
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
            const contextMessage = `[Preservation Expert Request - Canning, Drying, Pickling, Paste] ${userMessage}`;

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
        <div className="preservation-page container">
            <section className="preservation-hero">
                <h1><Flame size={32} /> Crop Preservation</h1>
                <p>Don't waste a single crop. Turn excess harvest into long-lasting value.</p>
            </section>

            {/* Sun Drying Section */}
            <section className="method-section">
                <div className="method-header">
                    <Sun size={32} color="#f59e0b" />
                    <h2>Sun Drying Produce</h2>
                </div>
                <div className="method-content">
                    <div className="steps">
                        <h3>Process Checklist</h3>
                        <ul className="steps-list">
                            <li><strong>Select & Wash:</strong> Use firm, ripe red tomatoes. Wash thoroughly and dry.</li>
                            <li><strong>Slice:</strong> Cut into even slices (approx. 1cm thick).</li>
                            <li><strong>Season (Optional):</strong> Lightly sprinkle salt to speed up drying and add flavor.</li>
                            <li><strong>Arrange:</strong> Place on clean wire racks or mesh trays. Do not overlap.</li>
                            <li><strong>Sun Dry:</strong> Place in direct hot sun. Cover with thin net to keep flies away.</li>
                            <li><strong>Check:</strong> Takes 2-4 days. Ready when leathery and non-sticky.</li>
                        </ul>
                    </div>
                    <div className="visual-container">
                        <img
                            src={sunDriedImg}
                            alt="Sun dried produce"
                            className="method-image"
                        />
                    </div>
                </div>
            </section>



            {/* Tomato Powder Section */}
            <section className="method-section">
                <div className="method-header">
                    <Wind size={32} color="#ef4444" />
                    <h2>Making Produce Powder</h2>
                </div>
                <div className="method-content">
                    <div className="visual-container">
                        <img
                            src={tomatoPowderImg}
                            alt="Produce powder"
                            className="method-image"
                        />
                    </div>
                    <div className="steps">
                        <h3>Process Checklist</h3>
                        <ul className="steps-list">
                            <li><strong>Ensure Dryness:</strong> Tomatoes must be "cracker dry" (snap when bent, not leathery).</li>
                            <li><strong>Crisping:</strong> If rubbery, bake in oven at lowest temp (50°C) for 1 hour to fully dry.</li>
                            <li><strong>Grind:</strong> Use a blender, coffee grinder, or mortar/pestle to crush into fine powder.</li>
                            <li><strong>Sift:</strong> Pass through a sieve to remove large skins or seeds.</li>
                            <li><strong>Store:</strong> Keep in an airtight glass jar in a cool, dark place.</li>
                        </ul>
                        <div className="tip-box" style={{ background: '#ecfdf5', padding: '10px', borderRadius: '8px', marginTop: '10px', border: '1px solid #10b981' }}>
                            <strong><Clock size={16} style={{ verticalAlign: 'text-bottom' }} /> Shelf Life:</strong> Lasts up to 1 year! Use in stews, soups, or sauces.
                        </div>
                    </div>
                </div>
            </section>

            {/*  Canning Section */}
            <section className="method-section">
                <div className="method-header">
                    <Package size={32} color="#0ea5e9" />
                    <h2>Canning Produce</h2>
                </div>
                <div className="method-content">
                    <div className="steps">
                        <h3>Process Checklist</h3>
                        <ul className="steps-list">
                            <li><strong>Sterilize:</strong> Boil glass jars and lids for 10 mins to kill bacteria.</li>
                            <li><strong>Blanch & Peel:</strong> Dip tomatoes in boiling water for 30s, then ice water. Peel skins off.</li>
                            <li><strong>Fill Jars:</strong> Pack whole or halved tomatoes into jars. Add 1 tsp lemon juice per jar (for acidity).</li>
                            <li><strong>Seal:</strong> Wipe rims clean, place lids, and screw bands fingertip tight.</li>
                            <li><strong>Boil Bath:</strong> Submerge filled jars in boiling water for 45 mins.</li>
                            <li><strong>Cool:</strong> Let cool undisturbed for 24 hours. Check seals (lids should not pop).</li>
                        </ul>
                    </div>
                    <div className="visual-container">
                        <img
                            src={canningImg}
                            alt="Canned produce"
                            className="method-image"
                        />
                    </div>
                </div>
            </section>

            {/* Tomato Paste Section */}
            <section className="method-section">
                <div className="method-header">
                    <Flame size={32} color="#9f1239" />
                    <h2>Homemade Produce Paste</h2>
                </div>
                <div className="method-content">
                    <div className="visual-container">
                        <img
                            src={tomatoPasteImg}
                            alt="Produce paste"
                            className="method-image"
                        />
                    </div>
                    <div className="steps">
                        <h3>Process Checklist</h3>
                        <ul className="steps-list">
                            <li><strong>Cook:</strong> Chop tomatoes and simmer until soft (about 20 mins).</li>
                            <li><strong>Strain:</strong> Push through a sieve to remove seeds and skins.</li>
                            <li><strong>Reduce:</strong> Simmer pulp on very low heat for 3-4 hours, stirring often until thick and dark red.</li>
                            <li><strong>Finish:</strong> Add salt and olive oil.</li>
                            <li><strong>Store:</strong> Keep in a jar with a layer of oil on top (fridge) or freeze in ice cube trays.</li>
                        </ul>
                    </div>
                </div>
            </section>
            {/* AI Expert Chat Section */}
            <div className="preservation-chat-section">
                <div className="chat-header">
                    <Bot size={24} />
                    <h2>Preservation Expert</h2>
                </div>

                <div className="chat-messages">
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

                <form className="chat-input-area" onSubmit={handleSend}>
                    <input
                        type="text"
                        placeholder="Ask about canning, drying, or pickling..."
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

export default Preservation;
