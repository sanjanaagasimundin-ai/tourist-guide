import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaMapMarkerAlt, FaStar, FaMap, FaPaperPlane, FaPlus, FaCheck, FaSpinner, FaCamera } from 'react-icons/fa';
import './PlaceDetails.css';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { fetchNearbyAttractions } from '../services/api';

// Fix leaflet marker icon issue in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const PlaceDetails = () => {
  const { id } = useParams();
  const { places, getReviewsForPlace, addReview, toggleFavorite, getFavoritesForUser, togglePlanner, getPlannerForUser } = useData();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  
  const [highlights, setHighlights] = useState([]);
  const [loadingHighlights, setLoadingHighlights] = useState(true);

  const place = places.find(p => p.id === id);
  const reviews = getReviewsForPlace(id);
  const isFavorite = getFavoritesForUser().includes(id);
  const isInPlanner = getPlannerForUser().includes(id);

  useEffect(() => {
    if (place && place.coordinates) {
      setLoadingHighlights(true);
      fetchNearbyAttractions(place.coordinates[0], place.coordinates[1])
        .then(data => {
          setHighlights(data);
          setLoadingHighlights(false);
        });
    }
  }, [place]);

  if (!place) {
    return <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>Place not found</div>;
  }

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!currentUser) {
      navigate('/auth');
      return;
    }
    if (reviewText.trim()) {
      addReview(id, reviewText, parseInt(rating));
      setReviewText('');
      setRating(5);
    }
  };

  const handleToggleFavorite = () => {
    if (!currentUser) {
      navigate('/auth');
      return;
    }
    toggleFavorite(id);
  };

  const handleTogglePlanner = () => {
    if (!currentUser) {
      navigate('/auth');
      return;
    }
    togglePlanner(id);
  };

  return (
    <div className="place-details-page animate-fade-in">
      <div className="details-hero">
        <img src={place.image} alt={place.name} className="details-hero-img" />
        <div className="details-hero-overlay"></div>
        <div className="container details-hero-content">
          <Link to="/" className="back-btn">
            <FaArrowLeft /> Back to Explore
          </Link>
          <div className="details-header">
            <span className="category-badge">{place.category}</span>
            <h1 className="details-title">{place.name}</h1>
            <div className="details-meta">
              <span className="meta-item"><FaMapMarkerAlt /> {place.location}</span>
              <span className="meta-item"><FaStar color="var(--accent-color)" /> {place.rating} ({place.reviewsCount} reviews)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container details-content-grid">
        <div className="details-main glass-panel">
          <h2>About {place.name}</h2>
          <p className="details-description">{place.description}</p>
          
          <div className="highlights-section" style={{ marginTop: '3rem' }}>
            <h3><FaCamera /> Top Highlights & Visiting Spots</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Popular tourist attractions near this location.</p>
            
            {loadingHighlights ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <FaSpinner className="fa-spin" style={{ color: 'var(--primary-color)', fontSize: '2rem' }} />
                <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Discovering nearby attractions...</p>
              </div>
            ) : highlights.length > 0 ? (
              <div className="highlights-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                {highlights.map(h => (
                  <div key={h.id} className="highlight-card glass-panel" style={{ padding: '1rem', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius-sm)' }}>
                    <h4 style={{ marginBottom: '0.25rem', fontSize: '1.1rem' }}>{h.name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary-color)', textTransform: 'uppercase', fontWeight: '600' }}>
                      {h.type || 'Attraction'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-highlights" style={{ padding: '2rem', background: 'var(--bg-primary)', borderRadius: 'var(--border-radius-md)', textAlign: 'center', border: '1px dashed var(--border-color)' }}>
                <p style={{ color: 'var(--text-secondary)' }}>No major visiting spots found within 5km.</p>
              </div>
            )}
          </div>

          <div className="map-section">
            <h3><FaMap /> Location</h3>
            <div className="map-container">
              <MapContainer center={place.coordinates} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={place.coordinates}>
                  <Popup>{place.name}</Popup>
                </Marker>
                
                {/* Render Highlights on map too */}
                {highlights.map(h => (
                  <Marker key={h.id} position={[h.lat, h.lon]}>
                    <Popup><strong>{h.name}</strong><br/>{h.type}</Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>

          <div className="reviews-section" style={{ marginTop: '3rem' }}>
            <h3>Reviews & Ratings</h3>
            
            <form onSubmit={handleAddReview} className="review-form glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <select 
                  value={rating} 
                  onChange={(e) => setRating(e.target.value)}
                  className="input-field"
                  style={{ width: '100px' }}
                >
                  {[5,4,3,2,1].map(num => <option key={num} value={num}>{num} Stars</option>)}
                </select>
                <input 
                  type="text" 
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder={currentUser ? "Write a review..." : "Log in to write a review"}
                  className="input-field"
                  disabled={!currentUser}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={!currentUser}>
                <FaPaperPlane /> Submit Review
              </button>
            </form>

            <div className="reviews-list">
              {reviews.length > 0 ? (
                reviews.map(review => (
                  <div key={review.id} className="review-card" style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <strong>{review.userName}</strong>
                      <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        {new Date(review.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <div style={{ color: 'var(--accent-color)', margin: '0.5rem 0' }}>
                      {[...Array(5)].map((_, i) => (
                        <FaStar key={i} color={i < review.rating ? 'var(--accent-color)' : 'var(--border-color)'} />
                      ))}
                    </div>
                    <p style={{ color: 'var(--text-secondary)' }}>{review.text}</p>
                  </div>
                ))
              ) : (
                <p style={{ color: 'var(--text-secondary)' }}>No reviews yet. Be the first to review!</p>
              )}
            </div>
          </div>
        </div>

        <div className="details-sidebar glass-panel">
          <h3>Plan Your Trip</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Add {place.name} to your custom itinerary.</p>
          <button 
            className={`btn ${isInPlanner ? 'btn-secondary' : 'btn-primary'}`} 
            style={{ width: '100%', marginBottom: '1rem' }}
            onClick={handleTogglePlanner}
          >
            {isInPlanner ? <><FaCheck /> Added to Planner</> : <><FaPlus /> Add to Planner</>}
          </button>
          <button 
            className={`btn ${isFavorite ? 'btn-primary' : 'btn-secondary'}`} 
            style={{ width: '100%' }}
            onClick={handleToggleFavorite}
          >
            {isFavorite ? 'Remove from Favorites' : 'Save to Favorites'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaceDetails;
