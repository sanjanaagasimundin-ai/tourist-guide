import React, { useState } from 'react';
import PlaceCard from '../components/PlaceCard';
import { FaSearch, FaFilter, FaSpinner } from 'react-icons/fa';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [showFilters, setShowFilters] = useState(false);

  const { places, searchResults, isSearching, executeSearch, toggleFavorite, getFavoritesForUser } = useData();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const isExplorePage = location.pathname === '/explore';
  const favorites = getFavoritesForUser();
  
  const categories = ['All', ...new Set(places.map(p => p.category))];

  const handleToggleFavorite = (id) => {
    if (!currentUser) {
      navigate('/auth');
      return;
    }
    toggleFavorite(id);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      if (!isExplorePage) navigate('/explore');
      executeSearch(searchTerm);
    }
  };

  // Determine which places to show
  let displayPlaces = places;
  if (searchResults.length > 0) {
    displayPlaces = searchResults; // If we just searched globally, show those results
  }

  const filteredPlaces = displayPlaces.filter(place => {
    if (searchResults.length === 0) {
       // Only apply local text filtering if we aren't showing global search results
       const matchesSearch = place.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             place.location.toLowerCase().includes(searchTerm.toLowerCase());
       if (!matchesSearch) return false;
    }
    const matchesCategory = activeCategory === 'All' || place.category === activeCategory;
    return matchesCategory;
  });

  return (
    <div className="home-page animate-fade-in">
      {!isExplorePage && (
        <div className="hero-section">
          <div className="container hero-content">
            <h1 className="hero-title">
              Discover The World's <br/>
              <span className="text-gradient">Most Amazing Places</span>
            </h1>
            <p className="hero-subtitle">Plan your next adventure, explore breathtaking destinations, and create unforgettable memories.</p>
            
            <form className="search-bar glass-panel" onSubmit={handleSearch}>
              <FaSearch className="search-icon" />
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search globally for any destination..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="btn btn-primary search-btn" disabled={isSearching}>
                {isSearching ? <FaSpinner className="fa-spin" /> : 'Explore Now'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className={`container places-section ${isExplorePage ? 'explore-mode' : ''}`}>
        <div className="section-header">
          <h2>{searchResults.length > 0 ? `Search Results for "${searchTerm}"` : (isExplorePage ? 'Explore Destinations' : 'Trending Destinations')}</h2>
          
          <div className="filter-container">
            <button 
              className={`btn ${showFilters ? 'btn-primary' : 'btn-secondary'} filter-btn`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter /> Filters
            </button>
            
            {showFilters && (
              <div className="filter-dropdown glass-panel">
                <h4>Categories</h4>
                <div className="category-chips">
                  {categories.map(cat => (
                    <button 
                      key={cat} 
                      className={`chip ${activeCategory === cat ? 'active' : ''}`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {isExplorePage && (
          <form className="explore-search glass-panel" onSubmit={handleSearch} style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', padding: '0.5rem 1rem', borderRadius: 'var(--border-radius-full)' }}>
            <FaSearch style={{ color: 'var(--text-secondary)', marginRight: '1rem' }} />
            <input 
              type="text" 
              placeholder="Search globally for any destination..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ border: 'none', background: 'transparent', flex: '1', outline: 'none', color: 'var(--text-primary)' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem 1.5rem', borderRadius: 'var(--border-radius-full)' }} disabled={isSearching}>
              {isSearching ? <FaSpinner className="fa-spin" /> : 'Search'}
            </button>
          </form>
        )}

        {isSearching ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--primary-color)' }}>
            <FaSpinner className="fa-spin" style={{ fontSize: '3rem', marginBottom: '1rem' }} />
            <h3>Searching the globe...</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Gathering location data and beautiful imagery.</p>
          </div>
        ) : (
          <div className="places-grid">
            {filteredPlaces.length > 0 ? (
              filteredPlaces.map(place => (
                <PlaceCard 
                  key={place.id} 
                  place={place} 
                  isFavorite={favorites.includes(place.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))
            ) : (
              <div className="no-results">
                <p>No destinations found matching your criteria.</p>
                <button className="btn btn-secondary" onClick={() => {setSearchTerm(''); setActiveCategory('All'); executeSearch('');}} style={{ marginTop: '1rem' }}>
                  Clear Search
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
