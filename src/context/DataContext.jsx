import React, { createContext, useState, useContext, useEffect } from 'react';
import { MOCK_PLACES } from '../services/mockData';
import { useAuth } from './AuthContext';
import { searchPlaces, fetchPlaceDetails } from '../services/api';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
  const { currentUser } = useAuth();
  
  const [places, setPlaces] = useState(() => {
    const saved = localStorage.getItem('tourist_guide_places');
    return saved ? JSON.parse(saved) : MOCK_PLACES;
  });

  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const [reviews, setReviews] = useState(() => {
    const saved = localStorage.getItem('tourist_guide_reviews');
    return saved ? JSON.parse(saved) : {};
  });

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('tourist_guide_favorites');
    return saved ? JSON.parse(saved) : {};
  });

  const [planner, setPlanner] = useState(() => {
    const saved = localStorage.getItem('tourist_guide_planner');
    return saved ? JSON.parse(saved) : {}; 
  });

  useEffect(() => {
    localStorage.setItem('tourist_guide_places', JSON.stringify(places));
  }, [places]);

  useEffect(() => {
    localStorage.setItem('tourist_guide_reviews', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('tourist_guide_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('tourist_guide_planner', JSON.stringify(planner));
  }, [planner]);

  const executeSearch = async (query) => {
    if (!query) {
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    try {
      const results = await searchPlaces(query);
      if (!results || results.length === 0) {
        setSearchResults([]);
        return;
      }
      
      const validResults = results.filter(r => r.name || r.display_name).slice(0, 6);
      
      const enrichedPlaces = await Promise.all(validResults.map(async (r) => {
        const placeName = r.name || r.display_name.split(',')[0];
        const wikiInfo = await fetchPlaceDetails(placeName);
        
        const newPlace = {
          id: r.place_id.toString(),
          name: placeName,
          location: r.display_name,
          description: wikiInfo?.description || 'No detailed description available. Explore the map to learn more about this location.',
          image: wikiInfo?.image || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=1000&auto=format&fit=crop',
          rating: (Math.random() * (5 - 4) + 4).toFixed(1),
          reviewsCount: Math.floor(Math.random() * 5000) + 100,
          coordinates: [parseFloat(r.lat), parseFloat(r.lon)],
          category: r.type || 'Destination',
          trending: false
        };
        return newPlace;
      }));
      
      setPlaces(prev => {
        const newPlacesState = [...prev];
        enrichedPlaces.forEach(ep => {
          const exists = newPlacesState.findIndex(p => p.id === ep.id);
          if (exists === -1) {
            newPlacesState.push(ep);
          } else {
            // Update existing if needed, but we'll just keep existing for now to preserve states
          }
        });
        return newPlacesState;
      });

      setSearchResults(enrichedPlaces);
    } catch (error) {
      console.error("Search execution failed", error);
    } finally {
      setIsSearching(false);
    }
  };

  const toggleFavorite = (placeId) => {
    if (!currentUser) return false;
    setFavorites(prev => {
      const userFavs = prev[currentUser.uid] || [];
      const isFav = userFavs.includes(placeId);
      const newFavs = isFav ? userFavs.filter(id => id !== placeId) : [...userFavs, placeId];
      return { ...prev, [currentUser.uid]: newFavs };
    });
    return true;
  };

  const getFavoritesForUser = () => {
    if (!currentUser) return [];
    return favorites[currentUser.uid] || [];
  };

  const togglePlanner = (placeId) => {
    if (!currentUser) return false;
    setPlanner(prev => {
      const userPlan = prev[currentUser.uid] || [];
      const inPlan = userPlan.includes(placeId);
      const newPlan = inPlan ? userPlan.filter(id => id !== placeId) : [...userPlan, placeId];
      return { ...prev, [currentUser.uid]: newPlan };
    });
    return true;
  };

  const getPlannerForUser = () => {
    if (!currentUser) return [];
    return planner[currentUser.uid] || [];
  };

  const addReview = (placeId, reviewText, rating) => {
    if (!currentUser) return false;
    const newReview = {
      id: Date.now().toString(),
      userId: currentUser.uid,
      userName: currentUser.name,
      text: reviewText,
      rating: rating,
      timestamp: new Date().toISOString()
    };
    setReviews(prev => {
      const placeReviews = prev[placeId] || [];
      return { ...prev, [placeId]: [newReview, ...placeReviews] };
    });
    setPlaces(prev => prev.map(p => {
      if (p.id === placeId) {
        const placeReviews = reviews[placeId] || [];
        const totalReviews = placeReviews.length + 1;
        const totalRating = placeReviews.reduce((sum, r) => sum + r.rating, 0) + rating;
        return { 
          ...p, 
          rating: (totalRating / totalReviews).toFixed(1),
          reviewsCount: p.reviewsCount + 1
        };
      }
      return p;
    }));
    return true;
  };

  const getReviewsForPlace = (placeId) => {
    return reviews[placeId] || [];
  };

  const value = {
    places,
    searchResults,
    isSearching,
    executeSearch,
    toggleFavorite,
    getFavoritesForUser,
    togglePlanner,
    getPlannerForUser,
    addReview,
    getReviewsForPlace
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
