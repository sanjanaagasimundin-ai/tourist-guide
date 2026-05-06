// src/services/api.js

/**
 * OpenStreetMap Nominatim API for geocoding and search
 */
export const searchPlaces = async (query) => {
  if (!query) return [];
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=10&addressdetails=1`);
    if (!response.ok) throw new Error('Search failed');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error searching places:", error);
    return [];
  }
};

/**
 * Wikipedia API to get descriptions and thumbnail images
 */
export const fetchPlaceDetails = async (placeName) => {
  try {
    // We only take the most prominent part of the name for a better Wiki match
    const cleanName = placeName.split(',')[0].trim();
    
    const response = await fetch(`https://en.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages&exintro&explaintext&pithumbsize=800&redirects=1&format=json&origin=*&titles=${encodeURIComponent(cleanName)}`);
    if (!response.ok) throw new Error('Failed to fetch details');
    
    const data = await response.json();
    const pages = data.query.pages;
    const pageId = Object.keys(pages)[0];
    
    if (pageId === '-1') return null; // No match
    
    return {
      description: pages[pageId].extract,
      image: pages[pageId].thumbnail?.source || null
    };
  } catch (error) {
    console.error("Error fetching place details:", error);
    return null;
  }
};

/**
 * Overpass API to get nearby tourist attractions
 */
export const fetchNearbyAttractions = async (lat, lon) => {
  try {
    // Search for tourism elements within 5000m of the coordinates
    const query = `
      [out:json][timeout:25];
      (
        node["tourism"~"museum|viewpoint|gallery|attraction"](around:5000,${lat},${lon});
        way["tourism"~"museum|viewpoint|gallery|attraction"](around:5000,${lat},${lon});
      );
      out center 10;
    `;
    
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query
    });
    
    if (!response.ok) throw new Error('Failed to fetch attractions');
    
    const data = await response.json();
    
    // Filter and format the results
    const attractions = data.elements
      .filter(el => el.tags && el.tags.name)
      .map(el => ({
        id: el.id.toString(),
        name: el.tags.name,
        type: el.tags.tourism,
        lat: el.lat || el.center?.lat,
        lon: el.lon || el.center?.lon,
      }));
      
    // Remove duplicates by name
    const unique = [];
    const names = new Set();
    for (const item of attractions) {
      if (!names.has(item.name)) {
        unique.push(item);
        names.add(item.name);
      }
    }
    
    return unique.slice(0, 6); // Return top 6
  } catch (error) {
    console.error("Error fetching attractions:", error);
    return [];
  }
};
