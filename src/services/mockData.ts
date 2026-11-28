import { 
  Restaurant, 
  MenuItem, 
  Order, 
  Payment, 
  ServiceInstance, 
  User, 
  PromoCode, 
  CircuitBreakerMetrics, 
  ChaosConfig, 
  KafkaDomainEvent,
  RiderProfile,
  DeliveryOffer,
  ServiceHealthMetrics,
  BusinessAnalytics,
  AIRecommendation,
  AIMealBundle,
  WebSocketNotification
} from '../types';

export const INITIAL_USERS: User[] = [
  {
    user_id: 'usr-c-001',
    name: 'Alex Johnson',
    email: 'alex.consumer@quickbite.com',
    role: 'CUSTOMER',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3ItYy0wMDEiLCJlbWFpbCI6ImFsZXguY29uc3VtZXJAcXVpY2tiaXRlLmNvbSIsIm5hbWUiOiJBbGV4IEpvaG5zb24iLCJyb2xlIjoiQ1VTVE9NRVIiLCJpYXQiOjE3NDEyMTYwMDAsImV4cCI6MTc0MTMwMjQwMCwiaXNzIjoicXVpY2tiaXRlLWF1dGgtc2VydmljZSJ9.mockSignatureAlexCustomer',
  },
  {
    user_id: 'usr-r-001',
    name: 'Chef Marco Rossi',
    email: 'marco.chef@bellanapoli.com',
    role: 'RESTAURANT_OPERATOR',
    restaurant_id: 'rest-002',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3Itci0wMDEiLCJlbWFpbCI6Im1hcmNvLmNoZWZAYmVsbGFuYXBvbGkuY29tIiwibmFtZSI6IkNoZWYgTWFyY28gUm9zc2kiLCJyb2xlIjoiUkVTVEFVUkFOVF9PUEVSQVRPUiIsInJlc3RhdXJhbnRfaWQiOiJyZXN0LTAwMiIsImlhdCI6MTc0MTIxNjAwMCwiZXhwIjoxNzQxMzAyNDAwLCJpc3MiOiJxdWlja2JpdGUtYXV0aC1zZXJ2aWNlIn0.mockSignatureMarcoOperator',
  },
  {
    user_id: 'usr-r-002',
    name: 'David Miller (FlameGrill)',
    email: 'david@flamegrill.com',
    role: 'RESTAURANT_OPERATOR',
    restaurant_id: 'rest-001',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3Itci0wMDIiLCJlbWFpbCI6ImRhdmlkQGZsYW1lZ3JpbGwuY29tIiwibmFtZSI6IkRhdmlkIE1pbGxlciIsInJvbGUiOiJSRVNUQVVSTlRfT1BFUkFUT1IiLCJyZXN0YXVyYW50X2lkIjoicmVzdC0wMDEiLCJpYXQiOjE3NDEyMTYwMDAsImV4cCI6MTc0MTMwMjQwMCwiaXNzIjoicXVpY2tiaXRlLWF1dGgtc2VydmljZSJ9.mockSignatureDavidFlame',
  },
  {
    user_id: 'usr-a-001',
    name: 'Sarah Connor',
    email: 'sarah.admin@quickbite.com',
    role: 'ADMIN',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3ItYS0wMDEiLCJlbWFpbCI6InNhcmFoLmFkbWluQHF1aWNrYml0ZS5jb20iLCJuYW1lIjoiU2FyYWggQ29ubm9yIiwicm9sZSI6IkFETUlOIiwiaWF0IjoxNzQxMjE2MDAwLCJleHAiOjE3NDEzMDI0MDAsImlzcyI6InF1aWNrYml0ZS1hdXRoLXNlcnZpY2UifQ.mockSignatureSarahAdmin',
  },
  {
    user_id: 'usr-d-001',
    name: 'Mateo Rossi',
    email: 'mateo.rider@quickbite.com',
    role: 'DELIVERY_PARTNER',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3ItZC0wMDEiLCJlbWFpbCI6Im1hdGVvLnJpZGVyQHF1aWNrYml0ZS5jb20iLCJuYW1lIjoiTWF0ZW8gUm9zc2kiLCJyb2xlIjoiREVMSVZFUllfUEFSVE5FUiIsImlhdCI6MTc0MTIxNjAwMCwiZXhwIjoxNzQxMzAyNDAwLCJpc3MiOiJxdWlja2JpdGUtYXV0aC1zZXJ2aWNlIn0.mockSignatureMateoRider',
  }
];

export const INITIAL_RESTAURANTS: Restaurant[] = [
  {
    restaurant_id: 'rest-001',
    name: 'FlameGrill Gourmet Burgers',
    location: 'Downtown Plaza, Sector 4',
    cuisine: 'American • Burgers • Fries',
    rating: 4.8,
    reviews_count: 1420,
    delivery_time: '20-30 min',
    delivery_fee: 2.99,
    image_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200&q=80',
    is_open: true,
    price_tier: '$$',
    surge_multiplier: 1.0,
  },
  {
    restaurant_id: 'rest-002',
    name: 'Bella Napoli Trattoria',
    location: 'Little Italy, 5th Avenue',
    cuisine: 'Italian • Artisan Pizza • Pasta',
    rating: 4.9,
    reviews_count: 2180,
    delivery_time: '25-35 min',
    delivery_fee: 3.49,
    image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&q=80',
    is_open: true,
    price_tier: '$$',
    surge_multiplier: 1.0,
  },
  {
    restaurant_id: 'rest-003',
    name: 'Tokyo Express Ramen & Sushi',
    location: 'Eastside Tech Park, Tower B',
    cuisine: 'Japanese • Tonkotsu • Nigiri',
    rating: 4.7,
    reviews_count: 980,
    delivery_time: '20-25 min',
    delivery_fee: 2.49,
    image_url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=1200&q=80',
    is_open: true,
    price_tier: '$$$',
    surge_multiplier: 1.0,
  },
  {
    restaurant_id: 'rest-004',
    name: 'Spice Symphony Kitchen',
    location: 'Royal Heritage Walk, North Wing',
    cuisine: 'North Indian • Biryani • Curries',
    rating: 4.8,
    reviews_count: 1750,
    delivery_time: '30-40 min',
    delivery_fee: 3.99,
    image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=1200&q=80',
    is_open: true,
    price_tier: '$$',
    surge_multiplier: 1.0,
  },
  {
    restaurant_id: 'rest-005',
    name: 'GreenBite Superfood Bowls',
    location: 'Uptown Health Hub',
    cuisine: 'Organic • Vegan • Smoothies',
    rating: 4.6,
    reviews_count: 640,
    delivery_time: '15-25 min',
    delivery_fee: 1.99,
    image_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1200&q=80',
    is_open: true,
    price_tier: '$$',
    surge_multiplier: 1.0,
  },
  {
    restaurant_id: 'rest-006',
    name: 'Taco Fiesta Cantina',
    location: 'Sunset Boulevard, Marina Row',
    cuisine: 'Mexican • Birria Tacos • Nachos',
    rating: 4.7,
    reviews_count: 1120,
    delivery_time: '20-30 min',
    delivery_fee: 2.99,
    image_url: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80',
    banner_url: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=1200&q=80',
    is_open: true,
    price_tier: '$',
    surge_multiplier: 1.0,
  }
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // FlameGrill Gourmet Burgers (rest-001)
  {
    item_id: 'menu-101',
    restaurant_id: 'rest-001',
    name: 'The Truffle Angus Smashburger',
    description: 'Double 100% Black Angus smashed patties, melted aged gruyere, black truffle aioli, caramelized shallots on brioche.',
    price: 15.99,
    category: 'Burgers',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 12,
    dietary: ['HALAL'],
    calories: 780,
    badge: 'Chef Special',
    customizationGroups: [
      {
        id: 'patty-size',
        title: 'Portion & Patties',
        type: 'SINGLE',
        required: true,
        options: [
          { id: 'patty-single', name: 'Single 1/4 lb Patty', price: 0 },
          { id: 'patty-double', name: 'Double 1/2 lb Smash Patties', price: 3.50 },
          { id: 'patty-triple', name: 'Triple Carnivore Stack', price: 6.00 }
        ]
      },
      {
        id: 'cheese-type',
        title: 'Artisanal Cheese',
        type: 'SINGLE',
        options: [
          { id: 'cheese-gruyere', name: 'Melted Cave-Aged Gruyère', price: 0 },
          { id: 'cheese-cheddar', name: 'Sharp Wisconsin White Cheddar', price: 0 },
          { id: 'cheese-gorgonzola', name: 'Gorgonzola Dolce Fonduta', price: 1.25 }
        ]
      },
      {
        id: 'burger-toppings',
        title: 'Gourmet Add-Ons',
        type: 'MULTI',
        options: [
          { id: 'add-bacon', name: 'Crispy Applewood Bacon Strips', price: 2.50 },
          { id: 'add-egg', name: 'Sunny-Side Pasture Egg', price: 1.50 },
          { id: 'add-truffle', name: 'Extra Black Truffle Aioli', price: 1.00 },
          { id: 'add-avocado', name: 'Fresh Hass Avocado Fan', price: 1.75 }
        ]
      }
    ]
  },
  {
    item_id: 'menu-102',
    restaurant_id: 'rest-001',
    name: 'Smoky Chipotle Bacon Burger',
    description: 'Crispy Applewood smoked bacon, chipotle BBQ glaze, cheddar, crispy onion tanglers, pickles on sesame bun.',
    price: 14.49,
    category: 'Burgers',
    imageUrl: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 10,
    dietary: ['SPICY'],
    calories: 820
  },
  {
    item_id: 'menu-103',
    restaurant_id: 'rest-001',
    name: 'Parmesan Truffle Russet Fries',
    description: 'Skin-on hand-cut Idaho russet fries tossed in white truffle oil, grated Parmigiano-Reggiano, fresh herbs.',
    price: 6.99,
    category: 'Sides',
    imageUrl: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 6,
    dietary: ['VEG', 'GLUTEN_FREE'],
    calories: 420
  },
  {
    item_id: 'menu-104',
    restaurant_id: 'rest-001',
    name: 'Firecracker Cheddar Jalapeño Poppers',
    description: 'Stuffed smoked cheddar jalapeños wrapped in crispy panko with avocado cilantro dip.',
    price: 8.49,
    category: 'Sides',
    imageUrl: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 8,
    dietary: ['VEG', 'SPICY'],
    calories: 390
  },
  {
    item_id: 'menu-105',
    restaurant_id: 'rest-001',
    name: 'Salted Caramel Bourbon Milkshake',
    description: 'Hand-spun Madagascar vanilla gelato with rich house caramel drizzle and sea salt flakes.',
    price: 7.25,
    category: 'Beverages',
    imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 5,
    dietary: ['VEG'],
    calories: 540
  },

  // Bella Napoli Trattoria (rest-002)
  {
    item_id: 'menu-201',
    restaurant_id: 'rest-002',
    name: 'Margherita Burrata Rustica',
    description: 'San Marzano D.O.P. tomato sauce, fresh creamy burrata, sweet basil leaves, cold-pressed olive oil drizzle.',
    price: 17.50,
    category: 'Pizzas',
    imageUrl: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 15,
    dietary: ['VEG'],
    calories: 680,
    badge: 'Best Seller'
  },
  {
    item_id: 'menu-202',
    restaurant_id: 'rest-002',
    name: 'Diavola Spicy Pepperoni Hot Honey',
    description: 'Double artisanal soppressata, chili flakes, shredded fior di latte, finished with hot Calabrian chili honey.',
    price: 18.99,
    category: 'Pizzas',
    imageUrl: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 14,
    dietary: ['SPICY'],
    calories: 790
  },
  {
    item_id: 'menu-203',
    restaurant_id: 'rest-002',
    name: 'Handmade Pappardelle Wild Mushroom',
    description: 'Handcrafted egg pappardelle with slow-roasted wild forest mushrooms, garlic thyme butter, Pecorino Romano.',
    price: 19.50,
    category: 'Pastas',
    imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 16,
    dietary: ['VEG'],
    calories: 620
  },
  {
    item_id: 'menu-204',
    restaurant_id: 'rest-002',
    name: 'Wood-Fired Garlic Focaccia & Truffle Dip',
    description: 'Crisp rosemary sea salt focaccia baked in the 900° wood stone oven with whipped truffle mascarpone.',
    price: 7.99,
    category: 'Antipasti',
    imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 8,
    dietary: ['VEG'],
    calories: 390
  },
  {
    item_id: 'menu-205',
    restaurant_id: 'rest-002',
    name: 'Classic Venetian Tiramisù',
    description: 'Espresso-soaked Savoiardi ladyfingers layered with whipped mascarpone cream and Valrhona cocoa dust.',
    price: 8.50,
    category: 'Desserts',
    imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 4,
    dietary: ['VEG'],
    calories: 380
  },

  // Tokyo Express Ramen (rest-003)
  {
    item_id: 'menu-301',
    restaurant_id: 'rest-003',
    name: 'Signature Tonkotsu Black Garlic Ramen',
    description: '20-hour simmered rich pork marrow broth, roasted black garlic oil, chashu pork belly, ajitsuke tamago, scallions.',
    price: 16.75,
    category: 'Ramen',
    imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 11,
    calories: 740,
    badge: 'Top Rated'
  },
  {
    item_id: 'menu-302',
    restaurant_id: 'rest-003',
    name: 'Spicy Hokkaido Miso Ramen',
    description: 'Hokkaido red miso broth with sesame chili paste, tender braised pork belly, bamboo shoots, and nori.',
    price: 15.99,
    category: 'Ramen',
    imageUrl: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 10,
    dietary: ['SPICY'],
    calories: 710
  },
  {
    item_id: 'menu-303',
    restaurant_id: 'rest-003',
    name: 'Salmon & Avocado Dragon Roll (8pcs)',
    description: 'Fresh Atlantic salmon, creamy avocado, cucumber, unagi sauce glaze and toasted sesame seeds.',
    price: 14.50,
    category: 'Sushi',
    imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 8,
    dietary: ['HALAL', 'GLUTEN_FREE'],
    calories: 480
  },
  {
    item_id: 'menu-304',
    restaurant_id: 'rest-003',
    name: 'Crispy Chicken Karaage with Yuzu Mayo',
    description: 'Japanese double-fried ginger soy marinated chicken bites served with refreshing citrus yuzu aioli.',
    price: 9.50,
    category: 'Appetizers',
    imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 7,
    dietary: ['HALAL'],
    calories: 520
  },

  // Spice Symphony Kitchen (rest-004)
  {
    item_id: 'menu-401',
    restaurant_id: 'rest-004',
    name: 'Royal Awadhi Dum Biryani',
    description: 'Fragrant aged basmati rice layered with tender spiced chicken, saffron, browned onions and aromatic whole spices.',
    price: 16.99,
    category: 'Mains',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 18,
    dietary: ['HALAL', 'SPICY'],
    calories: 720,
    badge: 'Heritage Recipe'
  },
  {
    item_id: 'menu-402',
    restaurant_id: 'rest-004',
    name: 'Old Delhi Butter Chicken & Garlic Naan',
    description: 'Tandoor-charred chicken simmered in a silky tomato, cashew and fenugreek butter gravy with fluffy garlic butter naan.',
    price: 17.50,
    category: 'Mains',
    imageUrl: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 15,
    dietary: ['HALAL'],
    calories: 850
  },
  {
    item_id: 'menu-403',
    restaurant_id: 'rest-004',
    name: 'Paneer Tikka Angara Shashlik',
    description: 'Fire-grilled cottage cheese cubes marinated in Kashmiri chili, hung yogurt, mustard oil with mint chutney.',
    price: 14.99,
    category: 'Appetizers',
    imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 12,
    dietary: ['VEG', 'GLUTEN_FREE', 'SPICY'],
    calories: 480
  },
  {
    item_id: 'menu-404',
    restaurant_id: 'rest-004',
    name: 'Alphonso Mango Kesar Lassi',
    description: 'Chilled thick probiotic yogurt shake blended with sweet Ratnagiri Alphonso mango pulp and cardamom.',
    price: 5.49,
    category: 'Beverages',
    imageUrl: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 4,
    dietary: ['VEG', 'GLUTEN_FREE'],
    calories: 270
  },

  // GreenBite Superfood Bowls (rest-005)
  {
    item_id: 'menu-501',
    restaurant_id: 'rest-005',
    name: 'Mediterranean Zaatar Quinoa Bowl',
    description: 'Fluffy rainbow quinoa, roasted chickpeas, kalamata olives, heirloom cherry tomatoes, English cucumber, tahini lemon dressing.',
    price: 13.99,
    category: 'Bowls',
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 8,
    dietary: ['VEGAN', 'GLUTEN_FREE'],
    calories: 430,
    badge: '100% Organic'
  },
  {
    item_id: 'menu-502',
    restaurant_id: 'rest-005',
    name: 'Wild Salmon Avocado Poke Bowl',
    description: 'Sashimi grade Scottish salmon, edamame, shredded purple cabbage, scallions, furikake, roasted sesame ginger drizzle.',
    price: 16.50,
    category: 'Bowls',
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 9,
    dietary: ['GLUTEN_FREE', 'HALAL'],
    calories: 510
  },
  {
    item_id: 'menu-503',
    restaurant_id: 'rest-005',
    name: 'Amazonian Acai Super-Berry Bowl',
    description: 'Frozen organic acai puree blended with blueberries, topped with granola, fresh strawberries, chia seeds and raw almond butter.',
    price: 11.99,
    category: 'Desserts',
    imageUrl: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 6,
    dietary: ['VEGAN', 'GLUTEN_FREE'],
    calories: 330
  },

  // Taco Fiesta Cantina (rest-006)
  {
    item_id: 'menu-601',
    restaurant_id: 'rest-006',
    name: 'Crispy Quesabirria Tacos (3pcs)',
    description: 'Corn tortillas dipped in chili broth, melted Oaxaca cheese, slow-braised beef brisket, served with hot rich consomé dipping broth.',
    price: 14.99,
    category: 'Tacos',
    imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&q=80',
    isAvailable: true,
    isPopular: true,
    prepTimeMinutes: 9,
    dietary: ['HALAL', 'SPICY'],
    calories: 690,
    badge: 'Viral Special'
  },
  {
    item_id: 'menu-602',
    restaurant_id: 'rest-006',
    name: 'Street Style Elote Charred Corn Ribs',
    description: 'Smoked grilled sweet corn ribs brushed with chipotle crema, cotija cheese, Tajin chili lime dust, fresh cilantro.',
    price: 7.99,
    category: 'Sides',
    imageUrl: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 6,
    dietary: ['VEG', 'GLUTEN_FREE', 'SPICY'],
    calories: 310
  },
  {
    item_id: 'menu-603',
    restaurant_id: 'rest-006',
    name: 'Cinnamon Churros & Salted Dulce de Leche',
    description: 'Crispy golden churro pastries rolled in Mexican cinnamon sugar with warm dulce de leche dipping caramel.',
    price: 6.99,
    category: 'Desserts',
    imageUrl: 'https://images.unsplash.com/photo-1624300629298-e9de39c13be5?w=600&q=80',
    isAvailable: true,
    prepTimeMinutes: 5,
    dietary: ['VEG'],
    calories: 410
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    order_id: 'ORD-9821',
    user_id: 'usr-c-001',
    user_name: 'Alex Johnson',
    restaurant_id: 'rest-002',
    restaurant_name: 'Bella Napoli Trattoria',
    items: [
      { item_id: 'menu-201', name: 'Margherita Burrata Rustica', price: 17.50, quantity: 1 },
      { item_id: 'menu-205', name: 'Classic Venetian Tiramisù', price: 8.50, quantity: 1 }
    ],
    subtotal: 26.00,
    surge_multiplier: 1.0,
    surge_fee: 0.00,
    delivery_fee: 3.49,
    tax: 2.34,
    total_amount: 31.83,
    status: 'PLACED',
    delivery_address: '42 Pine Crest Avenue, Apt 4B, Metro City',
    created_at: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    estimated_delivery_time: '25-30 min',
    payment_id: 'PAY-88310',
    payment_status: 'SUCCESS',
    payment_method: 'CREDIT_CARD',
    invoice_no: 'INV-2026-9821',
    courier: {
      name: 'Carlos Mendez',
      phone: '+1 (555) 392-8119',
      vehicle: 'Electric Vespa (Scooter #41)',
      rating: 4.9,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
      license_plate: 'QB-VES-41',
      current_progress: 15
    }
  },
  {
    order_id: 'ORD-9818',
    user_id: 'usr-c-001',
    user_name: 'Alex Johnson',
    restaurant_id: 'rest-001',
    restaurant_name: 'FlameGrill Gourmet Burgers',
    items: [
      { item_id: 'menu-101', name: 'The Truffle Angus Smashburger', price: 15.99, quantity: 1 },
      { item_id: 'menu-103', name: 'Parmesan Truffle Russet Fries', price: 6.99, quantity: 1 }
    ],
    subtotal: 22.98,
    surge_multiplier: 1.15,
    surge_fee: 3.45,
    delivery_fee: 2.99,
    tax: 2.38,
    total_amount: 31.80,
    status: 'OUT_FOR_DELIVERY',
    delivery_address: '42 Pine Crest Avenue, Apt 4B, Metro City',
    created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    estimated_delivery_time: '5-10 min',
    payment_id: 'PAY-88301',
    payment_status: 'SUCCESS',
    payment_method: 'UPI',
    invoice_no: 'INV-2026-9818',
    courier: {
      name: 'Darius Vance',
      phone: '+1 (555) 829-4102',
      vehicle: 'Honda CB300 (Motorbike)',
      rating: 4.95,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
      license_plate: 'QB-MTR-88',
      current_progress: 75
    }
  },
  {
    order_id: 'ORD-9790',
    user_id: 'usr-c-001',
    user_name: 'Alex Johnson',
    restaurant_id: 'rest-003',
    restaurant_name: 'Tokyo Express Ramen & Sushi',
    items: [
      { item_id: 'menu-301', name: 'Signature Tonkotsu Black Garlic Ramen', price: 16.75, quantity: 2 }
    ],
    subtotal: 33.50,
    surge_multiplier: 1.0,
    surge_fee: 0.00,
    delivery_fee: 2.49,
    tax: 2.88,
    total_amount: 38.87,
    status: 'DELIVERED',
    delivery_address: '42 Pine Crest Avenue, Apt 4B, Metro City',
    created_at: new Date(Date.now() - 85 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
    estimated_delivery_time: 'Delivered',
    payment_id: 'PAY-88289',
    payment_status: 'SUCCESS',
    payment_method: 'QUICK_WALLET',
    invoice_no: 'INV-2026-9790',
    courier: {
      name: 'Kenji Takahashi',
      phone: '+1 (555) 712-9931',
      vehicle: 'Prius Prime (Hybrid #12)',
      rating: 4.88,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80',
      license_plate: 'QB-HYB-12',
      current_progress: 100
    }
  }
];

export const INITIAL_PAYMENTS: Payment[] = [
  {
    payment_id: 'PAY-88310',
    order_id: 'ORD-9821',
    amount: 31.83,
    payment_status: 'SUCCESS',
    payment_method: 'CREDIT_CARD',
    transaction_ref: 'TXN-EUREKA-PAY-88310-8472',
    timestamp: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    gateway_response: '200 OK - Authorized by Payment Service via Eureka Gateway'
  },
  {
    payment_id: 'PAY-88301',
    order_id: 'ORD-9818',
    amount: 31.80,
    payment_status: 'SUCCESS',
    payment_method: 'UPI',
    transaction_ref: 'TXN-UPI-9818-4412',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    gateway_response: '200 OK - UPI Instant Settlement Confirmed'
  },
  {
    payment_id: 'PAY-88289',
    order_id: 'ORD-9790',
    amount: 38.87,
    payment_status: 'SUCCESS',
    payment_method: 'QUICK_WALLET',
    transaction_ref: 'TXN-WALLET-9790-1109',
    timestamp: new Date(Date.now() - 85 * 60 * 1000).toISOString(),
    gateway_response: '200 OK - QuickBite Balance Deducted'
  }
];

export const INITIAL_MICROSERVICES: ServiceInstance[] = [
  {
    service_name: 'EUREKA-SERVER',
    instance_id: 'eureka-discovery-server:8761',
    port: 8761,
    status: 'UP',
    ip_address: '127.0.0.1',
    load_percentage: 12,
    requests_per_sec: 140,
    last_heartbeat: 'Just now (Renewal threshold 85%)'
  },
  {
    service_name: 'API-GATEWAY',
    instance_id: 'spring-cloud-gateway:8080',
    port: 8080,
    status: 'UP',
    ip_address: '127.0.0.1',
    load_percentage: 38,
    requests_per_sec: 420,
    last_heartbeat: 'Just now (JWT filter active)'
  },
  {
    service_name: 'AUTH-SERVICE',
    instance_id: 'quickbite-auth-service:8081',
    port: 8081,
    status: 'UP',
    ip_address: '127.0.0.1',
    load_percentage: 24,
    requests_per_sec: 85,
    last_heartbeat: 'Just now'
  },
  {
    service_name: 'RESTAURANT-SERVICE',
    instance_id: 'quickbite-restaurant-service:8082',
    port: 8082,
    status: 'UP',
    ip_address: '127.0.0.1',
    load_percentage: 42,
    requests_per_sec: 310,
    last_heartbeat: 'Just now (Catalog DB connected)'
  },
  {
    service_name: 'ORDER-SERVICE',
    instance_id: 'quickbite-order-service:8083',
    port: 8083,
    status: 'UP',
    ip_address: '127.0.0.1',
    load_percentage: 58,
    requests_per_sec: 290,
    last_heartbeat: 'Just now (Feign Client enabled)'
  },
  {
    service_name: 'PAYMENT-SERVICE',
    instance_id: 'quickbite-payment-service:8084',
    port: 8084,
    status: 'UP',
    ip_address: '127.0.0.1',
    load_percentage: 34,
    requests_per_sec: 195,
    last_heartbeat: 'Just now (Idempotency check UP)'
  }
];

export const INITIAL_PROMOS: PromoCode[] = [
  {
    code: 'QUICK50',
    discountType: 'PERCENTAGE',
    discountValue: 50,
    minOrder: 20,
    description: '50% off orders over $20 (Max $15 savings)',
    maxDiscount: 15.00
  },
  {
    code: 'FREEDELIVERY',
    discountType: 'FREE_DELIVERY',
    discountValue: 0,
    minOrder: 15,
    description: '100% Free Delivery on any order over $15'
  },
  {
    code: 'NOSURGE',
    discountType: 'NO_SURGE',
    discountValue: 0,
    minOrder: 10,
    description: 'Surge Fee Protection Waiver during peak hours'
  },
  {
    code: 'TASTY10',
    discountType: 'FIXED',
    discountValue: 10,
    minOrder: 25,
    description: '$10 flat savings on gourmet orders over $25'
  }
];

export const INITIAL_CIRCUIT_BREAKERS: CircuitBreakerMetrics[] = [
  {
    service: 'PAYMENT-SERVICE',
    state: 'CLOSED',
    failureRate: 2.1,
    failureRateThreshold: 50.0,
    slowCallRate: 1.4,
    slowCallRateThreshold: 30.0,
    bufferedCalls: 120,
    failedCalls: 3,
    permittedNumberOfCallsInHalfOpenState: 10,
    waitDurationInOpenStateSec: 15,
    lastStateChange: 'State stable - CLOSED (Normal routing via Gateway)',
    fallbackTriggeredCount: 0
  },
  {
    service: 'ORDER-SERVICE',
    state: 'CLOSED',
    failureRate: 0.8,
    failureRateThreshold: 50.0,
    slowCallRate: 0.5,
    slowCallRateThreshold: 30.0,
    bufferedCalls: 210,
    failedCalls: 2,
    permittedNumberOfCallsInHalfOpenState: 10,
    waitDurationInOpenStateSec: 10,
    lastStateChange: 'State stable - CLOSED (Healthy Feign clients)',
    fallbackTriggeredCount: 0
  },
  {
    service: 'RESTAURANT-SERVICE',
    state: 'CLOSED',
    failureRate: 1.2,
    failureRateThreshold: 50.0,
    slowCallRate: 2.0,
    slowCallRateThreshold: 30.0,
    bufferedCalls: 180,
    failedCalls: 2,
    permittedNumberOfCallsInHalfOpenState: 10,
    waitDurationInOpenStateSec: 12,
    lastStateChange: 'State stable - CLOSED',
    fallbackTriggeredCount: 0
  },
  {
    service: 'AUTH-SERVICE',
    state: 'CLOSED',
    failureRate: 0.2,
    failureRateThreshold: 40.0,
    slowCallRate: 0.1,
    slowCallRateThreshold: 20.0,
    bufferedCalls: 95,
    failedCalls: 0,
    permittedNumberOfCallsInHalfOpenState: 5,
    waitDurationInOpenStateSec: 20,
    lastStateChange: 'State stable - CLOSED (Token validation high-speed)',
    fallbackTriggeredCount: 0
  }
];

export const INITIAL_CHAOS_CONFIGS: ChaosConfig[] = [
  {
    service: 'PAYMENT-SERVICE',
    faultType: 'NONE',
    latencyMs: 0,
    enabled: false
  },
  {
    service: 'ORDER-SERVICE',
    faultType: 'NONE',
    latencyMs: 0,
    enabled: false
  },
  {
    service: 'RESTAURANT-SERVICE',
    faultType: 'NONE',
    latencyMs: 0,
    enabled: false
  },
  {
    service: 'AUTH-SERVICE',
    faultType: 'NONE',
    latencyMs: 0,
    enabled: false
  }
];

export const INITIAL_KAFKA_EVENTS: KafkaDomainEvent[] = [
  {
    eventId: 'evt-kfk-9921',
    topic: 'order.events',
    partition: 1,
    offset: 1042,
    key: 'ORD-9821',
    timestamp: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
    eventType: 'OrderCreatedEvent',
    payload: {
      orderId: 'ORD-9821',
      customerId: 'usr-c-001',
      restaurantId: 'rest-002',
      itemCount: 2,
      totalAmount: 31.83,
      currency: 'USD'
    },
    producerService: 'quickbite-order-service'
  },
  {
    eventId: 'evt-kfk-9922',
    topic: 'payment.events',
    partition: 0,
    offset: 894,
    key: 'ORD-9821',
    timestamp: new Date(Date.now() - 3.8 * 60 * 1000).toISOString(),
    eventType: 'PaymentAuthorizedEvent',
    payload: {
      paymentId: 'PAY-88310',
      orderId: 'ORD-9821',
      amount: 31.83,
      method: 'CREDIT_CARD',
      feignSettlement: 'CONFIRMED'
    },
    producerService: 'quickbite-payment-service'
  },
  {
    eventId: 'evt-kfk-9923',
    topic: 'restaurant.kitchen',
    partition: 2,
    offset: 412,
    key: 'rest-002',
    timestamp: new Date(Date.now() - 3.5 * 60 * 1000).toISOString(),
    eventType: 'KitchenAcceptedEvent',
    payload: {
      orderId: 'ORD-9821',
      prepEstimateMinutes: 15,
      station: 'Pizza & Oven Station 1'
    },
    producerService: 'quickbite-restaurant-service'
  },
  {
    eventId: 'evt-kfk-9924',
    topic: 'courier.telemetry',
    partition: 3,
    offset: 2154,
    key: 'QB-VSP-09',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    eventType: 'CourierGpsPingEvent',
    payload: {
      courierName: 'Carlos Ramirez',
      lat: 40.7128,
      lng: -74.0060,
      speedKmh: 34,
      distanceRemainingKm: 1.4,
      batteryLevel: '89%'
    },
    producerService: 'quickbite-courier-telemetry'
  }
];

export const INITIAL_RIDER_PROFILE: RiderProfile = {
  id: 'rdr-019',
  name: 'Mateo Rossi',
  phone: '+1 (555) 234-9812',
  vehicle: 'Eco-Scooter (Vespa E-Volt #19)',
  licensePlate: 'QB-ECO-19',
  rating: 4.94,
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
  isOnline: true,
  completedToday: 8,
  earningsToday: 78.50,
  totalDistanceKm: 34.2,
  acceptanceRate: 97.4,
};

export const INITIAL_DELIVERY_OFFERS: DeliveryOffer[] = [
  {
    offerId: 'ofr-901',
    orderId: 'ORD-9821',
    restaurantId: 'rest-002',
    restaurantName: 'Bella Napoli Trattoria',
    pickupAddress: 'Little Italy, 5th Avenue, Suite 12',
    deliveryAddress: '742 Evergreen Terrace, Apt 4B',
    customerName: 'Alex Johnson',
    totalItems: 2,
    baseEarnings: 4.50,
    surgeBonus: 2.25,
    tipAmount: 3.50,
    totalPayout: 10.25,
    distanceKm: 2.8,
    estimatedMinutes: 18,
    expiresAt: Date.now() + 28000,
  },
  {
    offerId: 'ofr-902',
    orderId: 'ORD-7712',
    restaurantId: 'rest-001',
    restaurantName: 'FlameGrill Gourmet Burgers',
    pickupAddress: 'Downtown Plaza, Sector 4, Bay 2',
    deliveryAddress: '1088 Park Boulevard, Floor 14',
    customerName: 'Maya Thorne',
    totalItems: 3,
    baseEarnings: 5.00,
    surgeBonus: 1.75,
    tipAmount: 4.00,
    totalPayout: 10.75,
    distanceKm: 3.4,
    estimatedMinutes: 22,
    expiresAt: Date.now() + 35000,
  }
];

export const INITIAL_SERVICE_HEALTH: ServiceHealthMetrics[] = [
  {
    service_name: 'EUREKA-SERVER',
    instance_id: 'eureka-cluster-node-01',
    port: 8761,
    status: 'UP',
    cpu_percent: 18,
    cpu_history: [12, 14, 15, 22, 18, 19, 16, 17, 20, 18],
    memory_used_mb: 284,
    memory_max_mb: 1024,
    active_threads: 34,
    thread_pool_size: 64,
    queued_tasks: 0,
    p50_ms: 4,
    p95_ms: 12,
    p99_ms: 24,
    uptime: '14d 6h 32m',
    gc_pause_ms: 1.4,
    actuator_endpoints: {
      health: '{"status":"UP","components":{"discoveryComposite":{"status":"UP","eureka":{"status":"UP","applications":6}},"diskSpace":{"status":"UP","free":42949672960}}}',
      metrics: '{"jvm.memory.used":297795584,"process.cpu.usage":0.18,"http.server.requests.count":14890}',
      env: '{"activeProfiles":["docker","eureka-cluster"],"propertySources":[{"name":"server.port","value":"8761"}]}',
      info: '{"app":{"name":"quickbite-eureka-server","version":"3.1.0-RELEASE","buildTime":"2026-09-01T08:00:00Z"}}'
    }
  },
  {
    service_name: 'API-GATEWAY',
    instance_id: 'spring-cloud-gateway-primary',
    port: 8080,
    status: 'UP',
    cpu_percent: 29,
    cpu_history: [20, 24, 28, 35, 31, 29, 34, 30, 32, 29],
    memory_used_mb: 395,
    memory_max_mb: 1024,
    active_threads: 52,
    thread_pool_size: 128,
    queued_tasks: 2,
    p50_ms: 8,
    p95_ms: 22,
    p99_ms: 48,
    uptime: '12d 18h 15m',
    gc_pause_ms: 2.1,
    actuator_endpoints: {
      health: '{"status":"UP","components":{"gatewayRoutes":{"status":"UP","routesCount":8},"reactiveNetty":{"status":"UP"}}}',
      metrics: '{"spring.cloud.gateway.requests":48201,"gateway.latency.avg_ms":14.2}',
      env: '{"activeProfiles":["prod"],"gateway":{"jwtFilter":"ENABLED","corsOrigin":"http://localhost:3000"}}',
      info: '{"app":{"name":"quickbite-api-gateway","version":"3.1.0-RELEASE"}}'
    }
  },
  {
    service_name: 'AUTH-SERVICE',
    instance_id: 'quickbite-auth-service-01',
    port: 8081,
    status: 'UP',
    cpu_percent: 14,
    cpu_history: [10, 11, 12, 18, 14, 15, 13, 16, 15, 14],
    memory_used_mb: 248,
    memory_max_mb: 512,
    active_threads: 26,
    thread_pool_size: 48,
    queued_tasks: 0,
    p50_ms: 12,
    p95_ms: 28,
    p99_ms: 55,
    uptime: '14d 6h 30m',
    gc_pause_ms: 1.2,
    actuator_endpoints: {
      health: '{"status":"UP","components":{"jwtSigner":{"status":"UP","algorithm":"HS256"},"db":{"status":"UP"}}}',
      metrics: '{"auth.jwt.tokens.issued":3142,"auth.verifications.successful":19400}',
      env: '{"security":{"jwtTokenValiditySeconds":86400}}',
      info: '{"app":{"name":"quickbite-auth-service","version":"3.1.0-RELEASE"}}'
    }
  },
  {
    service_name: 'RESTAURANT-SERVICE',
    instance_id: 'quickbite-restaurant-service-01',
    port: 8082,
    status: 'UP',
    cpu_percent: 22,
    cpu_history: [15, 18, 20, 26, 24, 21, 23, 22, 25, 22],
    memory_used_mb: 362,
    memory_max_mb: 1024,
    active_threads: 44,
    thread_pool_size: 96,
    queued_tasks: 1,
    p50_ms: 16,
    p95_ms: 38,
    p99_ms: 72,
    uptime: '10d 4h 12m',
    gc_pause_ms: 1.8,
    actuator_endpoints: {
      health: '{"status":"UP","components":{"db":{"status":"UP","database":"PostgreSQL 16","pool":"HikariCP-Active:4/20"}}}',
      metrics: '{"catalog.items.active":42,"restaurant.tenants.count":6}',
      env: '{"activeProfiles":["prod"],"cache":{"redis":"CONNECTED"}}',
      info: '{"app":{"name":"quickbite-restaurant-service","version":"3.1.0-RELEASE"}}'
    }
  },
  {
    service_name: 'ORDER-SERVICE',
    instance_id: 'quickbite-order-service-01',
    port: 8083,
    status: 'UP',
    cpu_percent: 36,
    cpu_history: [25, 29, 32, 45, 41, 38, 42, 37, 39, 36],
    memory_used_mb: 480,
    memory_max_mb: 1024,
    active_threads: 68,
    thread_pool_size: 128,
    queued_tasks: 4,
    p50_ms: 22,
    p95_ms: 54,
    p99_ms: 110,
    uptime: '9d 12h 45m',
    gc_pause_ms: 2.6,
    actuator_endpoints: {
      health: '{"status":"UP","components":{"db":{"status":"UP"},"openfeignClient":{"status":"UP","target":"PAYMENT-SERVICE"}}}',
      metrics: '{"orders.total.placed":1420,"orders.orchestration.avg_ms":28.4}',
      env: '{"feign":{"client":{"config":{"default":{"connectTimeout":2000,"readTimeout":5000}}}}}',
      info: '{"app":{"name":"quickbite-order-service","version":"3.1.0-RELEASE"}}'
    }
  },
  {
    service_name: 'PAYMENT-SERVICE',
    instance_id: 'quickbite-payment-service-01',
    port: 8084,
    status: 'UP',
    cpu_percent: 25,
    cpu_history: [18, 22, 21, 30, 27, 24, 28, 26, 29, 25],
    memory_used_mb: 318,
    memory_max_mb: 1024,
    active_threads: 38,
    thread_pool_size: 96,
    queued_tasks: 0,
    p50_ms: 35,
    p95_ms: 78,
    p99_ms: 145,
    uptime: '11d 9h 10m',
    gc_pause_ms: 1.9,
    actuator_endpoints: {
      health: '{"status":"UP","components":{"resilience4jCircuitBreaker":{"status":"UP","state":"CLOSED"},"paymentGateway":{"status":"UP"}}}',
      metrics: '{"payments.processed.count":1380,"payments.success.rate":0.985}',
      env: '{"resilience4j.circuitbreaker.instances.paymentService.failureRateThreshold":50}',
      info: '{"app":{"name":"quickbite-payment-service","version":"3.1.0-RELEASE"}}'
    }
  }
];

export const INITIAL_BUSINESS_ANALYTICS: BusinessAnalytics = {
  gmv: 48920.50,
  netRevenue: 8561.08,
  platformCommissionRate: 15,
  totalOrders: 1428,
  completedOrders: 1386,
  rejectedOrders: 28,
  activeOrders: 14,
  aov: 34.25,
  avgPrepTimeMin: 18.2,
  avgDeliveryTimeMin: 24.6,
  surgeEarnings: 3412.80,
  hourlyVolume: [
    { hour: '08:00', orders: 24, revenue: 680, surgeActive: false },
    { hour: '09:00', orders: 38, revenue: 1120, surgeActive: false },
    { hour: '10:00', orders: 42, revenue: 1250, surgeActive: false },
    { hour: '11:00', orders: 68, revenue: 2180, surgeActive: false },
    { hour: '12:00', orders: 154, revenue: 5890, surgeActive: true },
    { hour: '13:00', orders: 172, revenue: 6740, surgeActive: true },
    { hour: '14:00', orders: 98, revenue: 3420, surgeActive: false },
    { hour: '15:00', orders: 46, revenue: 1480, surgeActive: false },
    { hour: '16:00', orders: 52, revenue: 1690, surgeActive: false },
    { hour: '17:00', orders: 84, revenue: 2940, surgeActive: false },
    { hour: '18:00', orders: 126, revenue: 4520, surgeActive: true },
    { hour: '19:00', orders: 198, revenue: 7850, surgeActive: true },
    { hour: '20:00', orders: 186, revenue: 7320, surgeActive: true },
    { hour: '21:00', orders: 114, revenue: 4120, surgeActive: false },
    { hour: '22:00', orders: 62, revenue: 2180, surgeActive: false },
  ],
  topRestaurants: [
    { id: 'rest-002', name: 'Bella Napoli Trattoria', orders: 412, revenue: 15280, rating: 4.9, commission: 2292, inStockRate: 98, avgPrepTimeMin: 16 },
    { id: 'rest-001', name: 'FlameGrill Gourmet Burgers', orders: 384, revenue: 13420, rating: 4.8, commission: 2013, inStockRate: 95, avgPrepTimeMin: 14 },
    { id: 'rest-004', name: 'Spice Symphony Kitchen', orders: 288, revenue: 9850, rating: 4.8, commission: 1477, inStockRate: 94, avgPrepTimeMin: 22 },
    { id: 'rest-003', name: 'Tokyo Express Ramen', orders: 214, revenue: 6940, rating: 4.7, commission: 1041, inStockRate: 96, avgPrepTimeMin: 15 },
    { id: 'rest-005', name: 'GreenBite Superfood Bowls', orders: 130, revenue: 3430, rating: 4.6, commission: 514, inStockRate: 100, avgPrepTimeMin: 11 },
  ],
  cuisineStats: [
    { cuisine: 'Italian', orderCount: 432, percentage: 30.2, revenue: 15820 },
    { cuisine: 'American / Burgers', orderCount: 398, percentage: 27.8, revenue: 13890 },
    { cuisine: 'Indian', orderCount: 295, percentage: 20.6, revenue: 10120 },
    { cuisine: 'Japanese', orderCount: 210, percentage: 14.7, revenue: 6890 },
    { cuisine: 'Healthy / Organic', orderCount: 93, percentage: 6.5, revenue: 2200 },
  ]
};

export const INITIAL_AI_RECOMMENDATIONS: AIRecommendation[] = [
  {
    id: 'ai-rec-1',
    restaurant_id: 'rest-002',
    restaurant_name: 'Bella Napoli Trattoria',
    dish_id: 'item-201',
    dish_name: 'Truffle Burrata & Wild Mushroom Pizza',
    price: 21.99,
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
    matchScore: 98,
    reason: 'Matches your taste for artisanal cheeses and high-rating Italian fare with swift 15-minute kitchen turnaround.',
    tags: ['Gourmet', 'Vegetarian', 'Top Pick', 'Chef Choice'],
    calories: 820,
    prepTimeMin: 15,
  },
  {
    id: 'ai-rec-2',
    restaurant_id: 'rest-001',
    restaurant_name: 'FlameGrill Gourmet Burgers',
    dish_id: 'item-101',
    dish_name: 'The Wagyu Truffle Melt',
    price: 18.50,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
    matchScore: 95,
    reason: 'Surge-optimized prep line: Highly popular comfort pick with guaranteed delivery under 25 minutes.',
    tags: ['Best Seller', 'Savory', 'High Protein'],
    calories: 940,
    prepTimeMin: 12,
  },
  {
    id: 'ai-rec-3',
    restaurant_id: 'rest-005',
    restaurant_name: 'GreenBite Superfood Bowls',
    dish_id: 'item-501',
    dish_name: 'Rainbow Quinoa Power Protein Bowl',
    price: 15.99,
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&q=80',
    matchScore: 92,
    reason: 'Perfect post-workout recovery: 32g clean plant protein, zero refined sugars, and zero prep surge delay.',
    tags: ['Vegan', 'Gluten-Free', 'High Protein', 'Superfood'],
    calories: 540,
    prepTimeMin: 10,
  }
];

export const INITIAL_AI_BUNDLES: AIMealBundle[] = [
  {
    bundleId: 'bundle-01',
    title: 'Italian Gourmet Date Night Feast',
    subtitle: 'Artisan Woodfired Pizza, Truffle Pasta & Sicilian Cannoli for 2',
    restaurantId: 'rest-002',
    restaurantName: 'Bella Napoli Trattoria',
    originalPrice: 48.97,
    bundlePrice: 39.99,
    discountPercent: 18,
    matchReason: 'Curated by AI Chef based on balanced portioning, wine pairing compatibility, and 18% bundle savings.',
    tag: 'Date Night AI Pick',
    items: [
      {
        item_id: 'item-201',
        restaurant_id: 'rest-002',
        name: 'Truffle Burrata & Wild Mushroom Pizza',
        description: 'San Marzano tomatoes, fresh burrata pugliese, black truffle carpaccio',
        price: 21.99,
        category: 'Pizza',
        imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
        isAvailable: true,
        prepTimeMinutes: 15,
        dietary: ['VEG']
      },
      {
        item_id: 'item-203',
        restaurant_id: 'rest-002',
        name: 'Handmade Tagliatelle al Tartufo',
        description: 'Fresh egg pasta tossed in cultured butter, parmigiano reggiano 24-month',
        price: 18.99,
        category: 'Pasta',
        imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281014?w=800&q=80',
        isAvailable: true,
        prepTimeMinutes: 14,
        dietary: ['VEG']
      },
      {
        item_id: 'item-205',
        restaurant_id: 'rest-002',
        name: 'Artisan Sicilian Pistachio Cannoli',
        description: 'Crisp pastry shells filled with sweetened sheep milk ricotta and bronte pistachios',
        price: 7.99,
        category: 'Dessert',
        imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=800&q=80',
        isAvailable: true,
        prepTimeMinutes: 5,
        dietary: ['VEG']
      }
    ]
  },
  {
    bundleId: 'bundle-02',
    title: 'Executive Burger Crave Combo',
    subtitle: 'Wagyu Truffle Burger, Rosemary Parmesan Truffle Fries & Craft Shake',
    restaurantId: 'rest-001',
    restaurantName: 'FlameGrill Gourmet Burgers',
    originalPrice: 32.48,
    bundlePrice: 26.99,
    discountPercent: 17,
    matchReason: 'Fast-track kitchen preparation with express courier priority and maximum savory indulgence.',
    tag: 'Lunch Rush Saver',
    items: [
      {
        item_id: 'item-101',
        restaurant_id: 'rest-001',
        name: 'The Wagyu Truffle Melt',
        description: 'Double 100% Australian Wagyu smash patties, black truffle aioli, aged cheddar',
        price: 18.50,
        category: 'Burgers',
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
        isAvailable: true,
        prepTimeMinutes: 12
      },
      {
        item_id: 'item-104',
        restaurant_id: 'rest-001',
        name: 'Hand-Cut Parmesan Herb Fries',
        description: 'Idaho russet potatoes double-fried in peanut oil, tossed in pecorino & rosemary',
        price: 6.99,
        category: 'Sides',
        imageUrl: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?w=800&q=80',
        isAvailable: true,
        prepTimeMinutes: 8,
        dietary: ['VEG']
      },
      {
        item_id: 'item-106',
        restaurant_id: 'rest-001',
        name: 'Madagascar Vanilla Bean Custard Shake',
        description: 'Slow-churned frozen custard spun with whole milk and real vanilla bean speck',
        price: 6.99,
        category: 'Beverages',
        imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=800&q=80',
        isAvailable: true,
        prepTimeMinutes: 5,
        dietary: ['VEG']
      }
    ]
  }
];

export const INITIAL_WEBSOCKET_NOTIFICATIONS: WebSocketNotification[] = [
  {
    id: 'ws-notif-1',
    timestamp: new Date(Date.now() - 1 * 60 * 1000).toISOString(),
    category: 'ORDER',
    title: 'Order ORD-9821 Confirmed',
    message: 'Bella Napoli accepted the order. Kitchen preparation estimated at 15 mins.',
    severity: 'SUCCESS',
    read: false,
    actionLink: { view: 'CUSTOMER', label: 'Track Order' }
  },
  {
    id: 'ws-notif-2',
    timestamp: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    category: 'DELIVERY',
    title: 'Courier Mateo Assigned',
    message: 'Eco-Scooter #19 en route to Bella Napoli for pickup. Estimated dispatch in 5 mins.',
    severity: 'INFO',
    read: false,
    actionLink: { view: 'DELIVERY', label: 'Courier Radar' }
  },
  {
    id: 'ws-notif-3',
    timestamp: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    category: 'SOA',
    title: 'Eureka Discovery Node Synced',
    message: '6/6 Microservices reported healthy heartbeat leases with Spring Cloud Gateway.',
    severity: 'INFO',
    read: true,
    actionLink: { view: 'ARCHITECTURE', label: 'View Hub' }
  },
  {
    id: 'ws-notif-4',
    timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    category: 'SYSTEM',
    title: 'Peak Dining Multiplier Dynamic Check',
    message: 'Traffic surge engine monitoring metropolitan orders. Current rate: 1.00x base.',
    severity: 'INFO',
    read: true
  }
];


