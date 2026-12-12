import React, { useState } from 'react';
import { Store, Plus, MapPin, User, Tag, Edit, Trash2 } from 'lucide-react';
import './SellProduce.css';

const SellProduce = () => {
    const [myListings, setMyListings] = useState([
        { id: 1, name: "Fresh Maize", price: 1500, quantity: "200kg", location: "Kampala", description: "Freshly harvested maize from my farm.", image: null }
    ]);

    const [newListing, setNewListing] = useState({ name: '', price: '', quantity: '', location: '', description: '', image: null });
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setNewListing({ ...newListing, image: URL.createObjectURL(e.target.files[0]) });
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const listing = {
            id: myListings.length + 1,
            ...newListing,
            price: Number(newListing.price),
        };
        setMyListings([...myListings, listing]);
        setNewListing({ name: '', price: '', quantity: '', location: '', description: '', image: null });
        setIsModalOpen(false);
    };

    const handleDelete = (id) => {
        setMyListings(myListings.filter(item => item.id !== id));
    };

    return (
        <div className="marketplace container">
            <div className="marketplace-header">
                <h2>My Farm Shop</h2>
                <p>Manage your harvest and list crops for buyers to see.</p>
            </div>

            <button className="fab" onClick={() => setIsModalOpen(true)}>
                <Plus size={24} /> <span>Add Crop</span>
            </button>

            <div className="listings-grid">
                {myListings.map((item) => (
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
                            <h3>{item.name}</h3>
                            <div className="price-tag">UGX {item.price.toLocaleString()}/kg</div>
                            <div className="product-meta">
                                <span><Store size={14} /> {item.quantity}</span>
                                <span><MapPin size={14} /> {item.location}</span>
                            </div>
                            {item.description && <p className="product-desc">{item.description}</p>}
                            <div className="action-buttons" style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                                <button className="btn-secondary" style={{ flex: 1 }}><Edit size={16} /> Edit</button>
                                <button className="btn-secondary" style={{ flex: 1, color: '#ef4444', borderColor: '#ef4444' }} onClick={() => handleDelete(item.id)}><Trash2 size={16} /> Delete</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>List Your Harvest</h3>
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
                                    placeholder="e.g. Kampala"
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
                            <div className="form-actions">
                                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                                <button type="submit" className="btn-primary">List Item</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SellProduce;
