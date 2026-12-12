import React, { useState, useEffect, useContext } from 'react';
import { Star, X, MessageSquare } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import './ReviewModal.css';

const ReviewModal = ({ productId, productName, onClose }) => {
  const { user } = useContext(AuthContext);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');

  useEffect(() => {
    loadReviews();
  }, [productId]);

  const loadReviews = () => {
    const allReviews = JSON.parse(localStorage.getItem('smart_farmer_reviews') || '{}');
    setReviews(allReviews[productId] || []);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user) {
      alert("You must be logged in to leave a review.");
      return;
    }
    if (rating === 0) {
      alert("Please select a star rating.");
      return;
    }

    const allReviews = JSON.parse(localStorage.getItem('smart_farmer_reviews') || '{}');
    const productReviews = allReviews[productId] || [];
    
    const newReview = {
      id: Date.now(),
      userName: user.name || user.email.split('@')[0],
      userEmail: user.email,
      rating,
      comment,
      date: new Date().toLocaleDateString()
    };

    productReviews.unshift(newReview); // Add to beginning
    allReviews[productId] = productReviews;
    localStorage.setItem('smart_farmer_reviews', JSON.stringify(allReviews));
    
    setRating(0);
    setComment('');
    loadReviews();
  };

  return (
    <div className="modal-overlay">
      <div className="review-modal-content">
        <div className="review-modal-header">
          <h3>Reviews for {productName}</h3>
          <button className="icon-btn close-btn" onClick={onClose}><X size={24} /></button>
        </div>

        <div className="review-modal-body">
          <div className="review-form-container">
            <h4>Leave a Review</h4>
            {!user ? (
              <p className="login-prompt">Please log in to leave a review.</p>
            ) : (
              <form onSubmit={handleSubmit} className="review-form">
                <div className="star-rating-input">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      className="star-btn"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      <Star 
                        size={28} 
                        fill={(hoverRating || rating) >= star ? "#fbc02d" : "transparent"} 
                        color={(hoverRating || rating) >= star ? "#fbc02d" : "#cbd5e1"} 
                      />
                    </button>
                  ))}
                </div>
                <textarea 
                  placeholder="Share your experience with this product or seller..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                ></textarea>
                <button type="submit" className="btn btn-primary submit-review-btn">Post Review</button>
              </form>
            )}
          </div>

          <div className="reviews-list">
            <h4>Customer Reviews ({reviews.length})</h4>
            {reviews.length === 0 ? (
              <div className="no-reviews">
                <MessageSquare size={40} color="#cbd5e1" />
                <p>No reviews yet. Be the first to review!</p>
              </div>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="review-item">
                  <div className="review-item-header">
                    <span className="reviewer-name">{r.userName}</span>
                    <span className="review-date">{r.date}</span>
                  </div>
                  <div className="review-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={16} fill={r.rating >= star ? "#fbc02d" : "transparent"} color={r.rating >= star ? "#fbc02d" : "#cbd5e1"} />
                    ))}
                  </div>
                  <p className="review-comment">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
