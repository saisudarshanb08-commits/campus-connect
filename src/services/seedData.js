// Realistic preloaded campus seed data:
// - 8 Lost items (L-101 to L-108)
// - 8 Found items (F-201 to F-208)
// - Includes 3 high-scoring matching pairs (80-100%) + 2 pending claims + recovered history for analytics

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

export function getSeedReports() {
  return [
    // === HIGH-SCORING MATCH PAIR 1: Milton Blue Water Bottle (95%+) ===
    {
      id: 'L-101',
      type: 'Lost',
      itemName: 'Milton Blue Bottle',
      category: 'Water Bottles & Tiffins',
      colour: 'Blue',
      location: 'Main Library',
      date: daysAgo(1),
      description:
        '1-litre insulated steel bottle left near the 2nd floor quiet study desks after evening prep.',
      imageUrl: '',
      status: 'Potential Match',
      reportedBy: 'Aarav Sharma',
      reporterId: '1BM25AD001',
      reporterEmail: 'aarav.ad25@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 1.2).toISOString(),
    },
    {
      id: 'F-201',
      type: 'Found',
      itemName: 'Water Bottle',
      category: 'Water Bottles & Tiffins',
      colour: 'Blue',
      location: 'Main Library',
      date: daysAgo(1),
      description:
        'Blue insulated water bottle found on reading table #14 at Main Library closing time.',
      imageUrl: '',
      status: 'Potential Match',
      reportedBy: 'Library Desk Staff',
      reporterId: 'STAFF-LIB-04',
      reporterEmail: 'library@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 1.0).toISOString(),
    },

    // === HIGH-SCORING MATCH PAIR 2: Sony WH-1000XM5 Headphones (95%+) ===
    {
      id: 'L-102',
      type: 'Lost',
      itemName: 'Sony Black Wireless Headphones',
      category: 'Electronics & Accessories',
      colour: 'Black',
      location: 'CSE / AI-DS Block',
      date: daysAgo(2),
      description:
        'Over-ear noise cancelling headphones misplaced in Seminar Hall 302 after the AI workshop.',
      imageUrl: '',
      status: 'Claim Pending',
      reportedBy: 'Diya Menon',
      reporterId: '1BM25CS042',
      reporterEmail: 'diya.cs25@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 2.3).toISOString(),
    },
    {
      id: 'F-202',
      type: 'Found',
      itemName: 'Black Sony Headphones',
      category: 'Electronics & Accessories',
      colour: 'Black',
      location: 'CSE / AI-DS Block',
      date: daysAgo(2),
      description:
        'Found black over-ear wireless headphones in a soft grey pouch inside Seminar Hall 302.',
      imageUrl: '',
      status: 'Claim Pending',
      reportedBy: 'Dr. Meera Nair',
      reporterId: 'FAC-CSE-014',
      reporterEmail: 'meera.nair@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 2.1).toISOString(),
    },

    // === HIGH-SCORING MATCH PAIR 3: Student ID Card (90%+) ===
    {
      id: 'L-103',
      type: 'Lost',
      itemName: 'BMS College Student ID Card',
      category: 'ID Cards & Documents',
      colour: 'Navy',
      location: 'Canteen / Food Court',
      date: daysAgo(0),
      description:
        'Student ID card with navy lanyard dropped near the South Indian counter during lunch break.',
      imageUrl: '',
      status: 'Potential Match',
      reportedBy: 'Rohan Verma',
      reporterId: '1BM25EC019',
      reporterEmail: 'rohan.ec25@campus.edu',
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    },
    {
      id: 'F-203',
      type: 'Found',
      itemName: 'College ID Card Lanyard',
      category: 'ID Cards & Documents',
      colour: 'Navy',
      location: 'Canteen / Food Court',
      date: daysAgo(0),
      description:
        'Found a student ID card on a navy blue lanyard near the canteen billing counter.',
      imageUrl: '',
      status: 'Potential Match',
      reportedBy: 'Karthik Rao',
      reporterId: '1BM24ME088',
      reporterEmail: 'karthik.me24@campus.edu',
      createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    },

    // === ADDITIONAL LOST ITEMS (L-104 to L-108) ===
    {
      id: 'L-104',
      type: 'Lost',
      itemName: 'Casio Scientific Calculator fx-991EX',
      category: 'Electronics & Accessories',
      colour: 'Black',
      location: 'Mechanical Block',
      date: daysAgo(4),
      description:
        'Black Casio ClassWiz calculator left in Drawing Hall 105 after morning lab.',
      imageUrl: '',
      status: 'Claim Pending',
      reportedBy: 'Siddharth Joshi',
      reporterId: '1BM25ME031',
      reporterEmail: 'siddharth.me25@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      id: 'L-105',
      type: 'Lost',
      itemName: 'Brown Leather Bi-fold Wallet',
      category: 'Wallets & Bags',
      colour: 'Brown',
      location: 'Auditorium',
      date: daysAgo(3),
      description:
        'Lost near row G in the main auditorium during the orientation guest lecture.',
      imageUrl: '',
      status: 'Open',
      reportedBy: 'Ananya Iyer',
      reporterId: '1BM25IS012',
      reporterEmail: 'ananya.is25@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'L-106',
      type: 'Lost',
      itemName: 'Two-Wheeler Keychain & Hostel Key',
      category: 'Keys',
      colour: 'Silver',
      location: 'Sports Complex',
      date: daysAgo(5),
      description:
        'Set of 2 keys with a silver metal ring dropped near the badminton courts.',
      imageUrl: '',
      status: 'Open',
      reportedBy: 'Vikram Aditya',
      reporterId: '1BM24CS105',
      reporterEmail: 'vikram.cs24@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: 'L-107',
      type: 'Lost',
      itemName: 'Data Structures & Algorithms Textbook',
      category: 'Books & Stationery',
      colour: 'Red',
      location: 'Main Library',
      date: daysAgo(8),
      description:
        'Hardcover textbook with sticky notes inside, left near the photocopying kiosk.',
      imageUrl: '',
      status: 'Recovered',
      reportedBy: 'Neha Kulkarni',
      reporterId: '1BM25AD027',
      reporterEmail: 'neha.ad25@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    },
    {
      id: 'L-108',
      type: 'Lost',
      itemName: 'Dell 65W USB-C Laptop Charger',
      category: 'Electronics & Accessories',
      colour: 'Black',
      location: 'CSE / AI-DS Block',
      date: daysAgo(6),
      description:
        'USB-C laptop adapter unplugged from wall socket in AI Lab 2.',
      imageUrl: '',
      status: 'Open',
      reportedBy: 'Pranav Hegde',
      reporterId: '1BM25AD055',
      reporterEmail: 'pranav.ad25@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    },

    // === ADDITIONAL FOUND ITEMS (F-204 to F-208) ===
    {
      id: 'F-204',
      type: 'Found',
      itemName: 'Casio ClassWiz Calculator',
      category: 'Electronics & Accessories',
      colour: 'Black',
      location: 'Mechanical Block',
      date: daysAgo(4),
      description:
        'Scientific calculator handed over by lab attendant from Drawing Hall 105.',
      imageUrl: '',
      status: 'Claim Pending',
      reportedBy: 'Mech Lab Attendant',
      reporterId: 'STAFF-ME-02',
      reporterEmail: 'mech.lab@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 3.8).toISOString(),
    },
    {
      id: 'F-205',
      type: 'Found',
      itemName: 'Red Spiral Notebook & Pen Pouch',
      category: 'Books & Stationery',
      colour: 'Red',
      location: 'Main Library',
      date: daysAgo(7),
      description:
        'Red notebook with a transparent zipper pouch found at reading room desk 8.',
      imageUrl: '',
      status: 'Recovered',
      reportedBy: 'Library Desk Staff',
      reporterId: 'STAFF-LIB-04',
      reporterEmail: 'library@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    },
    {
      id: 'F-206',
      type: 'Found',
      itemName: 'Stainless Steel Lunch Box',
      category: 'Water Bottles & Tiffins',
      colour: 'Silver',
      location: 'Canteen / Food Court',
      date: daysAgo(2),
      description:
        'Two-tier steel tiffin carrier left on the outdoor seating bench.',
      imageUrl: '',
      status: 'Open',
      reportedBy: 'Canteen Supervisor',
      reporterId: 'STAFF-CAN-01',
      reporterEmail: 'canteen@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'F-207',
      type: 'Found',
      itemName: 'Umbrella (Foldable Green)',
      category: 'Other',
      colour: 'Green',
      location: 'Admin Block',
      date: daysAgo(3),
      description:
        'Compact green folding umbrella left in the umbrella stand outside Registrar office.',
      imageUrl: '',
      status: 'Open',
      reportedBy: 'Rajesh Kulkarni',
      reporterId: 'ADM-SEC-002',
      reporterEmail: 'security.admin@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'F-208',
      type: 'Found',
      itemName: 'Yellow Gym Duffel Bag',
      category: 'Wallets & Bags',
      colour: 'Yellow',
      location: 'Sports Complex',
      date: daysAgo(1),
      description:
        'Small yellow sports bag found near locker room bench #3.',
      imageUrl: '',
      status: 'Open',
      reportedBy: 'Sports Coach',
      reporterId: 'STAFF-SPT-01',
      reporterEmail: 'sports@campus.edu',
      createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
  ];
}

export function getSeedClaims() {
  return [
    {
      id: 'CLM-301',
      foundReportId: 'F-202',
      lostReportId: 'L-102',
      matchScore: 95,
      claimantName: 'Diya Menon',
      claimantCollegeId: '1BM25CS042',
      claimantEmail: 'diya.cs25@campus.edu',
      verificationProof:
        'There is a tiny white cat sticker inside the right earcup hinge, and the soft grey pouch has a frayed zipper pull with a blue thread tied to it.',
      status: 'Pending',
      rejectionReason: '',
      createdAt: new Date(Date.now() - 86400000 * 1.5).toISOString(),
    },
    {
      id: 'CLM-302',
      foundReportId: 'F-204',
      lostReportId: 'L-104',
      matchScore: 92,
      claimantName: 'Siddharth Joshi',
      claimantCollegeId: '1BM25ME031',
      claimantEmail: 'siddharth.me25@campus.edu',
      verificationProof:
        'My initials "S.J." are scratched lightly on the back battery cover, and there is a small crack on the top-left corner of the slide-on protective lid.',
      status: 'Pending',
      rejectionReason: '',
      createdAt: new Date(Date.now() - 86400000 * 1.1).toISOString(),
    },
  ];
}
