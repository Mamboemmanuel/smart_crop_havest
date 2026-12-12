import React, { useState, useEffect } from 'react';
import { Store, Plus, MapPin, User, Package, Search, Star } from 'lucide-react';
import ReviewModal from '../components/ReviewModal';
import './AgriInputs.css';

const AgriInputs = () => {
    const [inputs, setInputs] = useState([
        { id: 'input_1', name: "NPK Fertilizer (10-20-10)", price: 85000, quantity: "50kg Bag", location: "Kampala Central", seller: "AgroVet Supply", description: "High quality NPK fertilizer for all crops.", category: "Fertilizer", image: null },
        { id: 'input_2', name: "Hybrid Maize Seeds (Longe 5)", price: 15000, quantity: "2kg Packet", location: "Jinja", seller: "SeedCo Uganda", description: "Drought resistant, high yielding maize seeds.", category: "Seeds", image: null },
        { id: 'input_3', name: "General Pesticide", price: 25000, quantity: "1 Liter", location: "Mbarara", seller: "FarmCare Solutions", description: "Effective against aphids, whiteflies, and caterpillars.", category: "Medicine", image: null }
    ]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [allRatings, setAllRatings] = useState({});

    useEffect(() => {
        // Load all ratings for quick display
        const reviews = JSON.parse(localStorage.getItem('smart_farmer_reviews') || '{}');
        const ratings = {};
        Object.keys(reviews).forEach(id => {
            const productReviews = reviews[id];
            if (productReviews.length > 0) {
                const sum = productReviews.reduce((acc, rev) => acc + rev.rating, 0);
                ratings[id] = (sum / productReviews.length).toFixed(1);
            }
        });
        setAllRatings(ratings);
    }, [selectedProduct]);

    return (
        <div className="marketplace container" style={{ '--primary': '#0ea5e9' }}>
            <div className="marketplace-header" style={{ background: 'linear-gradient(135deg, #0284c7, #38bdf8)' }}>
                <h2>Agri-Inputs Shop</h2>
                <p>Buy fertilizers, seeds, and medicine to boost your yield.</p>
            </div>

            <button className="fab" onClick={() => setIsModalOpen(true)} style={{ background: '#0284c7' }}>
                <Plus size={24} /> <span>List Input (Sellers)</span>
            </button>

            <div className="listings-grid">
                {inputs.map((item) => (
                    <div key={item.id} className="product-card" style={{ borderTop: '4px solid #0284c7' }}>
                        <div className="product-image">
                            {item.image ? (
                                <img src={item.image} alt={item.name} />
                            ) : (
                                <div className="placeholder-image" style={{ background: '#e0f2fe', color: '#0284c7' }}>
                                    <Package size={40} />
                                </div>
                            )}
                        </div>
                        <div className="product-details">
                            <span style={{ fontSize: '12px', background: '#e0f2fe', color: '#0284c7', padding: '4px 8px', borderRadius: '12px', fontWeight: 'bold' }}>{item.category}</span>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '8px' }}>
                                <h3>{item.name}</h3>
                                {allRatings[item.id] && (
                                    <div style={{ display: 'flex', alignItems: 'center', color: '#fbc02d', fontWeight: 'bold' }}>
                                        <Star size={16} fill="#fbc02d" style={{marginRight: '4px'}} />
                                        {allRatings[item.id]}
                                    </div>
                                )}
                            </div>

                            <div className="price-tag" style={{ color: '#0284c7' }}>UGX {item.price.toLocaleString()}</div>
                            <div className="product-meta">
                                <span><Store size={14} /> {item.quantity}</span>
                                <span><MapPin size={14} /> {item.location}</span>
                            </div>
                            {item.description && <p className="product-desc">{item.description}</p>}
                            <div className="seller-info">
                                <User size={14} /> {item.seller}
                            </div>
                            
                            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                                <button className="buy-btn" style={{ background: '#0284c7', flex: 1 }}>Buy / Contact Seller</button>
                                <button 
                                    className="btn-outline" 
                                    style={{ flex: 1, padding: '10px', borderRadius: '8px', borderColor: '#0284c7', color: '#0284c7' }}
                                    onClick={() => setSelectedProduct({id: item.id, name: item.name})}
                                >
                                    Reviews
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Simple Modal placeholder for adding inputs */}
            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '90%', maxWidth: '500px' }}>
                        <h3>List Agri-Input</h3>
                        <p style={{ margin: '20px 0', color: '#6b7280' }}>Input listing form goes here...</p>
                        <div className="form-actions">
                            <button type="button" className="btn-secondary" style={{ padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }} onClick={() => setIsModalOpen(false)}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {selectedProduct && (
                <ReviewModal 
                    productId={selectedProduct.id} 
                    productName={selectedProduct.name} 
                    onClose={() => setSelectedProduct(null)} 
                />
            )}
        </div>
    );
};

export default AgriInputs;
