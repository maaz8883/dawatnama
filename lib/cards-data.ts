// Generated from the licensed card collection by scripts/buildcards.py and scripts/cards-catalog.js. Edit those, not this file.
export type CardGroup = "wedding" | "to-be" | "aqiqah" | "bismillah" | "dua" | "gathering" | "birthday" | "anniversary";
export type CardSample = {
  layout: "events" | "person";
  wording: "muslim"; nameA: string; nameB: string; hosts: string; familyA: string; familyB: string; message: string;
  parents?: string; dada?: string; nana?: string; born?: { date: string; time: string; weight: string };
  minEvents?: number; maxEvents?: number;
  events: { name: string; date: string; time: string; venue: string }[];
};
/** `sample`: the card takes the customer's own names, families and functions; these are its starting values. */
/** `thumb`: a small copy of the poster for lists (scripts/card-thumbs.py). */
export type CardRow = { slug: string; name: string; occasion: string; group: CardGroup; poster: string; thumb?: string; sample?: CardSample };
export const CARD_ROWS: CardRow[] = [
 {
  "slug": "aaina",
  "name": "Aaina",
  "occasion": "Bride to be",
  "group": "to-be",
  "poster": "/cards/aaina/img/poster.webp",
  "thumb": "/brand/card-thumbs/aaina.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Hira Javed",
   "nameB": "",
   "hosts": "The Javed Family",
   "familyA": "",
   "familyB": "",
   "message": "Daughter of Mr & Mrs Javed Iqbal",
   "parents": "Mr & Mrs Javed Iqbal",
   "dada": "Mr & Mrs Iqbal Hussain",
   "nana": "Mr & Mrs Tariq Cheema",
   "events": [
    {
     "name": "Bride to Be",
     "date": "2027-01-09",
     "time": "6:00 PM",
     "venue": "Iqbal House, Faisalabad"
    }
   ]
  }
 },
 {
  "slug": "aarti",
  "name": "Aarti",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/aarti/img/poster.webp",
  "thumb": "/brand/card-thumbs/aarti.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Pooja",
   "nameB": "Rahul",
   "hosts": "With the blessings of our families",
   "familyA": "Mr & Mrs Ramesh Kumar",
   "familyB": "Mr & Mrs Mahesh Lal",
   "message": "",
   "events": [
    {
     "name": "Mehndi & Sangeet",
     "date": "2026-12-09",
     "time": "7:00 PM",
     "venue": "Shri Swaminarayan Mandir, Karachi"
    },
    {
     "name": "Shaadi & Phere",
     "date": "2026-12-11",
     "time": "6:00 PM",
     "venue": "Shri Swaminarayan Mandir, Karachi"
    },
    {
     "name": "Reception",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Shri Swaminarayan Mandir, Karachi"
    }
   ]
  }
 },
 {
  "slug": "ameen",
  "name": "Ameen",
  "occasion": "Ameen",
  "group": "gathering",
  "poster": "/cards/ameen/img/poster.webp",
  "thumb": "/brand/card-thumbs/ameen.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Fatima Zahra",
   "nameB": "",
   "hosts": "Mr & Mrs Kamran Ali",
   "familyA": "Mr & Mrs Kamran Ali",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Ameen",
     "date": "2026-12-19",
     "time": "5:00 PM",
     "venue": "Ali Residence, Islamabad"
    }
   ]
  }
 },
 {
  "slug": "angoothi",
  "name": "Angoothi",
  "occasion": "Mangni",
  "group": "wedding",
  "poster": "/cards/angoothi/img/poster.webp",
  "thumb": "/brand/card-thumbs/angoothi.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Zara",
   "nameB": "Ahmed",
   "hosts": "The Malik & Sheikh Families",
   "familyA": "Mr & Mrs Imran Malik",
   "familyB": "Mr & Mrs Khalid Sheikh",
   "message": "",
   "events": [
    {
     "name": "Mangni",
     "date": "2026-12-19",
     "time": "7:00 PM",
     "venue": "Pearl Continental, Karachi"
    },
    {
     "name": "Dinner",
     "date": "2026-12-19",
     "time": "9:00 PM",
     "venue": "Garden Terrace, PC Karachi"
    }
   ]
  }
 },
 {
  "slug": "aqeeqah",
  "name": "Aqeeqah",
  "occasion": "Aqeeqah",
  "group": "aqiqah",
  "poster": "/cards/aqeeqah/img/poster.webp",
  "thumb": "/brand/card-thumbs/aqeeqah.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Muhammad Hadi",
   "nameB": "",
   "hosts": "Mr & Mrs Usman Tariq",
   "familyA": "Mr & Mrs Usman Tariq",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Aqeeqah",
     "date": "2026-12-13",
     "time": "1:00 PM",
     "venue": "Tariq House, Rawalpindi"
    }
   ]
  }
 },
 {
  "slug": "badal",
  "name": "Badal",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/badal/img/poster.webp",
  "thumb": "/brand/card-thumbs/badal.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Hamza",
   "nameB": "",
   "hosts": "The Memon & Shah Families",
   "familyA": "",
   "familyB": "",
   "message": "Named after Sayyiduna Hamza (RA), the brave uncle of the Prophet ﷺ.",
   "parents": "Danish & Rabia",
   "dada": "Mr & Mrs Yousuf Memon",
   "nana": "Mr & Mrs Ghulam Shah",
   "born": {
    "date": "19 Dec",
    "time": "5:20 pm",
    "weight": "3.5 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-25",
     "time": "1:00 PM",
     "venue": "Memon House, Hyderabad"
    }
   ]
  }
 },
 {
  "slug": "bagh",
  "name": "Bagh",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/bagh/img/poster.webp",
  "thumb": "/brand/card-thumbs/bagh.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Fatima",
   "nameB": "",
   "hosts": "The Qureshi & Gillani Families",
   "familyA": "",
   "familyB": "",
   "message": "Named after Sayyida Fatima (RA), the beloved daughter of the Prophet ﷺ.",
   "parents": "Asad & Iqra",
   "dada": "Mr & Mrs Rashid Qureshi",
   "nana": "Mr & Mrs Nadeem Gillani",
   "born": {
    "date": "22 Dec",
    "time": "9:30 am",
    "weight": "3.0 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-28",
     "time": "12:30 PM",
     "venue": "Qureshi Garden House, Multan"
    }
   ]
  }
 },
 {
  "slug": "bangles",
  "name": "Chooriyan",
  "occasion": "Mayun · Dholki · Mehndi",
  "group": "wedding",
  "poster": "/cards/bangles/poster.webp",
  "thumb": "/brand/card-thumbs/bangles.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Mahira",
   "nameB": "Saad",
   "hosts": "The Qureshi and Malik families",
   "familyA": "Mr & Mrs Kamran Qureshi",
   "familyB": "Mr & Mrs Tariq Malik",
   "message": "",
   "minEvents": 3,
   "maxEvents": 3,
   "events": [
    {
     "name": "Mayun",
     "date": "2026-12-04",
     "time": "4:00 PM",
     "venue": "Qureshi House, DHA Phase 5, Lahore"
    },
    {
     "name": "Dholki",
     "date": "2026-12-05",
     "time": "8:00 PM",
     "venue": "Qureshi House, DHA Phase 5, Lahore"
    },
    {
     "name": "Mehndi",
     "date": "2026-12-06",
     "time": "8:00 PM",
     "venue": "Rangeen Lawn, Main Boulevard, Gulberg III, Lahore"
    }
   ]
  }
 },
 {
  "slug": "bhangra",
  "name": "Bhangra",
  "occasion": "Groom to be",
  "group": "to-be",
  "poster": "/cards/bhangra/img/poster.webp",
  "thumb": "/brand/card-thumbs/bhangra.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Umar Farooq",
   "nameB": "",
   "hosts": "The Farooq Family",
   "familyA": "",
   "familyB": "",
   "message": "Son of Mr & Mrs Farooq Ahmed",
   "parents": "Mr & Mrs Farooq Ahmed",
   "dada": "Mr & Mrs Rasheed Ahmed",
   "nana": "Mr & Mrs Akram Bajwa",
   "events": [
    {
     "name": "Groom to Be",
     "date": "2027-01-07",
     "time": "9:00 PM",
     "venue": "Farooq Farmhouse, Faisalabad"
    }
   ]
  }
 },
 {
  "slug": "cake",
  "name": "Cake",
  "occasion": "Birthday Party",
  "group": "birthday",
  "poster": "/cards/cake/img/poster.webp",
  "thumb": "/brand/card-thumbs/cake.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ayaan turns 5",
   "nameB": "",
   "hosts": "Mr & Mrs Faraz Ahmed",
   "familyA": "Mr & Mrs Faraz Ahmed",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Birthday Party",
     "date": "2026-12-26",
     "time": "4:00 PM",
     "venue": "Fun Factory, Karachi"
    }
   ]
  }
 },
 {
  "slug": "chadar",
  "name": "Chadar",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/chadar/img/poster.webp",
  "thumb": "/brand/card-thumbs/chadar.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Yusuf",
   "nameB": "",
   "hosts": "The Chaudhry & Bajwa Families",
   "familyA": "",
   "familyB": "",
   "message": "Named after Prophet Yusuf (AS), known for his beauty and patience.",
   "parents": "Haris & Ayesha",
   "dada": "Mr & Mrs Shahid Chaudhry",
   "nana": "Mr & Mrs Akram Bajwa",
   "born": {
    "date": "30 Nov",
    "time": "7:50 pm",
    "weight": "3.6 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-06",
     "time": "1:00 PM",
     "venue": "Chaudhry House, Faisalabad"
    }
   ]
  }
 },
 {
  "slug": "chand-tara",
  "name": "Chand Tara",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/chand-tara/img/poster.webp",
  "thumb": "/brand/card-thumbs/chand-tara.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Muhammad Hadi",
   "nameB": "",
   "hosts": "The Malik & Butt Families",
   "familyA": "",
   "familyB": "",
   "message": "Al Hadi, one who guides, a quality from the names of Allah.",
   "parents": "Usman & Hira",
   "dada": "Mr & Mrs Javed Malik",
   "nana": "Mr & Mrs Arif Butt",
   "born": {
    "date": "3 Jan",
    "time": "11:40 pm",
    "weight": "3.4 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2027-01-09",
     "time": "1:00 PM",
     "venue": "Malik House, Lahore"
    }
   ]
  }
 },
 {
  "slug": "chandni",
  "name": "Chandni",
  "occasion": "Mehfil-e-Bismillah",
  "group": "bismillah",
  "poster": "/cards/chandni/img/poster.webp",
  "thumb": "/brand/card-thumbs/chandni.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Usman Abbasi",
   "nameB": "",
   "hosts": "The Abbasi Family",
   "familyA": "",
   "familyB": "",
   "message": "Son of Mr & Mrs Tahir Abbasi",
   "parents": "Mr & Mrs Tahir Abbasi",
   "dada": "Mr & Mrs Zafar Abbasi",
   "nana": "Mr & Mrs Sajid Raja",
   "events": [
    {
     "name": "Mehfil-e-Bismillah",
     "date": "2027-01-09",
     "time": "7:00 PM",
     "venue": "Abbasi House, Islamabad"
    }
   ]
  }
 },
 {
  "slug": "chunri",
  "name": "Chunri",
  "occasion": "Bride to be",
  "group": "to-be",
  "poster": "/cards/chunri/img/poster.webp",
  "thumb": "/brand/card-thumbs/chunri.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Laiba Rehman",
   "nameB": "",
   "hosts": "The Rehman Family",
   "familyA": "",
   "familyB": "",
   "message": "Daughter of Mr & Mrs Abdul Rehman",
   "parents": "Mr & Mrs Abdul Rehman",
   "dada": "Mr & Mrs Habib Rehman",
   "nana": "Mr & Mrs Nasir Achakzai",
   "events": [
    {
     "name": "Bride to Be",
     "date": "2027-01-16",
     "time": "6:00 PM",
     "venue": "Rehman House, Karachi"
    }
   ]
  }
 },
 {
  "slug": "dastak",
  "name": "Dastak",
  "occasion": "Baraat",
  "group": "wedding",
  "poster": "/cards/dastak/img/poster.webp",
  "thumb": "/brand/card-thumbs/dastak.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Mahnoor",
   "nameB": "Arsalan",
   "hosts": "The Qureshi & Mirza Families",
   "familyA": "Mr & Mrs Tariq Qureshi",
   "familyB": "Mr & Mrs Naveed Mirza",
   "message": "",
   "events": [
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:00 PM",
     "venue": "Nishat Hotel, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "dawat",
  "name": "Dawat",
  "occasion": "Walima",
  "group": "wedding",
  "poster": "/cards/dawat/img/poster.webp",
  "thumb": "/brand/card-thumbs/dawat.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Zoya",
   "nameB": "Hamza",
   "hosts": "The Raza & Malik Families",
   "familyA": "Mr & Mrs Shahid Raza",
   "familyB": "Mr & Mrs Tahir Malik",
   "message": "",
   "events": [
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Serena Hotel, Islamabad"
    }
   ]
  }
 },
 {
  "slug": "doli",
  "name": "Doli",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/doli/img/poster.webp",
  "thumb": "/brand/card-thumbs/doli.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Sapna",
   "nameB": "Kishore",
   "hosts": "With the blessings of our families",
   "familyA": "Mr & Mrs Chander Kumar",
   "familyB": "Mr & Mrs Ram Chand",
   "message": "",
   "events": [
    {
     "name": "Mehndi & Sangeet",
     "date": "2026-12-09",
     "time": "7:00 PM",
     "venue": "Shri Varun Dev Mandir Lawn, Karachi"
    },
    {
     "name": "Shaadi & Phere",
     "date": "2026-12-11",
     "time": "6:00 PM",
     "venue": "Shri Varun Dev Mandir Lawn, Karachi"
    },
    {
     "name": "Reception",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Shri Varun Dev Mandir Lawn, Karachi"
    }
   ]
  }
 },
 {
  "slug": "drum-night",
  "name": "Dholki Raat",
  "occasion": "Dholki",
  "group": "wedding",
  "poster": "/cards/drum-night/poster.webp",
  "thumb": "/brand/card-thumbs/drum-night.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Sana",
   "nameB": "Fahad",
   "hosts": "The Siddiqui and Baig families",
   "familyA": "Mr & Mrs Arif Siddiqui",
   "familyB": "Mr & Mrs Naeem Baig",
   "message": "",
   "minEvents": 3,
   "maxEvents": 3,
   "events": [
    {
     "name": "Mayun",
     "date": "2026-11-24",
     "time": "5:00 PM",
     "venue": "Siddiqui House, North Nazimabad, Karachi"
    },
    {
     "name": "Dholki",
     "date": "2026-11-25",
     "time": "8:00 PM",
     "venue": "Siddiqui House, North Nazimabad, Karachi"
    },
    {
     "name": "Mehndi",
     "date": "2026-11-26",
     "time": "8:00 PM",
     "venue": "Rang Mahal Lawn, Gulshan-e-Iqbal, Karachi"
    }
   ]
  }
 },
 {
  "slug": "dulha-raja",
  "name": "Dulha Raja",
  "occasion": "Groom to be",
  "group": "to-be",
  "poster": "/cards/dulha-raja/img/poster.webp",
  "thumb": "/brand/card-thumbs/dulha-raja.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Ali Haider",
   "nameB": "",
   "hosts": "The Haider Family",
   "familyA": "",
   "familyB": "",
   "message": "Son of Mr & Mrs Zahid Haider",
   "parents": "Mr & Mrs Zahid Haider",
   "dada": "Mr & Mrs Sajjad Haider",
   "nana": "Mr & Mrs Naeem Butt",
   "events": [
    {
     "name": "Groom to Be",
     "date": "2026-12-17",
     "time": "8:00 PM",
     "venue": "Haider Haveli, Lahore"
    }
   ]
  }
 },
 {
  "slug": "emerald-seal",
  "name": "Emerald Seal",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/emerald-seal/img/poster.webp",
  "thumb": "/brand/card-thumbs/emerald-seal.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Mahnoor",
   "nameB": "Ali",
   "hosts": "The Shaikh & Mirza Families",
   "familyA": "Mr & Mrs Imran Shaikh",
   "familyB": "Mr & Mrs Faisal Mirza",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2027-01-15",
     "time": "3:30 PM",
     "venue": "Masjid-e-Tooba, Karachi"
    },
    {
     "name": "Baraat",
     "date": "2027-01-16",
     "time": "7:30 PM",
     "venue": "Karachi Gymkhana"
    },
    {
     "name": "Walima",
     "date": "2027-01-17",
     "time": "8:00 PM",
     "venue": "Mövenpick, Karachi"
    }
   ]
  }
 },
 {
  "slug": "fajr",
  "name": "Fajr",
  "occasion": "Baraat",
  "group": "wedding",
  "poster": "/cards/fajr/img/poster.webp",
  "thumb": "/brand/card-thumbs/fajr.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ayesha",
   "nameB": "Hamza",
   "hosts": "The Siddiqui & Qureshi families",
   "familyA": "Mr & Mrs Tariq Siddiqui",
   "familyB": "Mr & Mrs Naveed Qureshi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "4:00 PM",
     "venue": "Badshahi Mosque, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:30 PM",
     "venue": "Royal Palm, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "fanoos",
  "name": "Fanoos",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/fanoos/img/poster.webp",
  "thumb": "/brand/card-thumbs/fanoos.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Fatima",
   "nameB": "Abdullah",
   "hosts": "The Siddiqui & Farooqi Families",
   "familyA": "Mr & Mrs Ahmed Siddiqui",
   "familyB": "Mr & Mrs Bilal Farooqi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "2:30 PM",
     "venue": "Masjid Wazir Khan, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Royal Palm, Lahore"
    }
   ]
  }
 },
 {
  "slug": "gajra",
  "name": "Gajra",
  "occasion": "Bride to be",
  "group": "to-be",
  "poster": "/cards/gajra/img/poster.webp",
  "thumb": "/brand/card-thumbs/gajra.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Noor Fatima",
   "nameB": "",
   "hosts": "The Fatima Family",
   "familyA": "",
   "familyB": "",
   "message": "Daughter of Mr & Mrs Imran Ali",
   "parents": "Mr & Mrs Imran Ali",
   "dada": "Mr & Mrs Liaqat Ali",
   "nana": "Mr & Mrs Saeed Khan",
   "events": [
    {
     "name": "Bride to Be",
     "date": "2027-01-03",
     "time": "5:30 PM",
     "venue": "Ali Manzil, Rawalpindi"
    }
   ]
  }
 },
 {
  "slug": "gathbandhan",
  "name": "Gathbandhan",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/gathbandhan/img/poster.webp",
  "thumb": "/brand/card-thumbs/gathbandhan.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Simran",
   "nameB": "Raj",
   "hosts": "With the blessings of our families",
   "familyA": "Mr & Mrs Hari Ram",
   "familyB": "Mr & Mrs Mohan Lal",
   "message": "",
   "events": [
    {
     "name": "Mehndi & Sangeet",
     "date": "2026-12-09",
     "time": "7:00 PM",
     "venue": "Laxmi Narayan Mandir, Karachi"
    },
    {
     "name": "Shaadi & Phere",
     "date": "2026-12-11",
     "time": "6:00 PM",
     "venue": "Laxmi Narayan Mandir, Karachi"
    },
    {
     "name": "Reception",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Laxmi Narayan Mandir, Karachi"
    }
   ]
  }
 },
 {
  "slug": "ghanti",
  "name": "Ghanti",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/ghanti/img/poster.webp",
  "thumb": "/brand/card-thumbs/ghanti.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Kavya",
   "nameB": "Arjun",
   "hosts": "With the blessings of our families",
   "familyA": "Mr & Mrs Prakash Rathi",
   "familyB": "Mr & Mrs Dilip Kumar",
   "message": "",
   "events": [
    {
     "name": "Mehndi & Sangeet",
     "date": "2026-12-09",
     "time": "7:00 PM",
     "venue": "Shri Krishna Mandir, Mithi"
    },
    {
     "name": "Shaadi & Phere",
     "date": "2026-12-11",
     "time": "6:00 PM",
     "venue": "Shri Krishna Mandir, Mithi"
    },
    {
     "name": "Reception",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Shri Krishna Mandir, Mithi"
    }
   ]
  }
 },
 {
  "slug": "ghilaf",
  "name": "Ghilaf",
  "occasion": "Mehfil-e-Bismillah",
  "group": "bismillah",
  "poster": "/cards/ghilaf/img/poster.webp",
  "thumb": "/brand/card-thumbs/ghilaf.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Zainab Sheikh",
   "nameB": "",
   "hosts": "The Sheikh Family",
   "familyA": "",
   "familyB": "",
   "message": "Daughter of Mr & Mrs Naveed Sheikh",
   "parents": "Mr & Mrs Naveed Sheikh",
   "dada": "Mr & Mrs Hameed Sheikh",
   "nana": "Mr & Mrs Kamran Ali",
   "events": [
    {
     "name": "Mehfil-e-Bismillah",
     "date": "2026-12-26",
     "time": "5:00 PM",
     "venue": "Sheikh Residence, Karachi"
    }
   ]
  }
 },
 {
  "slug": "ghodi",
  "name": "Ghodi",
  "occasion": "Groom to be",
  "group": "to-be",
  "poster": "/cards/ghodi/img/poster.webp",
  "thumb": "/brand/card-thumbs/ghodi.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Saad Malik",
   "nameB": "",
   "hosts": "The Malik Family",
   "familyA": "",
   "familyB": "",
   "message": "Son of Mr & Mrs Tariq Malik",
   "parents": "Mr & Mrs Tariq Malik",
   "dada": "Mr & Mrs Yaqoob Malik",
   "nana": "Mr & Mrs Riaz Abbasi",
   "events": [
    {
     "name": "Groom to Be",
     "date": "2027-01-14",
     "time": "8:00 PM",
     "venue": "Malik Farm, Multan"
    }
   ]
  }
 },
 {
  "slug": "girja",
  "name": "Girja",
  "occasion": "Holy Matrimony",
  "group": "wedding",
  "poster": "/cards/girja/img/poster.webp",
  "thumb": "/brand/card-thumbs/girja.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Grace",
   "nameB": "Samuel",
   "hosts": "Together with their families",
   "familyA": "Mr & Mrs Anthony Bhatti",
   "familyB": "Mr & Mrs Victor Gill",
   "message": "",
   "events": [
    {
     "name": "Holy Matrimony",
     "date": "2026-12-12",
     "time": "3:00 PM",
     "venue": "St. Patrick's Cathedral, Karachi"
    },
    {
     "name": "Reception",
     "date": "2026-12-12",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Karachi"
    }
   ]
  }
 },
 {
  "slug": "gramophone",
  "name": "Gramophone",
  "occasion": "Anniversary",
  "group": "anniversary",
  "poster": "/cards/gramophone/img/poster.webp",
  "thumb": "/brand/card-thumbs/gramophone.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Rubina",
   "nameB": "Asif",
   "hosts": "With love, their family",
   "familyA": "With love, their family",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Anniversary Dinner",
     "date": "2026-12-27",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Karachi"
    }
   ]
  }
 },
 {
  "slug": "griha",
  "name": "Griha Pravesh",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/griha/img/poster.webp",
  "thumb": "/brand/card-thumbs/griha.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Riya",
   "nameB": "Karan",
   "hosts": "With the blessings of our families",
   "familyA": "Mr & Mrs Sham Sunder",
   "familyB": "Mr & Mrs Naresh Kumar",
   "message": "",
   "events": [
    {
     "name": "Mehndi & Sangeet",
     "date": "2026-12-09",
     "time": "7:00 PM",
     "venue": "Arya Samaj Hall, Karachi"
    },
    {
     "name": "Shaadi & Phere",
     "date": "2026-12-11",
     "time": "6:00 PM",
     "venue": "Arya Samaj Hall, Karachi"
    },
    {
     "name": "Reception",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Arya Samaj Hall, Karachi"
    }
   ]
  }
 },
 {
  "slug": "gubbare",
  "name": "Gubbare",
  "occasion": "Birthday Party",
  "group": "birthday",
  "poster": "/cards/gubbare/img/poster.webp",
  "thumb": "/brand/card-thumbs/gubbare.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Hania turns 7",
   "nameB": "",
   "hosts": "Mr & Mrs Saad Malik",
   "familyA": "Mr & Mrs Saad Malik",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Birthday Party",
     "date": "2027-01-09",
     "time": "4:00 PM",
     "venue": "Malik House, Islamabad"
    }
   ]
  }
 },
 {
  "slug": "gulab",
  "name": "Gulab",
  "occasion": "Anniversary",
  "group": "anniversary",
  "poster": "/cards/gulab/img/poster.webp",
  "thumb": "/brand/card-thumbs/gulab.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Sadia",
   "nameB": "Kashif",
   "hosts": "With love, their children",
   "familyA": "With love, their children",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Anniversary Dinner",
     "date": "2027-01-16",
     "time": "8:00 PM",
     "venue": "Nishat Hotel, Lahore"
    }
   ]
  }
 },
 {
  "slug": "gulab-ki-tokri",
  "name": "Gulab ki Tokri",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/gulab-ki-tokri/img/poster.webp",
  "thumb": "/brand/card-thumbs/gulab-ki-tokri.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Ali",
   "nameB": "",
   "hosts": "The Hashmi & Abbasi Families",
   "familyA": "",
   "familyB": "",
   "message": "Ali means high and exalted, after Sayyiduna Ali (RA).",
   "parents": "Kashif & Areeba",
   "dada": "Mr & Mrs Altaf Hashmi",
   "nana": "Mr & Mrs Riaz Abbasi",
   "born": {
    "date": "24 Nov",
    "time": "9:15 pm",
    "weight": "3.5 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-11-30",
     "time": "1:00 PM",
     "venue": "Hashmi Manzil, Bahawalpur"
    }
   ]
  }
 },
 {
  "slug": "gulab-thaal",
  "name": "Gulab Thaal",
  "occasion": "Dua-e-Khair",
  "group": "dua",
  "poster": "/cards/gulab-thaal/img/poster.webp",
  "thumb": "/brand/card-thumbs/gulab-thaal.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Mahnoor Raza",
   "nameB": "",
   "hosts": "The Raza Family",
   "familyA": "",
   "familyB": "",
   "message": "Daughter of Mr & Mrs Altaf Raza",
   "parents": "Mr & Mrs Altaf Raza",
   "dada": "Mr & Mrs Ghulam Raza",
   "nana": "Mr & Mrs Riaz Abbasi",
   "events": [
    {
     "name": "Dua-e-Khair",
     "date": "2026-12-20",
     "time": "4:30 PM",
     "venue": "Raza Manzil, Lahore"
    }
   ]
  }
 },
 {
  "slug": "gulabi-parda",
  "name": "Gulabi Parda",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/gulabi-parda/img/poster.webp",
  "thumb": "/brand/card-thumbs/gulabi-parda.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ayesha",
   "nameB": "Hamza",
   "hosts": "The Siddiqui & Qureshi Families",
   "familyA": "Mr & Mrs Tariq Siddiqui",
   "familyB": "Mr & Mrs Naveed Qureshi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "4:00 PM",
     "venue": "Badshahi Mosque, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:30 PM",
     "venue": "Royal Palm, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "haldi",
  "name": "Haldi",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/haldi/img/poster.webp",
  "thumb": "/brand/card-thumbs/haldi.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Neha",
   "nameB": "Amit",
   "hosts": "With the blessings of our families",
   "familyA": "Mr & Mrs Vinod Kumar",
   "familyB": "Mr & Mrs Ashok Lal",
   "message": "",
   "events": [
    {
     "name": "Mehndi & Sangeet",
     "date": "2026-12-09",
     "time": "7:00 PM",
     "venue": "Shiv Mandir Lawn, Umerkot"
    },
    {
     "name": "Shaadi & Phere",
     "date": "2026-12-11",
     "time": "6:00 PM",
     "venue": "Shiv Mandir Lawn, Umerkot"
    },
    {
     "name": "Reception",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Shiv Mandir Lawn, Umerkot"
    }
   ]
  }
 },
 {
  "slug": "henna-vine",
  "name": "Mehndi Bel",
  "occasion": "Mehndi",
  "group": "wedding",
  "poster": "/brand/card-posters/henna-vine.webp",
  "thumb": "/brand/card-thumbs/henna-vine.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Areeba",
   "nameB": "Danish",
   "hosts": "The Qureshi and Ansari families",
   "familyA": "Mr & Mrs Imran Qureshi",
   "familyB": "Mr & Mrs Shahid Ansari",
   "message": "",
   "minEvents": 2,
   "maxEvents": 3,
   "events": [
    {
     "name": "Mehndi",
     "date": "2026-12-03",
     "time": "7:30 PM",
     "venue": "Sabz Bagh Lawn, Gulistan-e-Jauhar, Karachi"
    },
    {
     "name": "Baraat",
     "date": "2026-12-05",
     "time": "7:30 PM",
     "venue": "Mughal Mahal Banquet, Shahrah-e-Faisal, Karachi"
    },
    {
     "name": "Walima",
     "date": "2026-12-06",
     "time": "8:00 PM",
     "venue": "The Ivory Room, DHA Phase 6, Karachi"
    }
   ]
  }
 },
 {
  "slug": "iftar",
  "name": "Iftar",
  "occasion": "Dawat-e-Iftar",
  "group": "gathering",
  "poster": "/cards/iftar/img/poster.webp",
  "thumb": "/brand/card-thumbs/iftar.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Dawat-e-Iftar",
   "nameB": "",
   "hosts": "The Malik Family",
   "familyA": "The Malik Family",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Dawat-e-Iftar",
     "date": "2027-02-20",
     "time": "6:00 PM",
     "venue": "Malik House, Lahore"
    }
   ]
  }
 },
 {
  "slug": "itr",
  "name": "Itr",
  "occasion": "Mehfil-e-Bismillah",
  "group": "bismillah",
  "poster": "/cards/itr/img/poster.webp",
  "thumb": "/brand/card-thumbs/itr.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Hania Butt",
   "nameB": "",
   "hosts": "The Butt Family",
   "familyA": "",
   "familyB": "",
   "message": "Daughter of Mr & Mrs Pervaiz Butt",
   "parents": "Mr & Mrs Pervaiz Butt",
   "dada": "Mr & Mrs Rafiq Butt",
   "nana": "Mr & Mrs Tariq Cheema",
   "events": [
    {
     "name": "Mehfil-e-Bismillah",
     "date": "2027-01-16",
     "time": "3:30 PM",
     "venue": "Butt House, Faisalabad"
    }
   ]
  }
 },
 {
  "slug": "jasmine-veil",
  "name": "Sehra",
  "occasion": "Nikah · Baraat · Walima",
  "group": "wedding",
  "poster": "/cards/jasmine-veil/poster.webp",
  "thumb": "/brand/card-thumbs/jasmine-veil.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Zainab",
   "nameB": "Ahmed",
   "hosts": "The Sheikh and Chaudhry families",
   "familyA": "Mr & Mrs Imran Sheikh",
   "familyB": "Mr & Mrs Asad Chaudhry",
   "message": "",
   "minEvents": 1,
   "maxEvents": 3,
   "events": [
    {
     "name": "Nikah",
     "date": "2027-01-15",
     "time": "3:00 PM",
     "venue": "Faisal Masjid, Islamabad"
    },
    {
     "name": "Baraat",
     "date": "2027-01-16",
     "time": "7:30 PM",
     "venue": "Noor Marquee, Jinnah Avenue, Blue Area, Islamabad"
    },
    {
     "name": "Walima",
     "date": "2027-01-18",
     "time": "1:00 PM",
     "venue": "Gulmohar Lawn, F-7/2, Islamabad"
    }
   ]
  }
 },
 {
  "slug": "jewel-box",
  "name": "Kangan Box",
  "occasion": "Nikah · Baraat · Walima",
  "group": "wedding",
  "poster": "/cards/jewel-box/poster.webp",
  "thumb": "/brand/card-thumbs/jewel-box.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Hiba",
   "nameB": "Usman",
   "hosts": "The Mirza and Hussain families",
   "familyA": "Mr & Mrs Faisal Mirza",
   "familyB": "Mr & Mrs Kashif Hussain",
   "message": "",
   "minEvents": 1,
   "maxEvents": 3,
   "events": [
    {
     "name": "Nikah",
     "date": "2027-02-04",
     "time": "6:00 PM",
     "venue": "Masjid-e-Tooba, DHA Phase 2, Karachi"
    },
    {
     "name": "Baraat",
     "date": "2027-02-05",
     "time": "7:30 PM",
     "venue": "Emerald Hall, Block 4, Clifton, Karachi"
    },
    {
     "name": "Walima",
     "date": "2027-02-07",
     "time": "8:00 PM",
     "venue": "Pearl Marquee, Shahrah-e-Faisal, Karachi"
    }
   ]
  }
 },
 {
  "slug": "jharokha-subah",
  "name": "Jharokha Subah",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/jharokha-subah/img/poster.webp",
  "thumb": "/brand/card-thumbs/jharokha-subah.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Muhammad Zayd",
   "nameB": "",
   "hosts": "The Ansari & Khan Families",
   "familyA": "",
   "familyB": "",
   "message": "Named after Sayyiduna Zayd (RA), the only companion named in the Quran.",
   "parents": "Talha & Maham",
   "dada": "Mr & Mrs Kamal Ansari",
   "nana": "Mr & Mrs Saeed Khan",
   "born": {
    "date": "6 Dec",
    "time": "5:55 am",
    "weight": "3.3 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-12",
     "time": "1:00 PM",
     "venue": "Ansari House, Karachi"
    }
   ]
  }
 },
 {
  "slug": "jhoomar",
  "name": "Jhoomar",
  "occasion": "Dua-e-Khair",
  "group": "dua",
  "poster": "/cards/jhoomar/img/poster.webp",
  "thumb": "/brand/card-thumbs/jhoomar.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Faizan Ahmed",
   "nameB": "",
   "hosts": "The Ahmed Family",
   "familyA": "",
   "familyB": "",
   "message": "Son of Mr & Mrs Imran Ahmed",
   "parents": "Mr & Mrs Imran Ahmed",
   "dada": "Mr & Mrs Saleem Ahmed",
   "nana": "Mr & Mrs Faisal Hashmi",
   "events": [
    {
     "name": "Dua-e-Khair",
     "date": "2027-01-02",
     "time": "8:00 PM",
     "venue": "Ahmed Villa, Karachi"
    }
   ]
  }
 },
 {
  "slug": "kabootar",
  "name": "Kabootar",
  "occasion": "Holy Matrimony",
  "group": "wedding",
  "poster": "/cards/kabootar/img/poster.webp",
  "thumb": "/brand/card-thumbs/kabootar.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Sarah",
   "nameB": "Daniel",
   "hosts": "Together with their families",
   "familyA": "Mr & Mrs Joseph Gill",
   "familyB": "Mr & Mrs Peter Masih",
   "message": "",
   "events": [
    {
     "name": "Holy Matrimony",
     "date": "2026-12-12",
     "time": "3:00 PM",
     "venue": "Sacred Heart Cathedral, Lahore"
    },
    {
     "name": "Reception",
     "date": "2026-12-12",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "kaleeray",
  "name": "Kaleeray",
  "occasion": "Bride to be",
  "group": "to-be",
  "poster": "/cards/kaleeray/img/poster.webp",
  "thumb": "/brand/card-thumbs/kaleeray.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Mahira Aslam",
   "nameB": "",
   "hosts": "The Aslam Family",
   "familyA": "",
   "familyB": "",
   "message": "Daughter of Mr & Mrs Aslam Pervaiz",
   "parents": "Mr & Mrs Aslam Pervaiz",
   "dada": "Mr & Mrs Pervaiz Akhtar",
   "nana": "Mr & Mrs Kamran Ali",
   "events": [
    {
     "name": "Bride to Be",
     "date": "2026-12-26",
     "time": "6:30 PM",
     "venue": "Aslam House, Lahore"
    }
   ]
  }
 },
 {
  "slug": "kashi",
  "name": "Kashi",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/kashi/img/poster.webp",
  "thumb": "/brand/card-thumbs/kashi.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ayesha",
   "nameB": "Hamza",
   "hosts": "The Siddiqui & Qureshi Families",
   "familyA": "Mr & Mrs Tariq Siddiqui",
   "familyB": "Mr & Mrs Naveed Qureshi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "4:00 PM",
     "venue": "Badshahi Mosque, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:30 PM",
     "venue": "Royal Palm, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "kashti",
  "name": "Kashti",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/kashti/img/poster.webp",
  "thumb": "/brand/card-thumbs/kashti.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Musa",
   "nameB": "",
   "hosts": "The Baloch & Jamali Families",
   "familyA": "",
   "familyB": "",
   "message": "Named after Prophet Musa (AS), who spoke with Allah.",
   "parents": "Jahanzeb & Mehwish",
   "dada": "Mr & Mrs Karim Baloch",
   "nana": "Mr & Mrs Hassan Jamali",
   "born": {
    "date": "12 Dec",
    "time": "6:30 am",
    "weight": "3.4 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-18",
     "time": "1:00 PM",
     "venue": "Baloch House, Gwadar"
    }
   ]
  }
 },
 {
  "slug": "khat",
  "name": "Khat",
  "occasion": "Anniversary",
  "group": "anniversary",
  "poster": "/cards/khat/img/poster.webp",
  "thumb": "/brand/card-thumbs/khat.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Nadia",
   "nameB": "Imran",
   "hosts": "With love, their children",
   "familyA": "With love, their children",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Anniversary Dinner",
     "date": "2026-12-20",
     "time": "8:00 PM",
     "venue": "Marriott Hotel, Islamabad"
    }
   ]
  }
 },
 {
  "slug": "kulla",
  "name": "Kulla",
  "occasion": "Groom to be",
  "group": "to-be",
  "poster": "/cards/kulla/img/poster.webp",
  "thumb": "/brand/card-thumbs/kulla.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Danish Khan",
   "nameB": "",
   "hosts": "The Khan Family",
   "familyA": "",
   "familyB": "",
   "message": "Son of Mr & Mrs Gul Zaman Khan",
   "parents": "Mr & Mrs Gul Zaman Khan",
   "dada": "Mr & Mrs Sher Zaman Khan",
   "nana": "Mr & Mrs Fazal Rehman",
   "events": [
    {
     "name": "Groom to Be",
     "date": "2026-12-29",
     "time": "7:30 PM",
     "venue": "Khan House, Peshawar"
    }
   ]
  }
 },
 {
  "slug": "labbaik",
  "name": "Labbaik",
  "occasion": "Hajj Mubarak",
  "group": "gathering",
  "poster": "/cards/labbaik/img/poster.webp",
  "thumb": "/brand/card-thumbs/labbaik.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Haji Abdul Rasheed",
   "nameB": "",
   "hosts": "The Rasheed Family",
   "familyA": "The Rasheed Family",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Hajj Mubarak dinner",
     "date": "2027-06-04",
     "time": "8:00 PM",
     "venue": "Rasheed House, Rawalpindi"
    }
   ]
  }
 },
 {
  "slug": "lori",
  "name": "Lori",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/lori/img/poster.webp",
  "thumb": "/brand/card-thumbs/lori.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Aisha",
   "nameB": "",
   "hosts": "The Mirza & Iqbal Families",
   "familyA": "",
   "familyB": "",
   "message": "Aisha means alive and full of life, after Sayyida Aisha (RA).",
   "parents": "Omer & Fiza",
   "dada": "Mr & Mrs Saleem Mirza",
   "nana": "Mr & Mrs Zafar Iqbal",
   "born": {
    "date": "5 Dec",
    "time": "3:40 am",
    "weight": "3.1 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-11",
     "time": "1:30 PM",
     "venue": "Mirza Villa, Rawalpindi"
    }
   ]
  }
 },
 {
  "slug": "mehndi-raat",
  "name": "Mehndi Raat",
  "occasion": "Mehndi",
  "group": "wedding",
  "poster": "/cards/mehndi-raat/img/poster.webp",
  "thumb": "/brand/card-thumbs/mehndi-raat.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Hania",
   "nameB": "Saad",
   "hosts": "The Butt & Chaudhry Families",
   "familyA": "Mr & Mrs Asif Butt",
   "familyB": "Mr & Mrs Naeem Chaudhry",
   "message": "",
   "events": [
    {
     "name": "Mayun",
     "date": "2026-12-09",
     "time": "3:00 PM",
     "venue": "Butt House, Model Town"
    },
    {
     "name": "Mehndi",
     "date": "2026-12-10",
     "time": "8:00 PM",
     "venue": "Royal Palm, Lahore"
    }
   ]
  }
 },
 {
  "slug": "milad",
  "name": "Milad",
  "occasion": "Mehfil-e-Milad",
  "group": "gathering",
  "poster": "/cards/milad/img/poster.webp",
  "thumb": "/brand/card-thumbs/milad.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Mehfil-e-Milad",
   "nameB": "",
   "hosts": "The Siddiqui Family",
   "familyA": "The Siddiqui Family",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Mehfil-e-Milad",
     "date": "2026-12-18",
     "time": "8:00 PM",
     "venue": "Siddiqui House, Karachi"
    }
   ]
  }
 },
 {
  "slug": "moonlight",
  "name": "Moonlight",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/moonlight/img/poster.webp",
  "thumb": "/brand/card-thumbs/moonlight.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Inaya",
   "nameB": "Zayan",
   "hosts": "The Rizvi & Naqvi Families",
   "familyA": "Mr & Mrs Haider Rizvi",
   "familyB": "Mr & Mrs Kamran Naqvi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2027-01-22",
     "time": "5:00 PM",
     "venue": "Wazir Khan Mosque, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2027-01-23",
     "time": "7:30 PM",
     "venue": "Pearl Continental, Lahore"
    },
    {
     "name": "Walima",
     "date": "2027-01-24",
     "time": "8:00 PM",
     "venue": "Royal Palm, Lahore"
    }
   ]
  }
 },
 {
  "slug": "moti",
  "name": "Moti",
  "occasion": "Walima",
  "group": "wedding",
  "poster": "/cards/moti/img/poster.webp",
  "thumb": "/brand/card-thumbs/moti.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Hareem",
   "nameB": "Saad",
   "hosts": "The Farooqui & Sheikh Families",
   "familyA": "Mr & Mrs Kamran Farooqui",
   "familyB": "Mr & Mrs Adnan Sheikh",
   "message": "",
   "events": [
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Karachi"
    }
   ]
  }
 },
 {
  "slug": "musalla",
  "name": "Musalla",
  "occasion": "Dua gathering",
  "group": "gathering",
  "poster": "/cards/musalla/img/poster.webp",
  "thumb": "/brand/card-thumbs/musalla.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ammi & Abbu",
   "nameB": "",
   "hosts": "The Hussain Family",
   "familyA": "The Hussain Family",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Dua gathering",
     "date": "2026-12-27",
     "time": "5:00 PM",
     "venue": "Hussain House, Karachi"
    }
   ]
  }
 },
 {
  "slug": "naqsh",
  "name": "Naqsh",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/naqsh/img/poster.webp",
  "thumb": "/brand/card-thumbs/naqsh.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ayesha",
   "nameB": "Hamza",
   "hosts": "The Siddiqui & Qureshi Families",
   "familyA": "Mr & Mrs Tariq Siddiqui",
   "familyB": "Mr & Mrs Naveed Qureshi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "4:00 PM",
     "venue": "Badshahi Mosque, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:30 PM",
     "venue": "Royal Palm, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "noor",
  "name": "Noor",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/noor/img/poster.webp",
  "thumb": "/brand/card-thumbs/noor.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Aiza",
   "nameB": "Usman",
   "hosts": "The Qazi & Abbasi Families",
   "familyA": "Mr & Mrs Naeem Qazi",
   "familyB": "Mr & Mrs Arif Abbasi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "2:30 PM",
     "venue": "Faisal Mosque, Islamabad"
    }
   ]
  }
 },
 {
  "slug": "palace",
  "name": "Palace",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/palace/img/poster.webp",
  "thumb": "/brand/card-thumbs/palace.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Mehreen",
   "nameB": "Faris",
   "hosts": "The Durrani & Awan Families",
   "familyA": "Mr & Mrs Shahid Durrani",
   "familyB": "Mr & Mrs Naeem Awan",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2027-04-16",
     "time": "4:30 PM",
     "venue": "Faisal Mosque, Islamabad"
    },
    {
     "name": "Baraat",
     "date": "2027-04-17",
     "time": "7:30 PM",
     "venue": "Marriott, Islamabad"
    },
    {
     "name": "Walima",
     "date": "2027-04-18",
     "time": "7:30 PM",
     "venue": "Lake View, Islamabad"
    }
   ]
  }
 },
 {
  "slug": "palna",
  "name": "Palna",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/palna/img/poster.webp",
  "thumb": "/brand/card-thumbs/palna.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Muhammad Rayyan",
   "nameB": "",
   "hosts": "The Siddiqui & Qureshi Families",
   "familyA": "",
   "familyB": "",
   "message": "",
   "parents": "Hamza & Areeba",
   "dada": "Mr & Mrs Tariq Siddiqui",
   "nana": "Mr & Mrs Javed Qureshi",
   "born": {
    "date": "6 Dec",
    "time": "4:20 am",
    "weight": "3.2 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-12",
     "time": "1:00 PM",
     "venue": "Siddiqui House, DHA Phase 6"
    }
   ]
  }
 },
 {
  "slug": "payal",
  "name": "Payal",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/payal/img/poster.webp",
  "thumb": "/brand/card-thumbs/payal.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Noor",
   "nameB": "",
   "hosts": "The Siddiqui & Hashmi Families",
   "familyA": "",
   "familyB": "",
   "message": "Noor means light, as in the verse of light in the Quran.",
   "parents": "Ali & Zoya",
   "dada": "Mr & Mrs Imran Siddiqui",
   "nana": "Mr & Mrs Faisal Hashmi",
   "born": {
    "date": "27 Nov",
    "time": "8:00 pm",
    "weight": "3.1 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-03",
     "time": "1:00 PM",
     "venue": "Siddiqui House, Karachi"
    }
   ]
  }
 },
 {
  "slug": "pehla-kapra",
  "name": "Pehla Kapra",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/pehla-kapra/img/poster.webp",
  "thumb": "/brand/card-thumbs/pehla-kapra.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Maryam",
   "nameB": "",
   "hosts": "The Shaikh & Ali Families",
   "familyA": "",
   "familyB": "",
   "message": "Named after Sayyida Maryam (AS), honoured in the Quran.",
   "parents": "Faraz & Sana",
   "dada": "Mr & Mrs Naveed Shaikh",
   "nana": "Mr & Mrs Kamran Ali",
   "born": {
    "date": "14 Dec",
    "time": "6:05 am",
    "weight": "2.9 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-20",
     "time": "1:00 PM",
     "venue": "Shaikh Residence, Karachi"
    }
   ]
  }
 },
 {
  "slug": "phoolon-ki-chadar",
  "name": "Phoolon ki Chadar",
  "occasion": "Bride to be",
  "group": "to-be",
  "poster": "/cards/phoolon-ki-chadar/img/poster.webp",
  "thumb": "/brand/card-thumbs/phoolon-ki-chadar.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Areeba Shah",
   "nameB": "",
   "hosts": "The Shah Family",
   "familyA": "",
   "familyB": "",
   "message": "Daughter of Mr & Mrs Ghulam Shah",
   "parents": "Mr & Mrs Ghulam Shah",
   "dada": "Mr & Mrs Hussain Shah",
   "nana": "Mr & Mrs Anwar Chaudhry",
   "events": [
    {
     "name": "Bride to Be",
     "date": "2026-12-18",
     "time": "7:00 PM",
     "venue": "Shah Residence, Karachi"
    }
   ]
  }
 },
 {
  "slug": "potli",
  "name": "Potli",
  "occasion": "Mehndi",
  "group": "wedding",
  "poster": "/cards/potli/img/poster.webp",
  "thumb": "/brand/card-thumbs/potli.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Anaya",
   "nameB": "Rayyan",
   "hosts": "The Memon & Ansari Families",
   "familyA": "Mr & Mrs Irfan Memon",
   "familyB": "Mr & Mrs Saleem Ansari",
   "message": "",
   "events": [
    {
     "name": "Mehndi",
     "date": "2026-12-10",
     "time": "7:30 PM",
     "venue": "The Courtyard, Karachi"
    }
   ]
  }
 },
 {
  "slug": "qandeel",
  "name": "Qandeel",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/qandeel/img/poster.webp",
  "thumb": "/brand/card-thumbs/qandeel.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Muhammad Ibrahim",
   "nameB": "",
   "hosts": "The Abbasi & Raja Families",
   "familyA": "",
   "familyB": "",
   "message": "Named after Prophet Ibrahim (AS), the friend of Allah.",
   "parents": "Bilal & Mahnoor",
   "dada": "Mr & Mrs Tahir Abbasi",
   "nana": "Mr & Mrs Sajid Raja",
   "born": {
    "date": "8 Dec",
    "time": "2:15 pm",
    "weight": "3.3 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-14",
     "time": "7:30 PM",
     "venue": "Abbasi House, Islamabad"
    }
   ]
  }
 },
 {
  "slug": "qubool",
  "name": "Qubool",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/qubool/img/poster.webp",
  "thumb": "/brand/card-thumbs/qubool.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Mahrukh",
   "nameB": "Ali",
   "hosts": "The Javed & Hassan Families",
   "familyA": "Mr & Mrs Javed Iqbal",
   "familyB": "Mr & Mrs Hassan Raza",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "2:30 PM",
     "venue": "Badshahi Mosque, Lahore"
    }
   ]
  }
 },
 {
  "slug": "quran-khwani",
  "name": "Quran Khwani",
  "occasion": "Quran Khwani",
  "group": "gathering",
  "poster": "/cards/quran-khwani/img/poster.webp",
  "thumb": "/brand/card-thumbs/quran-khwani.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Quran Khwani",
   "nameB": "",
   "hosts": "The Qureshi Family",
   "familyA": "The Qureshi Family",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Quran Khwani",
     "date": "2026-12-20",
     "time": "10:00 AM",
     "venue": "Qureshi Residence, Lahore"
    }
   ]
  }
 },
 {
  "slug": "rangoli",
  "name": "Rangoli",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/rangoli/img/poster.webp",
  "thumb": "/brand/card-thumbs/rangoli.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Meera",
   "nameB": "Ravi",
   "hosts": "With the blessings of our families",
   "familyA": "Mr & Mrs Lal Chand",
   "familyB": "Mr & Mrs Sunder Das",
   "message": "",
   "events": [
    {
     "name": "Mehndi & Sangeet",
     "date": "2026-12-09",
     "time": "7:00 PM",
     "venue": "Shri Ratneshwar Mahadev Hall, Karachi"
    },
    {
     "name": "Shaadi & Phere",
     "date": "2026-12-11",
     "time": "6:00 PM",
     "venue": "Shri Ratneshwar Mahadev Hall, Karachi"
    },
    {
     "name": "Reception",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Shri Ratneshwar Mahadev Hall, Karachi"
    }
   ]
  }
 },
 {
  "slug": "rasm",
  "name": "Rasm",
  "occasion": "Mangni",
  "group": "wedding",
  "poster": "/cards/rasm/img/poster.webp",
  "thumb": "/brand/card-thumbs/rasm.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Hania",
   "nameB": "Ahmed",
   "hosts": "The Butt & Chaudhry Families",
   "familyA": "Mr & Mrs Waqar Butt",
   "familyB": "Mr & Mrs Zafar Chaudhry",
   "message": "",
   "events": [
    {
     "name": "Mangni",
     "date": "2026-12-05",
     "time": "7:00 PM",
     "venue": "Avari Hotel, Lahore"
    }
   ]
  }
 },
 {
  "slug": "rehal",
  "name": "Rehal",
  "occasion": "Mehfil-e-Bismillah",
  "group": "bismillah",
  "poster": "/cards/rehal/img/poster.webp",
  "thumb": "/brand/card-thumbs/rehal.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Ayesha Malik",
   "nameB": "",
   "hosts": "The Malik Family",
   "familyA": "",
   "familyB": "",
   "message": "Daughter of Mr & Mrs Javed Malik",
   "parents": "Mr & Mrs Javed Malik",
   "dada": "Mr & Mrs Akbar Malik",
   "nana": "Mr & Mrs Arif Butt",
   "events": [
    {
     "name": "Mehfil-e-Bismillah",
     "date": "2026-12-12",
     "time": "4:00 PM",
     "venue": "Malik House, Lahore"
    }
   ]
  }
 },
 {
  "slug": "resham",
  "name": "Resham",
  "occasion": "Dua-e-Khair",
  "group": "dua",
  "poster": "/cards/resham/img/poster.webp",
  "thumb": "/brand/card-thumbs/resham.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Iqra Siddiqui",
   "nameB": "",
   "hosts": "The Siddiqui Family",
   "familyA": "",
   "familyB": "",
   "message": "Daughter of Mr & Mrs Yousuf Siddiqui",
   "parents": "Mr & Mrs Yousuf Siddiqui",
   "dada": "Mr & Mrs Ismail Siddiqui",
   "nana": "Mr & Mrs Ghulam Shah",
   "events": [
    {
     "name": "Dua-e-Khair",
     "date": "2027-01-10",
     "time": "3:00 PM",
     "venue": "Siddiqui House, Hyderabad"
    }
   ]
  }
 },
 {
  "slug": "rose-sleeve",
  "name": "Rose Sleeve",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/rose-sleeve/img/poster.webp",
  "thumb": "/brand/card-thumbs/rose-sleeve.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Hania",
   "nameB": "Daniyal",
   "hosts": "The Abbasi & Malik Families",
   "familyA": "Mr & Mrs Kashif Abbasi",
   "familyB": "Mr & Mrs Usman Malik",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2027-02-05",
     "time": "3:00 PM",
     "venue": "Faisal Mosque, Islamabad"
    },
    {
     "name": "Baraat",
     "date": "2027-02-06",
     "time": "7:30 PM",
     "venue": "Serena Hotel, Islamabad"
    },
    {
     "name": "Walima",
     "date": "2027-02-07",
     "time": "7:30 PM",
     "venue": "Islamabad Club"
    }
   ]
  }
 },
 {
  "slug": "rose-window",
  "name": "Gulab Jharokha",
  "occasion": "Nikah · Baraat · Walima",
  "group": "wedding",
  "poster": "/brand/card-posters/rose-window.webp",
  "thumb": "/brand/card-thumbs/rose-window.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Hania",
   "nameB": "Arsalan",
   "hosts": "The Siddiqui and Sheikh families",
   "familyA": "Mr & Mrs Faisal Siddiqui",
   "familyB": "Mr & Mrs Kamran Sheikh",
   "message": "",
   "minEvents": 2,
   "maxEvents": 3,
   "events": [
    {
     "name": "Mehndi",
     "date": "2027-02-11",
     "time": "7:30 PM",
     "venue": "Rang Mahal Lawn, Bahadurabad, Karachi"
    },
    {
     "name": "Baraat",
     "date": "2027-02-13",
     "time": "7:30 PM",
     "venue": "Noor Jahan Banquet, Clifton, Karachi"
    },
    {
     "name": "Walima",
     "date": "2027-02-14",
     "time": "8:00 PM",
     "venue": "Pearl Garden Marquee, DHA Phase 8, Karachi"
    }
   ]
  }
 },
 {
  "slug": "saat-dane",
  "name": "Saat Dane",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/saat-dane/img/poster.webp",
  "thumb": "/brand/card-thumbs/saat-dane.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Zainab",
   "nameB": "",
   "hosts": "The Khan & Rehman Families",
   "familyA": "",
   "familyB": "",
   "message": "Named after Sayyida Zainab (RA), known for her patience and strength.",
   "parents": "Waqas & Laiba",
   "dada": "Mr & Mrs Gul Khan",
   "nana": "Mr & Mrs Fazal Rehman",
   "born": {
    "date": "10 Dec",
    "time": "4:45 am",
    "weight": "3.0 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-16",
     "time": "1:00 PM",
     "venue": "Khan Hujra, Peshawar"
    }
   ]
  }
 },
 {
  "slug": "saat-phere",
  "name": "Saat Phere",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/saat-phere/img/poster.webp",
  "thumb": "/brand/card-thumbs/saat-phere.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Kajal",
   "nameB": "Deepak",
   "hosts": "With the blessings of our families",
   "familyA": "Mr & Mrs Jagdish Kumar",
   "familyB": "Mr & Mrs Bhagwan Das",
   "message": "",
   "events": [
    {
     "name": "Mehndi & Sangeet",
     "date": "2026-12-09",
     "time": "7:00 PM",
     "venue": "Shri Hanuman Mandir Hall, Hyderabad"
    },
    {
     "name": "Shaadi & Phere",
     "date": "2026-12-11",
     "time": "6:00 PM",
     "venue": "Shri Hanuman Mandir Hall, Hyderabad"
    },
    {
     "name": "Reception",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Shri Hanuman Mandir Hall, Hyderabad"
    }
   ]
  }
 },
 {
  "slug": "sandooq",
  "name": "Sandooq",
  "occasion": "Baraat",
  "group": "wedding",
  "poster": "/cards/sandooq/img/poster.webp",
  "thumb": "/brand/card-thumbs/sandooq.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Sana",
   "nameB": "Omer",
   "hosts": "The Khan & Qureshi Families",
   "familyA": "Mr & Mrs Fahad Khan",
   "familyB": "Mr & Mrs Nadeem Qureshi",
   "message": "",
   "events": [
    {
     "name": "Mehndi",
     "date": "2026-12-10",
     "time": "7:30 PM",
     "venue": "The Courtyard, DHA, Karachi"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:00 PM",
     "venue": "Royal Rodale, Karachi"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Movenpick Hotel, Karachi"
    }
   ]
  }
 },
 {
  "slug": "sapphire",
  "name": "Sapphire",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/sapphire/img/poster.webp",
  "thumb": "/brand/card-thumbs/sapphire.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Aiza",
   "nameB": "Rayyan",
   "hosts": "The Hashmi & Farooqui Families",
   "familyA": "Mr & Mrs Adnan Hashmi",
   "familyB": "Mr & Mrs Salman Farooqui",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-25",
     "time": "4:00 PM",
     "venue": "Grand Jamia Mosque, Bahria Town"
    },
    {
     "name": "Baraat",
     "date": "2026-12-26",
     "time": "7:30 PM",
     "venue": "Pearl Continental, Karachi"
    },
    {
     "name": "Walima",
     "date": "2026-12-27",
     "time": "8:00 PM",
     "venue": "Marriott, Karachi"
    }
   ]
  }
 },
 {
  "slug": "shafaq",
  "name": "Shafaq",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/shafaq/img/poster.webp",
  "thumb": "/brand/card-thumbs/shafaq.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ayesha",
   "nameB": "Hamza",
   "hosts": "The Siddiqui & Qureshi Families",
   "familyA": "Mr & Mrs Tariq Siddiqui",
   "familyB": "Mr & Mrs Naveed Qureshi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "4:00 PM",
     "venue": "Badshahi Mosque, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:30 PM",
     "venue": "Royal Palm, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "shagun",
  "name": "Shagun",
  "occasion": "Baraat",
  "group": "wedding",
  "poster": "/cards/shagun/img/poster.webp",
  "thumb": "/brand/card-thumbs/shagun.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Iqra",
   "nameB": "Faizan",
   "hosts": "The Siddiqui & Khan Families",
   "familyA": "Mr & Mrs Asad Siddiqui",
   "familyB": "Mr & Mrs Imran Khan",
   "message": "",
   "events": [
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:00 PM",
     "venue": "Royal Rodale, Karachi"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Marquee at Karsaz, Karachi"
    }
   ]
  }
 },
 {
  "slug": "shahad",
  "name": "Shahad",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/shahad/img/poster.webp",
  "thumb": "/brand/card-thumbs/shahad.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Amna",
   "nameB": "",
   "hosts": "The Kakar & Achakzai Families",
   "familyA": "",
   "familyB": "",
   "message": "Amna means safe and protected, after Sayyida Amina, mother of the Prophet ﷺ.",
   "parents": "Zubair & Hina",
   "dada": "Mr & Mrs Abdul Kakar",
   "nana": "Mr & Mrs Nasir Achakzai",
   "born": {
    "date": "16 Dec",
    "time": "1:25 pm",
    "weight": "2.8 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-22",
     "time": "1:00 PM",
     "venue": "Kakar House, Quetta"
    }
   ]
  }
 },
 {
  "slug": "shahi-khat",
  "name": "Shahi Khat",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/shahi-khat/img/poster.webp",
  "thumb": "/brand/card-thumbs/shahi-khat.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ayesha",
   "nameB": "Hamza",
   "hosts": "The Siddiqui & Qureshi Families",
   "familyA": "Mr & Mrs Tariq Siddiqui",
   "familyB": "Mr & Mrs Naveed Qureshi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "4:00 PM",
     "venue": "Badshahi Mosque, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:30 PM",
     "venue": "Royal Palm, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "shalimar",
  "name": "Shalimar",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/shalimar/img/poster.webp",
  "thumb": "/brand/card-thumbs/shalimar.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ayesha",
   "nameB": "Hamza",
   "hosts": "The Siddiqui & Qureshi Families",
   "familyA": "Mr & Mrs Tariq Siddiqui",
   "familyB": "Mr & Mrs Naveed Qureshi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "4:00 PM",
     "venue": "Badshahi Mosque, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:30 PM",
     "venue": "Royal Palm, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "shama",
  "name": "Shama",
  "occasion": "Holy Matrimony",
  "group": "wedding",
  "poster": "/cards/shama/img/poster.webp",
  "thumb": "/brand/card-thumbs/shama.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Esther",
   "nameB": "Joshua",
   "hosts": "Together with their families",
   "familyA": "Mr & Mrs Emmanuel Khokhar",
   "familyB": "Mr & Mrs Robin Sadiq",
   "message": "",
   "events": [
    {
     "name": "Holy Matrimony",
     "date": "2026-12-12",
     "time": "3:00 PM",
     "venue": "Christ Church, Rawalpindi"
    },
    {
     "name": "Reception",
     "date": "2026-12-12",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Rawalpindi"
    }
   ]
  }
 },
 {
  "slug": "sharbat",
  "name": "Sharbat",
  "occasion": "Dua-e-Khair",
  "group": "dua",
  "poster": "/cards/sharbat/img/poster.webp",
  "thumb": "/brand/card-thumbs/sharbat.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Saad Khan",
   "nameB": "",
   "hosts": "The Khan Family",
   "familyA": "",
   "familyB": "",
   "message": "Son of Mr & Mrs Gul Khan",
   "parents": "Mr & Mrs Gul Khan",
   "dada": "Mr & Mrs Sher Khan",
   "nana": "Mr & Mrs Fazal Rehman",
   "events": [
    {
     "name": "Dua-e-Khair",
     "date": "2026-12-27",
     "time": "5:30 PM",
     "venue": "Khan Hujra, Peshawar"
    }
   ]
  }
 },
 {
  "slug": "sheesh-mahal",
  "name": "Sheesh Mahal",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/sheesh-mahal/img/poster.webp",
  "thumb": "/brand/card-thumbs/sheesh-mahal.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ayesha",
   "nameB": "Hamza",
   "hosts": "The Siddiqui & Qureshi Families",
   "familyA": "Mr & Mrs Tariq Siddiqui",
   "familyB": "Mr & Mrs Naveed Qureshi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "4:00 PM",
     "venue": "Badshahi Mosque, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:30 PM",
     "venue": "Royal Palm, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "sherwani",
  "name": "Sherwani",
  "occasion": "Groom to be",
  "group": "to-be",
  "poster": "/cards/sherwani/img/poster.webp",
  "thumb": "/brand/card-thumbs/sherwani.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Hassan Mirza",
   "nameB": "",
   "hosts": "The Mirza Family",
   "familyA": "",
   "familyB": "",
   "message": "Son of Mr & Mrs Saleem Mirza",
   "parents": "Mr & Mrs Saleem Mirza",
   "dada": "Mr & Mrs Aslam Mirza",
   "nana": "Mr & Mrs Zafar Iqbal",
   "events": [
    {
     "name": "Groom to Be",
     "date": "2026-12-24",
     "time": "8:30 PM",
     "venue": "Mirza Villa, Islamabad"
    }
   ]
  }
 },
 {
  "slug": "shubh-aarambh",
  "name": "Shubh Aarambh",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/shubh-aarambh/img/poster.webp",
  "thumb": "/brand/card-thumbs/shubh-aarambh.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Priya",
   "nameB": "Rohit",
   "hosts": "With the blessings of our families",
   "familyA": "Mr & Mrs Anil Kumar",
   "familyB": "Mr & Mrs Vijay Kumar",
   "message": "",
   "events": [
    {
     "name": "Mehndi & Sangeet",
     "date": "2026-12-09",
     "time": "7:00 PM",
     "venue": "Shri Panchmukhi Hanuman Mandir Hall, Karachi"
    },
    {
     "name": "Shaadi & Phere",
     "date": "2026-12-11",
     "time": "6:00 PM",
     "venue": "Shri Panchmukhi Hanuman Mandir Hall, Karachi"
    },
    {
     "name": "Reception",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Shri Panchmukhi Hanuman Mandir Hall, Karachi"
    }
   ]
  }
 },
 {
  "slug": "silsila",
  "name": "Silsila",
  "occasion": "Baraat",
  "group": "wedding",
  "poster": "/cards/silsila/img/poster.webp",
  "thumb": "/brand/card-thumbs/silsila.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Mehak",
   "nameB": "Danish",
   "hosts": "The Rana & Bhatti Families",
   "familyA": "Mr & Mrs Imtiaz Rana",
   "familyB": "Mr & Mrs Khalid Bhatti",
   "message": "",
   "events": [
    {
     "name": "Mehndi",
     "date": "2026-12-10",
     "time": "7:30 PM",
     "venue": "Haveli Courtyard, Gulberg, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:00 PM",
     "venue": "Royal Palm, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "sindoor",
  "name": "Sindoor",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/sindoor/img/poster.webp",
  "thumb": "/brand/card-thumbs/sindoor.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Anjali",
   "nameB": "Vikram",
   "hosts": "With the blessings of our families",
   "familyA": "Mr & Mrs Gopal Das",
   "familyB": "Mr & Mrs Kishan Chand",
   "message": "",
   "events": [
    {
     "name": "Mehndi & Sangeet",
     "date": "2026-12-09",
     "time": "7:00 PM",
     "venue": "Shri Ram Mandir Hall, Hyderabad"
    },
    {
     "name": "Shaadi & Phere",
     "date": "2026-12-11",
     "time": "6:00 PM",
     "venue": "Shri Ram Mandir Hall, Hyderabad"
    },
    {
     "name": "Reception",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Shri Ram Mandir Hall, Hyderabad"
    }
   ]
  }
 },
 {
  "slug": "sitara-raat",
  "name": "Sitara",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/sitara-raat/img/poster.webp",
  "thumb": "/brand/card-thumbs/sitara-raat.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Maryam",
   "nameB": "Yusuf",
   "hosts": "The Hashmi & Zaidi Families",
   "familyA": "Mr & Mrs Tariq Hashmi",
   "familyB": "Mr & Mrs Junaid Zaidi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "2:30 PM",
     "venue": "Masjid-e-Tooba, Karachi"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Marriott Hotel, Karachi"
    }
   ]
  }
 },
 {
  "slug": "subh",
  "name": "Subh",
  "occasion": "Dua-e-Khair",
  "group": "dua",
  "poster": "/cards/subh/img/poster.webp",
  "thumb": "/brand/card-thumbs/subh.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Bilal Chaudhry",
   "nameB": "",
   "hosts": "The Chaudhry Family",
   "familyA": "",
   "familyB": "",
   "message": "Son of Mr & Mrs Shahid Chaudhry",
   "parents": "Mr & Mrs Shahid Chaudhry",
   "dada": "Mr & Mrs Anwar Chaudhry",
   "nana": "Mr & Mrs Akram Bajwa",
   "events": [
    {
     "name": "Dua-e-Khair",
     "date": "2026-12-13",
     "time": "11:00 AM",
     "venue": "Chaudhry House, Rawalpindi"
    }
   ]
  }
 },
 {
  "slug": "surprise",
  "name": "Surprise",
  "occasion": "Birthday Party",
  "group": "birthday",
  "poster": "/cards/surprise/img/poster.webp",
  "thumb": "/brand/card-thumbs/surprise.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Sana turns 30",
   "nameB": "",
   "hosts": "With love, the girls",
   "familyA": "With love, the girls",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Birthday Dinner",
     "date": "2026-12-31",
     "time": "7:00 PM",
     "venue": "Café Aylanto, Lahore"
    }
   ]
  }
 },
 {
  "slug": "sweet-box",
  "name": "Sweet Box",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/sweet-box/img/poster.webp",
  "thumb": "/brand/card-thumbs/sweet-box.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Areeba",
   "nameB": "Shahzaib",
   "hosts": "The Gillani & Qureshi Families",
   "familyA": "Mr & Mrs Nadeem Gillani",
   "familyB": "Mr & Mrs Tahir Qureshi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2027-04-09",
     "time": "4:30 PM",
     "venue": "Shahi Eidgah Mosque, Multan"
    },
    {
     "name": "Baraat",
     "date": "2027-04-10",
     "time": "7:30 PM",
     "venue": "Ramada, Multan"
    },
    {
     "name": "Walima",
     "date": "2027-04-11",
     "time": "8:00 PM",
     "venue": "Bosan Road, Multan"
    }
   ]
  }
 },
 {
  "slug": "tasbeeh",
  "name": "Tasbeeh",
  "occasion": "Mehfil-e-Bismillah",
  "group": "bismillah",
  "poster": "/cards/tasbeeh/img/poster.webp",
  "thumb": "/brand/card-thumbs/tasbeeh.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Hamza Qureshi",
   "nameB": "",
   "hosts": "The Qureshi Family",
   "familyA": "",
   "familyB": "",
   "message": "Son of Mr & Mrs Rashid Qureshi",
   "parents": "Mr & Mrs Rashid Qureshi",
   "dada": "Mr & Mrs Bashir Qureshi",
   "nana": "Mr & Mrs Nadeem Gillani",
   "events": [
    {
     "name": "Mehfil-e-Bismillah",
     "date": "2026-12-19",
     "time": "7:30 PM",
     "venue": "Qureshi House, Multan"
    }
   ]
  }
 },
 {
  "slug": "the-arch",
  "name": "The Arch",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/the-arch/img/poster.webp",
  "thumb": "/brand/card-thumbs/the-arch.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Ayesha",
   "nameB": "Hamza",
   "hosts": "The Siddiqui & Qureshi Families",
   "familyA": "Mr & Mrs Tariq Siddiqui",
   "familyB": "Mr & Mrs Naveed Qureshi",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-11",
     "time": "4:00 PM",
     "venue": "Badshahi Mosque, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-12-12",
     "time": "7:30 PM",
     "venue": "Royal Palm, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-12-13",
     "time": "8:00 PM",
     "venue": "Pearl Continental, Lahore"
    }
   ]
  }
 },
 {
  "slug": "the-scroll",
  "name": "The Scroll",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/the-scroll/img/poster.webp",
  "thumb": "/brand/card-thumbs/the-scroll.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Zoya",
   "nameB": "Bilal",
   "hosts": "The Butt & Chaudhry Families",
   "familyA": "Mr & Mrs Asif Butt",
   "familyB": "Mr & Mrs Javed Chaudhry",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-11-20",
     "time": "11:00 AM",
     "venue": "Haveli Barood Khana, Lahore"
    },
    {
     "name": "Baraat",
     "date": "2026-11-21",
     "time": "7:30 PM",
     "venue": "Nishat Hotel, Lahore"
    },
    {
     "name": "Walima",
     "date": "2026-11-22",
     "time": "1:00 PM",
     "venue": "Lahore Gymkhana"
    }
   ]
  }
 },
 {
  "slug": "the-swing",
  "name": "The Swing",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/the-swing/img/poster.webp",
  "thumb": "/brand/card-thumbs/the-swing.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Rida",
   "nameB": "Ammar",
   "hosts": "The Siddiqui & Memon Families",
   "familyA": "Mr & Mrs Arif Siddiqui",
   "familyB": "Mr & Mrs Saleem Memon",
   "message": "",
   "events": [
    {
     "name": "Nikah",
     "date": "2026-12-04",
     "time": "4:00 PM",
     "venue": "Masjid-e-Tooba, Karachi"
    },
    {
     "name": "Baraat",
     "date": "2026-12-05",
     "time": "7:30 PM",
     "venue": "Marriott, Karachi"
    },
    {
     "name": "Walima",
     "date": "2026-12-06",
     "time": "1:00 PM",
     "venue": "Beach Luxury, Karachi"
    }
   ]
  }
 },
 {
  "slug": "titli",
  "name": "Titli",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/titli/img/poster.webp",
  "thumb": "/brand/card-thumbs/titli.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Hafsa",
   "nameB": "",
   "hosts": "The Rana & Chaudhry Families",
   "familyA": "",
   "familyB": "",
   "message": "Named after Sayyida Hafsa (RA), mother of the believers.",
   "parents": "Hamid & Aleena",
   "dada": "Mr & Mrs Shafqat Rana",
   "nana": "Mr & Mrs Anwar Chaudhry",
   "born": {
    "date": "3 Dec",
    "time": "12:10 pm",
    "weight": "3.0 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-09",
     "time": "1:00 PM",
     "venue": "Rana House, Lahore"
    }
   ]
  }
 },
 {
  "slug": "tohfa",
  "name": "Tohfa",
  "occasion": "Birthday Party",
  "group": "birthday",
  "poster": "/cards/tohfa/img/poster.webp",
  "thumb": "/brand/card-thumbs/tohfa.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Zara turns 1",
   "nameB": "",
   "hosts": "Mr & Mrs Hamza Khan",
   "familyA": "Mr & Mrs Hamza Khan",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "First Birthday",
     "date": "2026-12-19",
     "time": "4:00 PM",
     "venue": "The Garden Cafe, Lahore"
    }
   ]
  }
 },
 {
  "slug": "tohfa-e-rehmat",
  "name": "Tohfa-e-Rehmat",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/tohfa-e-rehmat/img/poster.webp",
  "thumb": "/brand/card-thumbs/tohfa-e-rehmat.webp",
  "sample": {
   "layout": "person",
   "wording": "muslim",
   "nameA": "Ahmed",
   "nameB": "",
   "hosts": "The Butt & Cheema Families",
   "familyA": "",
   "familyB": "",
   "message": "Ahmed means most praiseworthy, a name of the Prophet ﷺ.",
   "parents": "Saad & Amna",
   "dada": "Mr & Mrs Pervaiz Butt",
   "nana": "Mr & Mrs Tariq Cheema",
   "born": {
    "date": "1 Dec",
    "time": "10:10 am",
    "weight": "3.2 kg"
   },
   "events": [
    {
     "name": "Aqiqah",
     "date": "2026-12-07",
     "time": "1:00 PM",
     "venue": "Butt House, Sialkot"
    }
   ]
  }
 },
 {
  "slug": "zamzam",
  "name": "Zamzam",
  "occasion": "Umrah Mubarak",
  "group": "gathering",
  "poster": "/cards/zamzam/img/poster.webp",
  "thumb": "/brand/card-thumbs/zamzam.webp",
  "sample": {
   "layout": "events",
   "wording": "muslim",
   "nameA": "Mr & Mrs Shahid Mehmood",
   "nameB": "",
   "hosts": "The Mehmood Family",
   "familyA": "The Mehmood Family",
   "familyB": "",
   "message": "",
   "events": [
    {
     "name": "Umrah Mubarak gathering",
     "date": "2027-01-10",
     "time": "7:00 PM",
     "venue": "Mehmood House, Lahore"
    }
   ]
  }
 }
];
