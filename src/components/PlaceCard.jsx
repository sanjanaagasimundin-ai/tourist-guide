import React from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaStar, FaHeart, FaRegHeart } from 'react-icons/fa';
import './PlaceCard.css';

const PlaceCard = ({ place, isFavorite, onToggleFavorite }) => {
  return (
    <div className="place-card glass-panel animate-fade-in">
      <div className="place-image-container">
        <img src={place.image} alt={place.name} className="place-image" loading="lazy" />
        {place.trending && <span className="badge trending-badge">Trending</span>}
        <button 
          className="favorite-btn" 
          onClick={(e) => {
            e.preventDefault();
            onToggleFavorite(place.id);
          }}
          aria-label="Toggle Favorite"
        >
          {isFavorite ? <FaHeart color="var(--danger-color)" /> : <FaRegHeart />}
        </button>
      </div>
      <div className="place-info">
        <div className="place-header">
          <h3 className="place-name">{place.name}</h3>
          <div className="place-rating">
            <FaStar color="var(--accent-color)" />
            <span>{place.rating}</span>
            <span className="reviews-count">({place.reviewsCount})</span>
          </div>
        </div>
        <p className="place-location">
          <FaMapMarkerAlt /> {place.location}
        </p>
        <p className="place-desc">{place.description.substring(0, 80)}...</p>
        <Link to={`/place/${place.id}`} className="btn btn-primary view-details-btn">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default PlaceCard;
