import React, { useState, useEffect } from 'react';
import { Store, MapPin, User, Tag, Search, Filter, Star } from 'lucide-react';
import ReviewModal from '../components/ReviewModal';
import './BuyProduce.css';

const BuyProduce = () => {
    const [listings, setListings] = useState([
        { id: 'produce_1', name: "Fresh Maize", price: 1500, quantity: "200kg", location: "Kampala", seller: "John Doe", description: "Freshly harvested maize, perfect for roasting.", image: null },
        { id: 'produce_2', name: "Green Beans", price: 3000, quantity: "50kg", location: "Jinja", seller: "Alice M.", description: "Sweet organic green beans.", image: null },
        { id: 'produce_3', name: "Large Cabbages", price: 2000, quantity: "150kg", location: "Mbarara", seller: "Peter K.", description: "Large fresh cabbages for salads and stews.", image: null },
        { id: 'produce_4', name: "Sweet Potatoes", price: 1200, quantity: "300kg", location: "Mbale", seller: "Sarah T.", description: "Freshly dug sweet potatoes.", image: null }
    ]);

    const [searchTerm, setSearchTerm] = useState("");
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
    }, [selectedProduct]); // Reload when modal closes

    const filteredListings = listings.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        item.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="marketplace container">
            <div className="marketplace-header">
                <h2>Fresh Crop Market</h2>
                <p>Buy fresh produce directly from local farmers.</p>
            </div>

            <div className="search-bar" style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search size={20} style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }} />
                    <input 
                        type="text" 
                        placeholder="Search for crops or locations..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ width: '100%', padding: '12px 15px 12px 45px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                    />
                </div>
                <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Filter size={20} /> Filters
                </button>
            </div>

            <div className="listings-grid">
                {filteredListings.map((item) => (
                    <div key={item.id} className="product-card">
                        <div className="product-image">
                            {item.image ? (
                                <img src={item.image} alt={item.name} />
                            ) : (
                                <div className="placeholder-image">
                                    <Tag size={40} />
                                </div>
                            )}
                        </div>
                        <div className="product-details">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h3>{item.name}</h3>
                                {allRatings[item.id] && (
                                    <div style={{ display: 'flex', alignItems: 'center', color: '#fbc02d', fontWeight: 'bold' }}>
                                        <Star size={16} fill="#fbc02d" style={{marginRight: '4px'}} />
                                        {allRatings[item.id]}
                                    </div>
                                )}
                            </div>
                            <div className="price-tag">UGX {item.price.toLocaleString()}/kg</div>
                            <div className="product-meta">
                                <span><Store size={14} /> {item.quantity}</span>
                                <span><MapPin size={14} /> {item.location}</span>
                            </div>
                            {item.description && <p className="product-desc">{item.description}</p>}
                            <div className="seller-info">
                                <User size={14} /> {item.seller}
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                                <button className="buy-btn" style={{ flex: 1 }}>Contact Farmer</button>
                                <button 
                                    className="btn-outline" 
                                    style={{ flex: 1, padding: '10px', borderRadius: '8px' }}
                                    onClick={() => setSelectedProduct({id: item.id, name: item.name})}
                                >
                                    Reviews
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
                
                {filteredListings.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                        No crops found matching your search.
                    </div>
                )}
            </div>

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

export default BuyProduce;
