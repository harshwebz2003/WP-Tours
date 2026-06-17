import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // ─── 1. Clean Existing Data ───────────────────────────────────────
  await prisma.notification.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.review.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.tourPackage.deleteMany();
  await prisma.destination.deleteMany();
  await prisma.hotel.deleteMany();
  await prisma.transport.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.blog.deleteMany();
  await prisma.pageContent.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing database records.');

  // ─── 2. Seed Admin and Users ──────────────────────────────────────
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const userPasswordHash = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'WP Tours Admin',
      email: 'admin@wptours.com',
      password: adminPasswordHash,
      role: 'SUPER_ADMIN',
      phone: '+94 711 275 414',
      isVerified: true,
      nationality: 'Sri Lankan',
      language: 'en',
    },
  });

  const testUser = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      password: userPasswordHash,
      role: 'USER',
      phone: '+1 234 567 8901',
      isVerified: true,
      nationality: 'American',
      language: 'en',
    },
  });

  console.log('👥 Seeded Users (Admin & User)');

  // ─── 3. Seed Destinations ─────────────────────────────────────────
  const destinationsData = [
    {
      name: 'Sigiriya Lion Rock',
      slug: 'sigiriya-lion-rock',
      description: 'Sigiriya or Sinhagiri is an ancient rock fortress located in the northern Matale District near the town of Dambulla in the Central Province, Sri Lanka. It is a site of historical and archaeological significance that is dominated by a massive column of rock around 180 metres high.',
      history: 'Built by King Kashyapa (477 – 495 CE) as a new capital. He constructed his palace on the top of this rock and decorated its sides with colourful frescoes. On a small plateau about halfway up the side of this rock, he built a gateway in the form of a colossal lion.',
      heroImage: 'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&q=80&w=1200',
      images: [
        'https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&q=80&w=800',
      ],
      region: 'Cultural Triangle',
      lat: 7.9570,
      lng: 80.7603,
      bestTime: 'January to April',
      ticketPrice: 30,
      tips: [
        'Start climbing early in the morning (around 7 AM) to avoid the midday heat.',
        'Carry plenty of water and wear comfortable walking shoes.',
        'Beware of wasps and maintain silence near the wasp warning signs.',
      ],
      rating: 4.8,
      reviewCount: 154,
      isFeatured: true,
    },
    {
      name: 'Ella Misty Hills',
      slug: 'ella-misty-hills',
      description: 'Ella is a small town in the Badulla District of Uva Province, Sri Lanka, governed by an Urban Council. It is approximately 200 kilometres east of Colombo and is situated at an elevation of 1,041 metres above sea level. The area has a rich biodiversity, with a variety of flora and fauna.',
      history: 'Ella is surrounded by hills covered with cloud forests and tea plantations. The town has a cooler climate than surrounding lowlands, due to its elevation. The Ella Gap allows views across the southern plains of Sri Lanka.',
      heroImage: 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?auto=format&fit=crop&q=80&w=1200',
      images: [
        'https://images.unsplash.com/photo-1542856391-010fb87dcfed?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1588598130764-3be868a88706?auto=format&fit=crop&q=80&w=800',
      ],
      region: 'Central Highlands',
      lat: 6.8724,
      lng: 81.0488,
      bestTime: 'December to March',
      ticketPrice: 0,
      tips: [
        'Take the scenic train ride from Kandy to Ella for unforgettable views.',
        'Wake up early to climb Little Adams Peak for a beautiful sunrise.',
        'Visit the Nine Arch Bridge around train schedule times to capture photos.',
      ],
      rating: 4.9,
      reviewCount: 210,
      isFeatured: true,
    },
    {
      name: 'Galle Dutch Fort',
      slug: 'galle-dutch-fort',
      description: 'Galle Fort in the Bay of Galle on the southwest coast of Sri Lanka, was built first in 1588 by the Portuguese, then extensively fortified by the Dutch during the 17th century from 1649 onwards. It is a historical, archaeological and architectural heritage monument.',
      history: 'The fort has a colourful history and today has a multi-ethnic and multi-religious population. The Sri Lankan government and many Dutch people who still own some of the properties inside the fort are looking at making this one of the modern wonders of the world.',
      heroImage: 'https://images.unsplash.com/photo-1563200729-1a980757271e?auto=format&fit=crop&q=80&w=1200',
      images: [
        'https://images.unsplash.com/photo-1563200729-1a980757271e?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1608958416790-2e4521787db8?auto=format&fit=crop&q=80&w=800',
      ],
      region: 'Southern Province',
      lat: 6.0264,
      lng: 80.2168,
      bestTime: 'November to April',
      ticketPrice: 0,
      tips: [
        'Walk along the fort ramparts during sunset for spectacular ocean views.',
        'Explore the boutique shops, cafes, and museums on Pedlar Street.',
        'Hire a local guide to learn about the colonial history of the fort.',
      ],
      rating: 4.7,
      reviewCount: 120,
      isFeatured: true,
    },
    {
      name: 'Yala National Park',
      slug: 'yala-national-park',
      description: 'Yala National Park is the most visited and second largest national park in Sri Lanka, bordering the Indian Ocean. The park consists of five blocks, two of which are now open to the public. It is situated in the southeast region of the country, and lies in Southern Province and Uva Province.',
      history: 'Yala was designated as a wildlife sanctuary in 1900, and, along with Wilpattu, was one of the first two national parks in Sri Lanka, having been designated in 1938. The park is best known for its variety of wild animals and is important for the conservation of Sri Lankan elephants, Sri Lankan leopards and aquatic birds.',
      heroImage: 'https://images.unsplash.com/photo-1581888227599-779811939961?auto=format&fit=crop&q=80&w=1200',
      images: [
        'https://images.unsplash.com/photo-1581888227599-779811939961?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&q=80&w=800',
      ],
      region: 'Southern Province',
      lat: 6.3698,
      lng: 81.5212,
      bestTime: 'February to June',
      ticketPrice: 25,
      tips: [
        'Book a private 4x4 safari jeep for a better and more flexible experience.',
        'Choose the early morning (6 AM) or late afternoon (3 PM) safaris for maximum wildlife activity.',
        'Bring binoculars and a telephoto camera lens for animal photography.',
      ],
      rating: 4.6,
      reviewCount: 98,
      isFeatured: false,
    },
    {
      name: 'Mirissa Beach',
      slug: 'mirissa-beach',
      description: 'Mirissa is a small town on the south coast of Sri Lanka, located in the Matara District of the Southern Province. Mirissa\'s beach and nightlife make it a popular tourist destination. It is also a fishing port and one of the island\'s main whale and dolphin watching locations.',
      heroImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=1200',
      images: [
        'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=800',
      ],
      region: 'Southern Province',
      lat: 5.9482,
      lng: 80.4578,
      bestTime: 'November to April',
      ticketPrice: 0,
      tips: [
        'Take a whale watching cruise in the morning to spot Blue Whales.',
        'Visit Coconut Tree Hill early in the morning to avoid crowds for the perfect photo.',
        'Enjoy fresh seafood at the beachfront restaurants at night.',
      ],
      rating: 4.5,
      reviewCount: 84,
      isFeatured: false,
    }
  ];

  const seededDestinations = [];
  for (const dest of destinationsData) {
    const d = await prisma.destination.create({
      data: {
        ...dest,
        weather: {
          jan: '27°C / Sunny', feb: '28°C / Sunny', mar: '30°C / Warm', apr: '31°C / Warm',
          may: '29°C / Showers', jun: '28°C / Monsoon', jul: '28°C / Windy', aug: '29°C / Windy',
          sep: '29°C / Showers', oct: '28°C / Rain', nov: '27°C / Showers', dec: '27°C / Cool'
        }
      }
    });
    seededDestinations.push(d);
  }

  console.log(`🗺️ Seeded ${seededDestinations.length} Destinations`);

  // ─── 4. Seed Tour Packages ────────────────────────────────────────
  const packagesData = [
    {
      name: 'Sri Lanka Luxury Expedition',
      slug: 'sri-lanka-luxury-expedition',
      category: 'LUXURY' as const,
      price: 1500,
      discountPrice: 1350,
      duration: 7,
      description: 'Experience Sri Lanka in ultimate style. Stay in premium 5-star heritage hotels, travel in a private luxury Mercedes van with an English-speaking national guide, and enjoy VIP entry to all cultural and wildlife sanctuaries.',
      hotelName: 'The Heritance Kandalama & Galle Fort Hotel',
      meals: ['Breakfast', 'Dinner'],
      transport: 'Mercedes Benz Luxury Van',
      guide: true,
      images: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800',
      ],
      isFeatured: true,
      destinationId: seededDestinations[0].id, // Sigiriya
      itinerary: [
        {
          day: 1,
          title: 'Arrival & Transfer to Cultural Triangle',
          description: 'Receive a warm VIP welcome at Bandaranaike International Airport and transfer to your luxury resort in Sigiriya.',
          activities: ['VIP airport lounge access', 'Private luxury transfer', 'Welcome dinner at Heritance Kandalama'],
          meals: ['Dinner'],
          accommodation: 'Heritance Kandalama Resort (5-Star)',
        },
        {
          day: 2,
          title: 'Sigiriya Rock Fortress Exploration',
          description: 'Climb the iconic Sigiriya Rock fortress in the morning with a private archaeological historian.',
          activities: ['Sigiriya Lion Rock climb', 'Ancient palace ruins tour', 'Traditional ayurvedic spa session'],
          meals: ['Breakfast', 'Dinner'],
          accommodation: 'Heritance Kandalama Resort (5-Star)',
        },
        {
          day: 3,
          title: 'Travel to Kandy, Temple of the Tooth Relic',
          description: 'Depart for the hill capital Kandy, stopping at the Dambulla Cave Temple on the way.',
          activities: ['Dambulla cave visit', 'Temple of the Tooth private tour', 'Traditional Kandyan cultural dance'],
          meals: ['Breakfast', 'Dinner'],
          accommodation: 'The Golden Crown Hotel Kandy (5-Star)',
        },
        {
          day: 4,
          title: 'Scenic Train to Ella Tea Highlands',
          description: 'Embark on the world-famous Kandy-to-Ella train ride in a first-class private observation compartment.',
          activities: ['First-class scenic train tour', 'Tea factory visit and tea tasting', 'Fine dining dinner'],
          meals: ['Breakfast', 'Dinner'],
          accommodation: '98 Acres Resort & Spa Ella (5-Star)',
        },
        {
          day: 5,
          title: 'Ella Rock & Nine Arch Bridge',
          description: 'Leisurely morning walks in the cool hills of Ella, visiting the engineering marvel Nine Arch Bridge.',
          activities: ['Nine Arch Bridge photo session', 'Hiking Little Adams Peak', 'High tea at the resort'],
          meals: ['Breakfast', 'Dinner'],
          accommodation: '98 Acres Resort & Spa Ella (5-Star)',
        },
        {
          day: 6,
          title: 'Transfer to Galle Beach Fort',
          description: 'Drive down to the southern coastline and check into your historic colonial fort boutique hotel.',
          activities: ['Scenic coastal drive', 'Galle Fort walking tour with sunset cocktails'],
          meals: ['Breakfast', 'Dinner'],
          accommodation: 'Galle Fort Hotel (Luxury Boutique)',
        },
        {
          day: 7,
          title: 'Farewell & Departure',
          description: 'Enjoy a leisurely breakfast and private highway transfer back to Colombo Airport for departure.',
          activities: ['Breakfast on the terrace', 'Private airport transfer'],
          meals: ['Breakfast'],
        },
      ],
    },
    {
      name: 'Highlands & Wildlife Adventure',
      slug: 'highlands-and-wildlife-adventure',
      category: 'WILDLIFE' as const,
      price: 850,
      duration: 5,
      description: 'Perfect blend of cool tea mountains and thrilling wildlife safaris. Explore Ella, hike Horton Plains, and spot leopards in Yala.',
      hotelName: 'Grand Hotel Nuwara Eliya & Yala Safari Camp',
      meals: ['Breakfast', 'Lunch', 'Dinner'],
      transport: 'AC SUV (Toyota Prado)',
      guide: true,
      images: [
        'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1581888227599-779811939961?auto=format&fit=crop&q=80&w=800',
      ],
      isFeatured: false,
      destinationId: seededDestinations[3].id, // Yala
      itinerary: [
        {
          day: 1,
          title: 'Colombo to Nuwara Eliya (Little England)',
          description: 'Ascend into the misty tea gardens of Nuwara Eliya. Check in to the historic Grand Hotel.',
          activities: ['Tea plantation walk', 'St Gregory Lake boat ride', 'High Tea at Grand Hotel'],
          meals: ['Dinner'],
          accommodation: 'Grand Hotel Nuwara Eliya (4-Star)',
        },
        {
          day: 2,
          title: 'Horton Plains World\'s End Hike',
          description: 'Pre-dawn excursion to Horton Plains National Park for a scenic 9km hike to the World\'s End drop.',
          activities: ['World\'s End trek', 'Baker\'s Falls visit', 'Scenic train ride to Ella'],
          meals: ['Breakfast', 'Lunch', 'Dinner'],
          accommodation: 'Ella Flower Garden Resort',
        },
        {
          day: 3,
          title: 'Ella to Yala National Park',
          description: 'Transfer from Ella to Yala, checking into a luxury glamping camp borders the national park.',
          activities: ['Ravana Falls visit', 'Evening campfire dinner and BBQ'],
          meals: ['Breakfast', 'Dinner'],
          accommodation: 'Yala Luxury Glamping Tents',
        },
        {
          day: 4,
          title: 'Full Day Jeep Safari in Yala',
          description: 'Embark on morning and evening 4x4 safaris inside Block 1 of Yala National Park.',
          activities: ['Morning 4x4 leopard safari', 'Picnic lunch inside the park', 'Evening wildlife tracking safari'],
          meals: ['Breakfast', 'Lunch', 'Dinner'],
          accommodation: 'Yala Luxury Glamping Tents',
        },
        {
          day: 5,
          title: 'Return to Airport via Galle Fort',
          description: 'Depart Yala along the south coast, stopping at Galle Dutch Fort before airport transfer.',
          activities: ['Stilt fishermen watching', 'Galle Fort walking tour', 'Airport drop'],
          meals: ['Breakfast', 'Lunch'],
        },
      ],
    },
    {
      name: 'Budget Backpacking & Surfing',
      slug: 'budget-backpacking-and-surfing',
      category: 'SURFING' as const,
      price: 380,
      discountPrice: 350,
      duration: 4,
      description: 'Surf the best breaks on the south coast of Sri Lanka. Stay in beach hostels and enjoy surf lessons and night parties.',
      hotelName: 'Mirissa Surf Lodge',
      meals: ['Breakfast'],
      transport: 'Shared Tuk-Tuk & Local Bus',
      guide: false,
      images: [
        'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&q=80&w=800',
      ],
      isFeatured: false,
      destinationId: seededDestinations[4].id, // Mirissa
      itinerary: [
        {
          day: 1,
          title: 'Welcome to Mirissa',
          description: 'Check in to the surf hostel and meet your surf instructors.',
          activities: ['Orientation', 'Sunset beach volleyball', 'Welcome drinks'],
          meals: ['Breakfast'],
          accommodation: 'Mirissa Surf Lodge Hostel',
        },
        {
          day: 2,
          title: 'Morning Surf Lesson & Coconut Hill',
          description: 'Two-hour morning surf school followed by sunset trek to Coconut Tree Hill.',
          activities: ['Surf lessons', 'Coconut Tree Hill walk', 'Beach BBQ party'],
          meals: ['Breakfast'],
          accommodation: 'Mirissa Surf Lodge Hostel',
        },
        {
          day: 3,
          title: 'Whale Watching & Surf Session',
          description: 'Early morning whale watching cruise followed by free afternoon surfing.',
          activities: ['Whale watching cruise', 'Free surfing', 'Beach bar crawl'],
          meals: ['Breakfast'],
          accommodation: 'Mirissa Surf Lodge Hostel',
        },
        {
          day: 4,
          title: 'Departure via Weligama Beach',
          description: 'Final morning surf at Weligama bay, checkout and transfer back.',
          activities: ['Morning Weligama surf session', 'Farewell lunch'],
          meals: ['Breakfast'],
        },
      ],
    }
  ];

  for (const pkg of packagesData) {
    await prisma.tourPackage.create({
      data: {
        name: pkg.name,
        slug: pkg.slug,
        category: pkg.category,
        price: pkg.price,
        discountPrice: pkg.discountPrice,
        duration: pkg.duration,
        description: pkg.description,
        hotelName: pkg.hotelName,
        meals: pkg.meals,
        transport: pkg.transport,
        guide: pkg.guide,
        images: pkg.images,
        destinationId: pkg.destinationId,
        itinerary: pkg.itinerary,
        isFeatured: pkg.isFeatured,
      },
    });
  }

  console.log('🌅 Seeded Tour Packages');

  // ─── 5. Seed Hotels ───────────────────────────────────────────────
  const hotelsData = [
    {
      name: 'The Heritance Kandalama',
      slug: 'the-heritance-kandalama',
      description: 'Designed by legendary architect Geoffrey Bawa, this eco-hotel is built into a jungle cliff face and features three swimming pools and views of Sigiriya Rock.',
      address: 'Kandalama, Dambulla, Sri Lanka',
      city: 'Dambulla',
      lat: 7.8631,
      lng: 80.7188,
      pricePerNight: 220,
      stars: 5,
      amenities: ['Free WiFi', 'Infinity Pool', 'Ayurvedic Spa', 'Fitness Center', 'Fine Dining Restaurant', 'Bar'],
      images: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&q=80&w=800',
      ],
      isFeatured: true,
      rooms: [
        { name: 'Deluxe Room', price: 220, capacity: 2, amenities: ['King Bed', 'Jungle View', 'Balcony', 'AC'], images: [], available: 10 },
        { name: 'Luxury Suite', price: 450, capacity: 3, amenities: ['King Bed', 'Lake View', 'Jacuzzi', 'AC', 'Living Room'], images: [], available: 3 },
      ],
    },
    {
      name: '98 Acres Resort & Spa',
      slug: '98-acres-resort-and-spa',
      description: 'A luxury boutique hotel set on a scenic 98-acre tea estate in Ella. The chalets are built using discarded shipping containers and straw roofs, offering eco-luxury.',
      address: 'Passara Road, Ella, Sri Lanka',
      city: 'Ella',
      lat: 6.8784,
      lng: 81.0581,
      pricePerNight: 350,
      stars: 5,
      amenities: ['Free WiFi', 'Outdoor Pool', 'Spa', 'Tea Lounge', 'Restaurant', 'Gym'],
      images: [
        'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800',
      ],
      isFeatured: true,
      rooms: [
        { name: 'Standard Chalet', price: 350, capacity: 2, amenities: ['Double Bed', 'Mountain View', 'Private Deck'], images: [], available: 5 },
        { name: 'Grand Executive Suite', price: 600, capacity: 4, amenities: ['2 King Beds', 'Panoramic View', 'Private Plunge Pool'], images: [], available: 2 },
      ],
    },
    {
      name: 'Galle Fort Hotel',
      slug: 'galle-fort-hotel',
      description: 'A boutique luxury hotel set in a restored 17th-century merchant’s mansion inside the historic Galle Fort gates.',
      address: '28 Church Street, Galle Fort, Galle, Sri Lanka',
      city: 'Galle',
      lat: 6.0267,
      lng: 80.2183,
      pricePerNight: 190,
      stars: 4,
      amenities: ['Free WiFi', 'Swimming Pool', 'Boutique Shop', 'Courtyard Restaurant', 'Cocktail Bar'],
      images: [
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&q=80&w=800',
      ],
      isFeatured: false,
    }
  ];

  for (const hotel of hotelsData) {
    await prisma.hotel.create({
      data: hotel,
    });
  }

  console.log('🏨 Seeded Hotels');

  // ─── 6. Seed Transport Options ─────────────────────────────────────
  const transportsData = [
    {
      type: 'CAR' as const,
      name: 'Toyota Allion / Axio (Sedan)',
      slug: 'toyota-allion-axio-sedan',
      description: 'Comfortable air-conditioned sedan suitable for small families or couples. Features modern music system and GPS navigation.',
      pricePerDay: 45,
      capacity: 3,
      features: ['Air Conditioning', 'Luggage Space', 'USB Charging', 'English Speaking Driver'],
      images: ['https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800'],
      image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=800',
    },
    {
      type: 'VAN' as const,
      name: 'Toyota KDH Luxury (High Roof)',
      slug: 'toyota-kdh-luxury-high-roof',
      description: 'Premium spacious luxury van perfect for group tours or large families. Reclining seats and ample legroom.',
      pricePerDay: 75,
      capacity: 9,
      features: ['Dual Air Conditioning', 'Reclining Seats', 'Luggage Carrier', 'Cooler Box', 'WIFI Board'],
      images: ['https://images.unsplash.com/photo-1532581291347-9c39cf10a73c?auto=format&fit=crop&q=80&w=800'],
      image: 'https://images.unsplash.com/photo-1532581291347-9c39cf10a73c?auto=format&fit=crop&q=80&w=800',
    },
    {
      type: 'TUKTUK' as const,
      name: 'Traditional Sri Lankan Tuk-Tuk',
      slug: 'traditional-sri-lankan-tuk-tuk',
      description: 'Enjoy the authentic Sri Lankan commute. Perfect for short tours, photo shoots, and coastal cruising.',
      pricePerDay: 15,
      capacity: 3,
      features: ['Open Air Cabin', 'Local Expert Driver', 'Bluetooth Speaker', 'Rain Covers'],
      images: ['https://images.unsplash.com/photo-1566847438217-76e82d383f84?auto=format&fit=crop&q=80&w=800'],
      image: 'https://images.unsplash.com/photo-1566847438217-76e82d383f84?auto=format&fit=crop&q=80&w=800',
    }
  ];

  for (const transport of transportsData) {
    await prisma.transport.create({
      data: transport,
    });
  }

  console.log('🚗 Seeded Transport Options');

  // ─── 7. Seed Coupons ──────────────────────────────────────────────
  const couponsData = [
    { code: 'WELCOME10', description: 'Get 10% off your first Sri Lankan adventure', discount: 10, type: 'PERCENT' as const, minAmount: 100, maxUses: 500 },
    { code: 'PROMO50', description: 'Flat $50 off premium bookings over $500', discount: 50, type: 'FIXED' as const, minAmount: 500, maxUses: 200 },
    { code: 'SLGOLD', description: 'Special 15% discount for luxury tour bookings', discount: 15, type: 'PERCENT' as const, minAmount: 1000, maxUses: 100 }
  ];

  for (const coupon of couponsData) {
    await prisma.coupon.create({
      data: coupon,
    });
  }

  console.log('🎟️ Seeded Coupons');

  // ─── 8. Seed Blog Posts ───────────────────────────────────────────
  const blogsData = [
    {
      title: 'Ultimate 10-Day Sri Lanka Travel Itinerary',
      slug: 'ultimate-10-day-sri-lanka-travel-itinerary',
      content: '## Sri Lanka: The Pearl of the Indian Ocean\nSri Lanka is a tropical paradise that packs an incredible amount of diversity into a small island. From misty mountains and tea plantations to golden sand beaches and wild leopards, this 10-day itinerary ensures you see the absolute highlights...\n\n### Day 1-2: Cultural Triangle (Sigiriya & Dambulla)\nBegin by climbing the majestic Lion Rock of Sigiriya. Spend the afternoon exploring the ancient cave temples in Dambulla...\n\n### Day 3-5: The Highlands (Kandy & Ella)\nTake the scenic train ride into Ella, hiking Little Adams Peak and taking photos at Nine Arch Bridge...',
      excerpt: 'Everything you need to plan your first 10-day trip to Sri Lanka. Cover ancient rocks, misty tea gardens, safaris, and beach clubs.',
      coverImage: 'https://images.unsplash.com/photo-1588598130764-3be868a88706?auto=format&fit=crop&q=80&w=800',
      author: 'WP Tours Team',
      tags: ['Itinerary', 'Adventure', 'Culture'],
      readTime: 6,
      isPublished: true,
      views: 345,
    },
    {
      title: 'Tips for Spotting Leopards in Yala National Park',
      slug: 'tips-for-spotting-leopards-in-yala-national-park',
      content: '## Leopard Safaris in Yala\nSri Lanka\'s Yala National Park has one of the highest leopard densities in the world. However, spotting these elusive big cats is never guaranteed. Here are our top insider tips to increase your chances...\n\n- Book an early 6 AM safari.\n- Hire a private experienced tracker.\n- Travel in the dry season (February to July).',
      excerpt: 'How to maximize your chances of photographing leopards and elephants in Yala National Park.',
      coverImage: 'https://images.unsplash.com/photo-1581888227599-779811939961?auto=format&fit=crop&q=80&w=800',
      author: 'WP Tours Wildlife Guide',
      tags: ['Wildlife', 'Safari', 'Tips'],
      readTime: 4,
      isPublished: true,
      views: 189,
    }
  ];

  for (const blog of blogsData) {
    await prisma.blog.create({
      data: {
        ...blog,
        publishedAt: new Date(),
      },
    });
  }

  console.log('✍️ Seeded Blog Posts');

  // ─── 9. Seed Page Content (CMS) ────────────────────────────────────
  const cmsData = [
    {
      key: 'home_hero',
      title: 'Home Cinematic Hero Text',
      content: {
        headline: 'Discover the Pearl of the Indian Ocean',
        subheadline: 'Embark on a private, bespoke journey through Sri Lanka’s ancient castles, golden beaches, and green tea estates with WP Tours & Travels.',
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-waterfall-in-forest-2213-large.mp4',
      },
    },
    {
      key: 'about_us',
      title: 'About Company Bio',
      content: {
        mission: 'To provide reliable, safe, and comfortable custom travel services across Sri Lanka, showcasing true Lankan hospitality.',
        phone: '+94 711 275 414',
        email: 'wasanthawasantha364@gmail.com',
      },
    }
  ];

  for (const cms of cmsData) {
    await prisma.pageContent.create({
      data: cms,
    });
  }

  console.log('🖥️ Seeded CMS Page Contents');
  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
