// Location image mapping for Bengaluru-specific event thumbnails
// Maps location names to image sources (using web URLs for now - replace with local assets when available)

const locationImageMap = {
  // Primary locations from current events
  'Cubbon Park': { uri: 'https://images.unsplash.com/photo-1426604966848-d7adac402bff?w=800&h=500&fit=crop&auto=format' },
  'Ulsoor Lake': { uri: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=500&fit=crop&auto=format' },
  'Turahalli Forest': { uri: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=500&fit=crop&auto=format' },
  'Sankey Tank': { uri: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=500&fit=crop&auto=format' },
  'Bannerghatta National Park': { uri: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=500&fit=crop&auto=format' },
  'Electronic City': { uri: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=500&fit=crop&auto=format' },

  // Additional Bengaluru locations for future events
  'Lalbagh Botanical Garden': { uri: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=500&fit=crop&auto=format' },
  'Bellandur Lake': { uri: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=500&fit=crop&auto=format' },
};

// Default fallback image for locations without specific images
const defaultLocationImage = { uri: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=400&fit=crop&auto=format' };

// Function to get location-specific image based on event location name
export const getLocationImage = (locationName) => {
  if (!locationName) return defaultLocationImage;

  // Extract key location name from full location string (e.g., "Ulsoor Lake, Bangalore" -> "Ulsoor Lake")
  const key = Object.keys(locationImageMap).find(key =>
    locationName.toLowerCase().includes(key.toLowerCase())
  );

  return key ? locationImageMap[key] : defaultLocationImage;
};

// Export the map for direct access if needed
export { locationImageMap, defaultLocationImage };