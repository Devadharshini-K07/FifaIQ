export type LocationType = 'Gate' | 'Food' | 'Shop' | 'Restroom' | 'Facility' | 'Medical' | 'Safety' | 'Transportation';

export interface Destination {
  id: number;
  name: string;
  type: LocationType;
  x: number; // 0-100 percentage for map positioning
  y: number; // 0-100 percentage for map positioning
  keywords: string[];
}

export const STADIUM_DESTINATIONS: Destination[] = [
  // Gates
  { id: 1, name: 'Gate A', type: 'Gate', x: 50, y: 10, keywords: ['gate a', 'entrance a', 'north gate'] },
  { id: 2, name: 'Gate B', type: 'Gate', x: 90, y: 50, keywords: ['gate b', 'entrance b', 'east gate'] },
  { id: 3, name: 'Gate C', type: 'Gate', x: 50, y: 90, keywords: ['gate c', 'entrance c', 'south gate'] },
  { id: 4, name: 'Gate D', type: 'Gate', x: 10, y: 50, keywords: ['gate d', 'entrance d', 'west gate'] },
  { id: 5, name: 'VIP Gate', type: 'Gate', x: 20, y: 20, keywords: ['vip', 'exclusive', 'premium'] },
  { id: 6, name: 'North Gate', type: 'Gate', x: 40, y: 10, keywords: ['north'] },
  { id: 7, name: 'South Gate', type: 'Gate', x: 60, y: 90, keywords: ['south'] },
  { id: 8, name: 'East Gate', type: 'Gate', x: 90, y: 40, keywords: ['east'] },
  { id: 9, name: 'West Gate', type: 'Gate', x: 10, y: 60, keywords: ['west'] },
  
  // Food & Shopping
  { id: 10, name: 'Food Court A', type: 'Food', x: 40, y: 20, keywords: ['food', 'eat', 'restaurant', 'meal', 'lunch', 'dinner', 'court'] },
  { id: 11, name: 'Food Court B', type: 'Food', x: 60, y: 80, keywords: ['food', 'eat', 'restaurant', 'meal', 'lunch', 'dinner', 'court'] },
  { id: 12, name: 'Café', type: 'Food', x: 70, y: 30, keywords: ['coffee', 'tea', 'cafe', 'pastry'] },
  { id: 13, name: 'Beverage Counter', type: 'Food', x: 30, y: 70, keywords: ['drinks', 'water', 'beverage', 'beer', 'soda', 'coke'] },
  { id: 14, name: 'Merchandise Shop', type: 'Shop', x: 80, y: 25, keywords: ['merch', 'shop', 'gift', 'souvenir', 'jersey', 'buy'] },
  { id: 15, name: 'FIFA Store', type: 'Shop', x: 20, y: 75, keywords: ['store', 'official', 'souvenir', 'fifa', 'shop', 'merchandise', 'gift'] },
  { id: 16, name: 'Snack Bar 1', type: 'Food', x: 85, y: 65, keywords: ['snack', 'chips', 'quick bite'] },
  { id: 17, name: 'Snack Bar 2', type: 'Food', x: 15, y: 35, keywords: ['snack', 'chips', 'quick bite'] },
  { id: 18, name: 'Vegan Counter', type: 'Food', x: 55, y: 25, keywords: ['vegan', 'vegetarian', 'plant based', 'healthy'] },
  { id: 19, name: 'Hot Dog Stand', type: 'Food', x: 45, y: 75, keywords: ['hot dog', 'fast food', 'sausage'] },

  // Facilities
  { id: 20, name: 'Restroom A', type: 'Restroom', x: 30, y: 20, keywords: ['toilet', 'washroom', 'bathroom', 'restroom', 'wc', 'loo'] },
  { id: 21, name: 'Restroom B', type: 'Restroom', x: 70, y: 80, keywords: ['toilet', 'washroom', 'bathroom', 'restroom', 'wc', 'loo'] },
  { id: 22, name: 'Restroom C', type: 'Restroom', x: 20, y: 50, keywords: ['toilet', 'washroom', 'bathroom', 'restroom', 'wc', 'loo'] },
  { id: 23, name: 'Family Restroom', type: 'Restroom', x: 80, y: 50, keywords: ['family', 'baby', 'changing', 'toilet', 'bathroom'] },
  { id: 24, name: 'Accessible Restroom', type: 'Restroom', x: 50, y: 30, keywords: ['wheelchair', 'accessible', 'disabled', 'handicap', 'toilet'] },
  { id: 25, name: 'Prayer Room', type: 'Facility', x: 60, y: 30, keywords: ['prayer', 'worship', 'mosque', 'chapel', 'quiet'] },
  { id: 26, name: 'ATM', type: 'Facility', x: 45, y: 35, keywords: ['atm', 'cash', 'money', 'bank', 'withdraw'] },
  { id: 27, name: 'Information Desk', type: 'Facility', x: 50, y: 45, keywords: ['info', 'help', 'desk', 'questions', 'guide', 'assistance'] },
  { id: 28, name: 'Lost & Found', type: 'Facility', x: 55, y: 65, keywords: ['lost', 'found', 'missing', 'belongings'] },
  { id: 29, name: 'Charging Station', type: 'Facility', x: 35, y: 60, keywords: ['charge', 'phone', 'battery', 'power', 'plug'] },
  { id: 30, name: 'Water Refill Station', type: 'Facility', x: 65, y: 40, keywords: ['water', 'drink', 'bottle', 'refill', 'fountain'] },

  // Medical & Safety
  { id: 31, name: 'Medical Center', type: 'Medical', x: 15, y: 15, keywords: ['medical', 'hospital', 'doctor', 'clinic', 'emergency', 'health'] },
  { id: 32, name: 'First Aid Center', type: 'Medical', x: 85, y: 85, keywords: ['first aid', 'help', 'medic', 'nurse', 'bandaid', 'injury'] },
  { id: 33, name: 'Security Office', type: 'Safety', x: 40, y: 60, keywords: ['security', 'guard', 'safe', 'police'] },
  { id: 34, name: 'Police Help Desk', type: 'Safety', x: 25, y: 25, keywords: ['police', 'cop', 'help', 'report'] },
  { id: 35, name: 'Emergency Exit A', type: 'Safety', x: 30, y: 10, keywords: ['exit', 'emergency', 'out', 'leave'] },
  { id: 36, name: 'Emergency Exit B', type: 'Safety', x: 70, y: 10, keywords: ['exit', 'emergency', 'out', 'leave'] },
  { id: 37, name: 'Emergency Exit C', type: 'Safety', x: 30, y: 90, keywords: ['exit', 'emergency', 'out', 'leave'] },
  { id: 38, name: 'Emergency Exit D', type: 'Safety', x: 70, y: 90, keywords: ['exit', 'emergency', 'out', 'leave'] },

  // Transportation
  { id: 39, name: 'Metro Entrance', type: 'Transportation', x: 10, y: 30, keywords: ['metro', 'train', 'subway', 'tube', 'station', 'underground'] },
  { id: 40, name: 'Bus Stop', type: 'Transportation', x: 90, y: 70, keywords: ['bus', 'coach', 'station', 'stop'] },
  { id: 41, name: 'Taxi Pickup Zone', type: 'Transportation', x: 90, y: 30, keywords: ['taxi', 'cab', 'uber', 'lyft', 'pickup', 'ride'] },
  { id: 42, name: 'Parking P1', type: 'Transportation', x: 10, y: 10, keywords: ['park', 'car', 'parking', 'garage', 'vehicle', 'p1'] },
  { id: 43, name: 'Parking P2', type: 'Transportation', x: 90, y: 90, keywords: ['park', 'car', 'parking', 'garage', 'vehicle', 'p2'] },
  { id: 44, name: 'Parking P3', type: 'Transportation', x: 10, y: 90, keywords: ['park', 'car', 'parking', 'garage', 'vehicle', 'p3'] },
  { id: 45, name: 'Bicycle Parking', type: 'Transportation', x: 80, y: 10, keywords: ['bike', 'bicycle', 'cycle', 'park'] },
];

// Helper to calculate score for fuzzy/synonym matching
export function searchDestinations(query: string): Destination[] {
  if (!query.trim()) return STADIUM_DESTINATIONS;
  
  const lowerQuery = query.toLowerCase().trim();
  
  return STADIUM_DESTINATIONS.map(dest => {
    let score = 0;
    const lowerName = dest.name.toLowerCase();
    
    if (lowerName === lowerQuery) score += 100;
    if (lowerName.includes(lowerQuery)) score += 50;
    if (dest.type.toLowerCase().includes(lowerQuery)) score += 30;
    
    // Check keywords (synonyms)
    dest.keywords.forEach(kw => {
      if (kw === lowerQuery) score += 80;
      else if (kw.includes(lowerQuery)) score += 20;
      else if (lowerQuery.includes(kw)) score += 20;
    });

    // Simple fuzzy matching (character match ratio)
    const chars = lowerQuery.split('');
    let matchCount = 0;
    chars.forEach(c => {
      if (lowerName.includes(c)) matchCount++;
    });
    if (matchCount > lowerQuery.length * 0.7) score += 5; // Slight bump for partial fuzzy

    return { dest, score };
  })
  .filter(item => item.score > 0)
  .sort((a, b) => b.score - a.score)
  .map(item => item.dest);
}

export interface RouteResult {
  destination: Destination;
  distanceMeters: number;
  timeMinutes: number;
  directions: string[];
}

export function calculateRoute(destinationId: number): RouteResult | null {
  const dest = STADIUM_DESTINATIONS.find(d => d.id === destinationId);
  if (!dest) return null;

  // Assuming user is at the center (50, 50)
  const startX = 50;
  const startY = 50;
  
  const dx = dest.x - startX;
  const dy = dest.y - startY;
  
  // Calculate euclidean distance in percentage points, then scale
  // 1% roughly equals 6 meters for a 600x600m stadium area
  const rawDist = Math.sqrt(dx * dx + dy * dy);
  const distanceMeters = Math.round(rawDist * 6);
  
  // Avg walking speed ~ 80 meters per minute
  const timeMinutes = Math.max(1, Math.round(distanceMeters / 80));
  
  // Generate turn-by-turn directions based on quadrants
  const directions: string[] = [];
  directions.push(`Start from your current location at the Central Concourse.`);
  
  if (distanceMeters < 30) {
    directions.push(`Walk straight for ${distanceMeters} meters.`);
  } else {
    // Determine primary heading
    let heading = '';
    if (Math.abs(dy) > Math.abs(dx)) {
      heading = dy < 0 ? 'North' : 'South';
    } else {
      heading = dx < 0 ? 'West' : 'East';
    }
    
    directions.push(`Head ${heading} towards the outer ring for approximately ${Math.round(distanceMeters / 2)} meters.`);
    
    // Add an intermediate turn
    const turnDist = distanceMeters - Math.round(distanceMeters / 2);
    
    // Some dynamic fake landmarks based on quadrants
    let landmark = 'the Information Desk';
    if (dest.x < 50 && dest.y < 50) landmark = 'Medical Center';
    else if (dest.x > 50 && dest.y < 50) landmark = 'Merchandise Shop';
    else if (dest.x < 50 && dest.y > 50) landmark = 'Gate C';
    else if (dest.x > 50 && dest.y > 50) landmark = 'Food Court B';

    // Figure out a left/right turn logic just to make it sound realistic
    const turnDir = (dx * dy) > 0 ? 'right' : 'left';
    
    directions.push(`Turn ${turnDir} at ${landmark}.`);
    directions.push(`Continue straight for ${turnDist} meters.`);
  }
  
  directions.push(`You will arrive at ${dest.name}.`);

  return {
    destination: dest,
    distanceMeters,
    timeMinutes,
    directions
  };
}
