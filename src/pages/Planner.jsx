import React from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import PlaceCard from '../components/PlaceCard';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FaTrash, FaMapMarkedAlt } from 'react-icons/fa';
import './Planner.css';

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

const Planner = () => {
  const { places, getPlannerForUser, togglePlanner, getFavoritesForUser, toggleFavorite } = useData();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  if (!currentUser) {
    return (
      <div className="planner-page animate-fade-in container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <div className="glass-panel" style={{ padding: '4rem 2rem', borderRadius: 'var(--border-radius-lg)' }}>
          <FaMapMarkedAlt style={{ fontSize: '4rem', color: 'var(--primary-color)', marginBottom: '1rem' }} />
          <h2>Sign in to start planning</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '1rem auto 2rem' }}>
            Create an account or sign in to build your custom trip itinerary.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/auth')}>Go to Sign In</button>
        </div>
      </div>
    );
  }

  const plannerIds = getPlannerForUser();
  const plannerPlaces = places.filter(p => plannerIds.includes(p.id));
  const favorites = getFavoritesForUser();

  // Calculate center of map based on places, or default to a global view
  const defaultCenter = [20, 0];
  const center = plannerPlaces.length > 0 ? plannerPlaces[0].coordinates : defaultCenter;

  return (
    <div className="planner-page animate-fade-in container">
      <div className="planner-header">
        <h1>Your Trip Itinerary</h1>
        <p className="subtitle">{plannerPlaces.length} destinations selected</p>
      </div>

      {plannerPlaces.length === 0 ? (
        <div className="empty-planner glass-panel">
          <FaMapMarkedAlt className="empty-icon" />
          <h3>Your itinerary is empty</h3>
          <p>Go to the explore page to find amazing places to add to your trip.</p>
          <Link to="/explore" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Explore Places
          </Link>
        </div>
      ) : (
        <div className="planner-content">
          <div className="planner-list">
            <div className="places-grid planner-grid">
              {plannerPlaces.map(place => (
                <div key={place.id} style={{ position: 'relative' }}>
                  <PlaceCard 
                    place={place} 
                    isFavorite={favorites.includes(place.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                  <button 
                    className="remove-from-planner-btn"
                    onClick={() => togglePlanner(place.id)}
                    title="Remove from Itinerary"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="planner-map glass-panel">
            <MapContainer 
              center={center} 
              zoom={plannerPlaces.length > 1 ? 2 : 13} 
              scrollWheelZoom={true} 
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {plannerPlaces.map(place => (
                <Marker key={place.id} position={place.coordinates}>
                  <Popup>
                    <strong>{place.name}</strong><br />
                    {place.location}
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default Planner;
