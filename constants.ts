export const GIG_CATEGORIES = [
  {
    id: 'construction',
    label: 'Construction & Manual Labour',
    icon: 'Hammer',
    subcategories: [
      'General labourer', 'Mason (bricklayer)', 'Carpenter', 'Painter', 'Plumber', 'Electrician', 'Welder', 'Tiler', 'Scaffolding worker', 'Demolition worker'
    ]
  },
  {
    id: 'transport',
    label: 'Transport & Delivery',
    icon: 'Truck',
    subcategories: [
      'Motorcycle delivery (Boda Boda)', 'Truck loader', 'Taxi driver', 'Ride-hailing driver', 'Bicycle courier', 'Moving helper', 'Fuel attendant'
    ]
  },
  {
    id: 'domestic',
    label: 'Domestic & Household',
    icon: 'Home',
    subcategories: [
      'House cleaner', 'Laundry worker', 'Gardener', 'Babysitter', 'Cook', 'House help', 'Errand runner'
    ]
  },
  {
    id: 'hospitality',
    label: 'Hospitality & Events',
    icon: 'Utensils',
    subcategories: [
      'Waiter/Waitress', 'Bartender', 'Event setup crew', 'Catering assistant', 'Dishwasher', 'Street food vendor', 'Event security', 'Usher'
    ]
  },
  {
    id: 'retail',
    label: 'Retail & Market',
    icon: 'ShoppingBag',
    subcategories: [
      'Shop assistant', 'Market vendor', 'Hawker', 'Inventory helper', 'Cashier', 'Sales promoter'
    ]
  },
  {
    id: 'agriculture',
    label: 'Agriculture & Outdoor',
    icon: 'Sprout',
    subcategories: [
      'Farm labourer', 'Irrigation worker', 'Livestock caretaker', 'Fisherman', 'Forestry worker', 'Charcoal collection'
    ]
  },
  {
    id: 'skilled_trades',
    label: 'Skilled Trade Gigs',
    icon: 'Wrench',
    subcategories: [
      'Phone repair (Fundi)', 'Tailor', 'Shoe repairer', 'Mechanic', 'Hairdresser/Barber', 'Makeup artist', 'Photographer'
    ]
  },
  {
    id: 'digital',
    label: 'Digital & Online',
    icon: 'Laptop',
    subcategories: [
      'Freelance writer', 'Graphic designer', 'Social media manager', 'Data entry', 'Virtual assistant', 'Transcriptionist', 'Online tutor', 'Web developer', 'Video editor'
    ]
  },
  {
    id: 'creative',
    label: 'Creative & Entertainment',
    icon: 'Music',
    subcategories: [
      'Music performer', 'DJ', 'MC/Host', 'Dancer', 'Actor', 'Content creator'
    ]
  },
  {
    id: 'care',
    label: 'Care & Support',
    icon: 'HeartPulse',
    subcategories: [
      'Caregiver', 'Community health assistant', 'Volunteer', 'Personal assistant'
    ]
  },
  {
    id: 'security',
    label: 'Security & Protection',
    icon: 'Shield',
    subcategories: [
      'Security guard', 'Bouncer', 'Night watchman', 'Event security'
    ]
  },
  {
    id: 'cleaning',
    label: 'Cleaning & Maintenance',
    icon: 'Brush',
    subcategories: [
      'Office cleaner', 'Street cleaner', 'Car washer', 'Waste collector', 'Pest control'
    ]
  },
  {
    id: 'micro_gigs',
    label: 'Informal & Micro-Gigs',
    icon: 'Zap',
    subcategories: [
      'Queue standing', 'Mobile money assistant', 'Airtime vendor', 'Betting shop attendant', 'Scrap collector'
    ]
  },
  {
    id: 'logistics',
    label: 'Logistics & Warehouse',
    icon: 'Package',
    subcategories: [
      'Picker/Packer', 'Warehouse assistant', 'Forklift operator', 'Dispatch assistant'
    ]
  }
];

export const ALL_SUBCATEGORIES = GIG_CATEGORIES.flatMap(c => c.subcategories);
