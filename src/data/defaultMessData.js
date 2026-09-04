// Default Mess Room & Bed Configurations
// 3-Bed Rooms: 3 rooms @ ৳800 per bed (9 beds)
// 2-Bed Rooms: 6 rooms @ ৳1000 per bed (12 beds)
// 1-Bed Rooms: 1 room @ ৳1200 per bed (1 bed)
// Total 10 Rooms, 22 Beds

export const INITIAL_ROOMS = [
  // 3-Bed Rooms
  {
    id: 'room-101',
    number: '101',
    type: '3-Bed',
    capacity: 3,
    ratePerBed: 800,
    floor: '1st Floor',
    description: '৩ জনের রুম (প্রতি বেড ৳৮০০)'
  },
  {
    id: 'room-102',
    number: '102',
    type: '3-Bed',
    capacity: 3,
    ratePerBed: 800,
    floor: '1st Floor',
    description: '৩ জনের রুম (প্রতি বেড ৳৮০০)'
  },
  {
    id: 'room-103',
    number: '103',
    type: '3-Bed',
    capacity: 3,
    ratePerBed: 800,
    floor: '1st Floor',
    description: '৩ জনের রুম (প্রতি বেড ৳৮০০)'
  },

  // 2-Bed Rooms
  {
    id: 'room-201',
    number: '201',
    type: '2-Bed',
    capacity: 2,
    ratePerBed: 1000,
    floor: '2nd Floor',
    description: '২ জনের রুম (প্রতি বেড ৳১,০০০)'
  },
  {
    id: 'room-202',
    number: '202',
    type: '2-Bed',
    capacity: 2,
    ratePerBed: 1000,
    floor: '2nd Floor',
    description: '২ জনের রুম (প্রতি বেড ৳১,০০০)'
  },
  {
    id: 'room-203',
    number: '203',
    type: '2-Bed',
    capacity: 2,
    ratePerBed: 1000,
    floor: '2nd Floor',
    description: '২ জনের রুম (প্রতি বেড ৳১,০০০)'
  },
  {
    id: 'room-204',
    number: '204',
    type: '2-Bed',
    capacity: 2,
    ratePerBed: 1000,
    floor: '2nd Floor',
    description: '২ জনের রুম (প্রতি বেড ৳১,০০০)'
  },
  {
    id: 'room-205',
    number: '205',
    type: '2-Bed',
    capacity: 2,
    ratePerBed: 1000,
    floor: '2nd Floor',
    description: '২ জনের রুম (প্রতি বেড ৳১,০০০)'
  },
  {
    id: 'room-206',
    number: '206',
    type: '2-Bed',
    capacity: 2,
    ratePerBed: 1000,
    floor: '2nd Floor',
    description: '২ জনের রুম (প্রতি বেড ৳১,০০০)'
  },

  // 1-Bed Room
  {
    id: 'room-301',
    number: '301',
    type: '1-Bed (Single)',
    capacity: 1,
    ratePerBed: 1200,
    floor: '3rd Floor',
    description: 'সিঙ্গেল রুম (৳১,২০০)'
  }
];

// Clean initial state (All demo data removed)
export const DEMO_BOARDERS = [];
