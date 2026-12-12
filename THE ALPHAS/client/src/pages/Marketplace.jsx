import React, { useState } from 'react';
import { Store, Plus, MapPin, User, Tag } from 'lucide-react';
import './Marketplace.css';

const Marketplace = () => {
    const [listings, setListings] = useState([
        { id: 1, name: "Fresh Maize", price: 1500, quantity: "200kg", location: "Kampala", seller: "John Doe", description: "Freshly harvested maize, perfect for roasting.", image: null },
        { id: 2, name: "Green Beans", price: 3000, quantity: "50kg", location: "Jinja", seller: "Alice M.", description: "Sweet organic green beans.", image: null },
        { id: 3, name: "Large Cabbages", price: 2000, quantity: "150kg", location: "Mbarara", seller: "Peter K.", description: "Large fresh cabbages for salads and stews.", image: null }
    ]);

    const [newListing, setNewListing] = useState({ name: '', price: '', quantity: '', location: '', description: '', image: null });
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleSellClick = () => {
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setNewListing({ ...newListing, image: e.target.files[0] });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const listing = {
            id: listings.length + 1,
            ...newListing,
            price: Number(newListing.price),
            seller: "Me (You)" // Assuming the seller is "Me (You)" for new listings
        };
        setListings([...listings, listing]);
        setNewListing({ name: '', price: '', quantity: '', location: '', description: '', image: null });
        handleCloseModal();
    };

    return (
        <div className="marketplace container">
            <div className="marketplace-header">
                <h2>Direct-to-Buyer Marketplace</h2>
                <p>Sell your produce directly to buyers at fair prices.</p>
            </div>

            <div className="listings-grid">
                {listings.map((item) => (
                    <div key={item.id} className="product-card">
                        <div className="product-image">
                            {item.image ? (
                                <img src={URL.createObjectURL(item.image)} alt={item.name} />
                            ) : (
                                <div className="placeholder-image">
                                    <Tag size={40} />
                                </div>
                            )}
                        </div>
                        <div className="product-details">
                            <h3>{item.name}</h3>
                            <div className="price-tag">UGX {item.price.toLocaleString()}/kg</div>
                            <div className="product-meta">
                                <span><Store size={14} /> {item.quantity}</span>
                                <span><MapPin size={14} /> {item.location}</span>
                            </div>
                            {item.description && <p className="product-desc">{item.description}</p>}
                            <div className="seller-info">
                                <User size={14} /> {item.seller}
                            </div>
                            <button className="buy-btn">Contact Seller</button>
                        </div>
                    </div>
                ))}
            </div>

            <button className="fab" onClick={handleSellClick}>
                <Plus size={24} /> <span>Sell Produce</span>
            </button>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>List Your Produce</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Crop Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Red Onions"
                                    value={newListing.name}
                                    onChange={e => setNewListing({ ...newListing, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Price per kg (UGX)</label>
                                <input
                                    type="number"
                                    placeholder="e.g. 3000"
                                    value={newListing.price}
                                    onChange={e => setNewListing({ ...newListing, price: e.target.value })}
                                    required
                                /></div>
                            <div className="form-group">
                                <label>Available Quantity</label>
                                <input
                                    required
                                    placeholder="e.g. 500kg"
                                    value={newListing.quantity}
                                    onChange={e => setNewListing({ ...newListing, quantity: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Location</label>
                                <input
                                    required
                                    placeholder="e.g. Meru"
                                    value={newListing.location}
                                    onChange={e => setNewListing({ ...newListing, location: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    className="form-textarea"
                                    rows="3"
                                    placeholder="Describe your produce..."
                                    value={newListing.description}
                                    onChange={e => setNewListing({ ...newListing, description: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Upload Image</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="file-input"
                                />
                            </div>

                            {newListing.image && (
                                <div className="image-preview">
                                    <img src={newListing.image} alt="Preview" />
                                </div>
                            )}

                            <div className="form-actions">
                                <button type="button" className="btn-secondary" onClick={handleCloseModal}>Cancel</button>
                                <button type="submit" className="btn-primary">List Item</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Marketplace;
