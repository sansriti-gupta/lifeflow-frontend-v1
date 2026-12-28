// LifeFlow - localStorage seed / data helpers


export function initializeData() {

  if (
    localStorage.getItem(
      'lifeflow_initialized'
    )
  ) {
    return;
  }


  const bloodStock = [

    {
      group: 'A+',
      units: 10,
      status: 'Sufficient'
    },

    {
      group: 'A-',
      units: 5,
      status: 'Sufficient'
    },

    {
      group: 'B+',
      units: 8,
      status: 'Sufficient'
    },

    {
      group: 'B-',
      units: 3,
      status: 'Low'
    },

    {
      group: 'O+',
      units: 15,
      status: 'Sufficient'
    },

    {
      group: 'O-',
      units: 4,
      status: 'Low'
    },

    {
      group: 'AB+',
      units: 6,
      status: 'Sufficient'
    },

    {
      group: 'AB-',
      units: 2,
      status: 'Critical'
    }

  ];


  localStorage.setItem(
    'blood_stock',
    JSON.stringify(bloodStock)
  );


  const centers = [

    {
      id: 'DC001',
      name: 'City Blood Bank',
      address:
        '123 Main Street, Central Hospital Complex',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110001',
      phone: '011-23456789',
      open: '08:00',
      close: '20:00',
      lat: 28.6139,
      lng: 77.2090
    },

    {
      id: 'DC002',
      name: 'Red Cross Blood Center',
      address:
        '45 Park Avenue, Health District',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      phone: '022-23456789',
      open: '09:00',
      close: '18:00',
      lat: 19.0760,
      lng: 72.8777
    },

    {
      id: 'DC003',
      name: 'LifeLine Donation Center',
      address:
        '78 MG Road, Medical Zone',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560001',
      phone: '080-23456789',
      open: '08:30',
      close: '19:30',
      lat: 12.9716,
      lng: 77.5946
    },

    {
      id: 'DC004',
      name: 'Unity Blood Bank',
      address:
        '12 Hospital Lane, Health Area',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600001',
      phone: '044-23456789',
      open: '07:00',
      close: '21:00',
      lat: 13.0827,
      lng: 80.2707
    },

    {
      id: 'DC005',
      name: 'Hope Blood Center',
      address:
        '56 Civil Lines, Medical Complex',
      city: 'Kolkata',
      state: 'West Bengal',
      pincode: '700001',
      phone: '033-23456789',
      open: '08:00',
      close: '20:00',
      lat: 22.5726,
      lng: 88.3639
    }

  ];


  localStorage.setItem(
    'donation_centers',
    JSON.stringify(centers)
  );


  const camps = [

    {
      id: 'CAMP001',
      name: 'World Blood Donor Day Camp',
      location:
        'Community Center, Sector 15, Noida',
      date: '2026-06-25',
      time: '09:00',
      organizer: 'Red Cross Society',
      contact: '9876543210',
      status: 'Upcoming'
    },

    {
      id: 'CAMP002',
      name: 'Youth Blood Donation Drive',
      location:
        'University Auditorium, Delhi University',
      date: '2026-07-01',
      time: '10:00',
      organizer:
        'Youth Health Foundation',
      contact: '9876543211',
      status: 'Upcoming'
    },

    {
      id: 'CAMP003',
      name: 'Corporate Blood Donation Camp',
      location:
        'Tech Park, Whitefield, Bangalore',
      date: '2026-07-10',
      time: '08:00',
      organizer:
        'Infosys Foundation',
      contact: '9876543212',
      status: 'Upcoming'
    }

  ];


  localStorage.setItem(
    'blood_camps',
    JSON.stringify(camps)
  );


  localStorage.setItem(
    'donors',
    JSON.stringify([])
  );

  localStorage.setItem(
    'hospitals',
    JSON.stringify([])
  );

  localStorage.setItem(
    'donations',
    JSON.stringify([])
  );

  localStorage.setItem(
    'blood_requests',
    JSON.stringify([])
  );

  localStorage.setItem(
    'notifications',
    JSON.stringify([])
  );

  localStorage.setItem(
    'camp_registrations',
    JSON.stringify([])
  );


  const admins = [

    {
      id: 1,
      username: 'admin',
      password: 'admin123',
      name: 'System Administrator',
      email: 'admin@lifeflow.com'
    }

  ];


  localStorage.setItem(
    'admins',
    JSON.stringify(admins)
  );


  const staff = [

    {
      id: 'STAFF001',
      name: 'Dr. Priya Sharma',
      email: 'priya@lifeflow.com',
      phone: '9876543201',
      role: 'Medical Officer',
      password: 'staff123',
      city: 'New Delhi',
      status: 'Active'
    },

    {
      id: 'STAFF002',
      name: 'Rajesh Kumar',
      email: 'rajesh@lifeflow.com',
      phone: '9876543202',
      role: 'Lab Technician',
      password: 'staff123',
      city: 'Mumbai',
      status: 'Active'
    }

  ];


  localStorage.setItem(
    'staff',
    JSON.stringify(staff)
  );


  localStorage.setItem(
    'lifeflow_initialized',
    'true'
  );

}


// =====================================================
// GET DATA
// =====================================================

export function getData(key) {

  return JSON.parse(
    localStorage.getItem(key) || '[]'
  );

}


// =====================================================
// SET DATA
// =====================================================

export function setData(key, data) {

  localStorage.setItem(
    key,
    JSON.stringify(data)
  );

}


// =====================================================
// GENERATE ID
// =====================================================

export function generateId(prefix) {

  return (
    prefix +
    Date.now().toString().slice(-5) +
    Math.floor(
      Math.random() * 100
    )
  );

}


// =====================================================
// FORMAT DATE
// =====================================================

export function formatDate(dateStr) {

  if (!dateStr) {
    return '';
  }


  const date =
    new Date(dateStr);


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return '';
  }


  return date.toLocaleDateString(
    'en-IN',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }
  );

}


// =====================================================
// FORMAT DATE TIME
// =====================================================

export function formatDateTime(dateStr) {

  if (!dateStr) {
    return '';
  }


  const date =
    new Date(dateStr);


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return '';
  }


  return (

    date.toLocaleDateString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    )

    +

    ', '

    +

    date.toLocaleTimeString(
      'en-IN',
      {
        hour: '2-digit',
        minute: '2-digit'
      }
    )

  );

}


// =====================================================
// CALCULATE AGE
// =====================================================

export function calculateAge(dob) {

  if (!dob) {
    return 0;
  }


  const birth =
    new Date(dob);

  const today =
    new Date();


  let age =
    today.getFullYear() -
    birth.getFullYear();


  const m =
    today.getMonth() -
    birth.getMonth();


  if (
    m < 0 ||
    (
      m === 0 &&
      today.getDate() <
      birth.getDate()
    )
  ) {

    age--;

  }


  return age;

}


// =====================================================
// CHECK DONATION ELIGIBILITY
// =====================================================

export function checkEligibility(
  donor
) {

  // -----------------------------------------------
  // AGE
  // -----------------------------------------------

  const age =
    calculateAge(
      donor.dob
    );


  if (age < 18) {

    return {
      eligible: false,
      reason: 'Age must be 18+'
    };

  }


  if (age > 65) {

    return {
      eligible: false,
      reason:
        'Age must be under 65'
    };

  }


  // -----------------------------------------------
  // WEIGHT
  // -----------------------------------------------

  const weight =
    Number(donor.weight) || 0;


  if (weight < 50) {

    return {
      eligible: false,
      reason:
        'Weight must be 50kg+'
    };

  }


  // -----------------------------------------------
  // NEVER DONATED
  // -----------------------------------------------

  if (
    !donor.lastDonation ||
    donor.lastDonation === 'never' ||
    donor.lastDonation === 'Never'
  ) {

    return {
      eligible: true,
      reason:
        'You are eligible to donate blood!'
    };

  }


  // -----------------------------------------------
  // LAST DONATION DATE
  // -----------------------------------------------

  const last =
    new Date(
      donor.lastDonation
    );


  if (
    Number.isNaN(
      last.getTime()
    )
  ) {

    return {
      eligible: true,
      reason:
        'You are eligible to donate blood!'
    };

  }


  // -----------------------------------------------
  // DAYS SINCE LAST DONATION
  // -----------------------------------------------

  const today =
    new Date();


  const diff =
    Math.floor(
      (
        today.getTime() -
        last.getTime()
      ) /
      (1000 * 60 * 60 * 24)
    );


  // -----------------------------------------------
  // 90 DAYS RULE
  // -----------------------------------------------

  if (diff < 90) {

    return {

      eligible: false,

      reason:
        `Wait ${90 - diff} more days`

    };

  }


  // -----------------------------------------------
  // ELIGIBLE
  // -----------------------------------------------

  return {

    eligible: true,

    reason:
      'You are eligible to donate blood!'

  };

}


// =====================================================
// UPDATE BLOOD STOCK
// =====================================================

export function updateBloodStock(
  bloodGroup,
  units,
  action
) {

  const stock =
    getData(
      'blood_stock'
    );


  const item =
    stock.find(
      (s) =>
        s.group === bloodGroup
    );


  if (item) {

    if (action === 'add') {

      item.units += units;

    } else {

      item.units =
        Math.max(
          0,
          item.units - units
        );

    }


    item.status =
      item.units <= 2
        ? 'Critical'
        : item.units <= 5
        ? 'Low'
        : 'Sufficient';


    setData(
      'blood_stock',
      stock
    );

  }

}


// =====================================================
// ADD NOTIFICATION
// =====================================================

export function addNotification(
  title,
  message,
  type,
  targetRole
) {

  const notifications =
    getData(
      'notifications'
    );


  notifications.unshift({

    id: Date.now(),

    title,

    message,

    type,

    targetRole,

    isRead: false,

    createdAt:
      new Date().toISOString()

  });


  setData(
    'notifications',
    notifications
  );

}


// =====================================================
// GET UNREAD COUNT
// =====================================================

export function getUnreadCount(
  role
) {

  const notifications =
    getData(
      'notifications'
    );


  return notifications.filter(

    (n) =>

      (
        n.targetRole === role ||
        n.targetRole === 'all'
      )

      &&

      !n.isRead

  ).length;

}