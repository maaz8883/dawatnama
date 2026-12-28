// Generated from the licensed card collection by scripts/buildcards.py and scripts/cards-catalog.js. Edit those, not this file.
export type CardGroup = "wedding" | "to-be" | "aqiqah" | "bismillah" | "dua" | "gathering" | "birthday" | "anniversary";
export type CardSample = { wording: "muslim"; nameA: string; nameB: string; hosts: string; familyA: string; familyB: string; message: string; events: { name: string; date: string; time: string; venue: string }[] };
/** `sample`: the card takes the customer's own names, families and functions; these are its starting values. */
export type CardRow = { slug: string; name: string; occasion: string; group: CardGroup; poster: string; sample?: CardSample };
export const CARD_ROWS: CardRow[] = [
 {
  "slug": "aaina",
  "name": "Aaina",
  "occasion": "Bride to be",
  "group": "to-be",
  "poster": "/cards/aaina/img/poster.webp"
 },
 {
  "slug": "aarti",
  "name": "Aarti",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/aarti/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "poster": "/cards/badal/img/poster.webp"
 },
 {
  "slug": "bagh",
  "name": "Bagh",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/bagh/img/poster.webp"
 },
 {
  "slug": "bangles",
  "name": "Chooriyan",
  "occasion": "Mayun · Dholki · Mehndi",
  "group": "wedding",
  "poster": "/cards/bangles/poster.webp"
 },
 {
  "slug": "bhangra",
  "name": "Bhangra",
  "occasion": "Groom to be",
  "group": "to-be",
  "poster": "/cards/bhangra/img/poster.webp"
 },
 {
  "slug": "cake",
  "name": "Cake",
  "occasion": "Birthday Party",
  "group": "birthday",
  "poster": "/cards/cake/img/poster.webp",
  "sample": {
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
  "poster": "/cards/chadar/img/poster.webp"
 },
 {
  "slug": "chand-tara",
  "name": "Chand Tara",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/chand-tara/img/poster.webp"
 },
 {
  "slug": "chandni",
  "name": "Chandni",
  "occasion": "Mehfil-e-Bismillah",
  "group": "bismillah",
  "poster": "/cards/chandni/img/poster.webp"
 },
 {
  "slug": "chunri",
  "name": "Chunri",
  "occasion": "Bride to be",
  "group": "to-be",
  "poster": "/cards/chunri/img/poster.webp"
 },
 {
  "slug": "dastak",
  "name": "Dastak",
  "occasion": "Baraat",
  "group": "wedding",
  "poster": "/cards/dastak/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "poster": "/cards/drum-night/poster.webp"
 },
 {
  "slug": "dulha-raja",
  "name": "Dulha Raja",
  "occasion": "Groom to be",
  "group": "to-be",
  "poster": "/cards/dulha-raja/img/poster.webp"
 },
 {
  "slug": "emerald-seal",
  "name": "Emerald Seal",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/emerald-seal/img/poster.webp",
  "sample": {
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
  "poster": "/cards/fajr/img/poster.webp"
 },
 {
  "slug": "fanoos",
  "name": "Fanoos",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/fanoos/img/poster.webp",
  "sample": {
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
  "poster": "/cards/gajra/img/poster.webp"
 },
 {
  "slug": "gathbandhan",
  "name": "Gathbandhan",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/gathbandhan/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "poster": "/cards/ghilaf/img/poster.webp"
 },
 {
  "slug": "ghodi",
  "name": "Ghodi",
  "occasion": "Groom to be",
  "group": "to-be",
  "poster": "/cards/ghodi/img/poster.webp"
 },
 {
  "slug": "girja",
  "name": "Girja",
  "occasion": "Holy Matrimony",
  "group": "wedding",
  "poster": "/cards/girja/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "poster": "/cards/gulab-ki-tokri/img/poster.webp"
 },
 {
  "slug": "gulab-thaal",
  "name": "Gulab Thaal",
  "occasion": "Dua-e-Khair",
  "group": "dua",
  "poster": "/cards/gulab-thaal/img/poster.webp"
 },
 {
  "slug": "gulabi-parda",
  "name": "Gulabi Parda",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/gulabi-parda/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "poster": "/brand/card-posters/henna-vine.webp"
 },
 {
  "slug": "iftar",
  "name": "Iftar",
  "occasion": "Dawat-e-Iftar",
  "group": "gathering",
  "poster": "/cards/iftar/img/poster.webp",
  "sample": {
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
  "poster": "/cards/itr/img/poster.webp"
 },
 {
  "slug": "jasmine-veil",
  "name": "Sehra",
  "occasion": "Nikah · Baraat · Walima",
  "group": "wedding",
  "poster": "/cards/jasmine-veil/poster.webp"
 },
 {
  "slug": "jewel-box",
  "name": "Kangan Box",
  "occasion": "Nikah · Baraat · Walima",
  "group": "wedding",
  "poster": "/cards/jewel-box/poster.webp"
 },
 {
  "slug": "jharokha-subah",
  "name": "Jharokha Subah",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/jharokha-subah/img/poster.webp"
 },
 {
  "slug": "jhoomar",
  "name": "Jhoomar",
  "occasion": "Dua-e-Khair",
  "group": "dua",
  "poster": "/cards/jhoomar/img/poster.webp"
 },
 {
  "slug": "kabootar",
  "name": "Kabootar",
  "occasion": "Holy Matrimony",
  "group": "wedding",
  "poster": "/cards/kabootar/img/poster.webp",
  "sample": {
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
  "poster": "/cards/kaleeray/img/poster.webp"
 },
 {
  "slug": "kashi",
  "name": "Kashi",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/kashi/img/poster.webp",
  "sample": {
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
  "poster": "/cards/kashti/img/poster.webp"
 },
 {
  "slug": "khat",
  "name": "Khat",
  "occasion": "Anniversary",
  "group": "anniversary",
  "poster": "/cards/khat/img/poster.webp",
  "sample": {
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
  "poster": "/cards/kulla/img/poster.webp"
 },
 {
  "slug": "labbaik",
  "name": "Labbaik",
  "occasion": "Hajj Mubarak",
  "group": "gathering",
  "poster": "/cards/labbaik/img/poster.webp",
  "sample": {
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
  "poster": "/cards/lori/img/poster.webp"
 },
 {
  "slug": "mehndi-raat",
  "name": "Mehndi Raat",
  "occasion": "Mehndi",
  "group": "wedding",
  "poster": "/cards/mehndi-raat/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "poster": "/cards/palna/img/poster.webp"
 },
 {
  "slug": "payal",
  "name": "Payal",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/payal/img/poster.webp"
 },
 {
  "slug": "pehla-kapra",
  "name": "Pehla Kapra",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/pehla-kapra/img/poster.webp"
 },
 {
  "slug": "phoolon-ki-chadar",
  "name": "Phoolon ki Chadar",
  "occasion": "Bride to be",
  "group": "to-be",
  "poster": "/cards/phoolon-ki-chadar/img/poster.webp"
 },
 {
  "slug": "potli",
  "name": "Potli",
  "occasion": "Mehndi",
  "group": "wedding",
  "poster": "/cards/potli/img/poster.webp",
  "sample": {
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
  "poster": "/cards/qandeel/img/poster.webp"
 },
 {
  "slug": "qubool",
  "name": "Qubool",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/qubool/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "poster": "/cards/rehal/img/poster.webp"
 },
 {
  "slug": "resham",
  "name": "Resham",
  "occasion": "Dua-e-Khair",
  "group": "dua",
  "poster": "/cards/resham/img/poster.webp"
 },
 {
  "slug": "rose-sleeve",
  "name": "Rose Sleeve",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/rose-sleeve/img/poster.webp",
  "sample": {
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
  "poster": "/brand/card-posters/rose-window.webp"
 },
 {
  "slug": "saat-dane",
  "name": "Saat Dane",
  "occasion": "Aqiqah",
  "group": "aqiqah",
  "poster": "/cards/saat-dane/img/poster.webp"
 },
 {
  "slug": "saat-phere",
  "name": "Saat Phere",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/saat-phere/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "poster": "/cards/shahad/img/poster.webp"
 },
 {
  "slug": "shahi-khat",
  "name": "Shahi Khat",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/shahi-khat/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "poster": "/cards/sharbat/img/poster.webp"
 },
 {
  "slug": "sheesh-mahal",
  "name": "Sheesh Mahal",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/sheesh-mahal/img/poster.webp",
  "sample": {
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
  "poster": "/cards/sherwani/img/poster.webp"
 },
 {
  "slug": "shubh-aarambh",
  "name": "Shubh Aarambh",
  "occasion": "Shaadi",
  "group": "wedding",
  "poster": "/cards/shubh-aarambh/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "slug": "sitara",
  "name": "Sitara",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/sitara/img/poster.webp"
 },
 {
  "slug": "subh",
  "name": "Subh",
  "occasion": "Dua-e-Khair",
  "group": "dua",
  "poster": "/cards/subh/img/poster.webp"
 },
 {
  "slug": "surprise",
  "name": "Surprise",
  "occasion": "Birthday Party",
  "group": "birthday",
  "poster": "/cards/surprise/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "poster": "/cards/tasbeeh/img/poster.webp"
 },
 {
  "slug": "the-arch",
  "name": "The Arch",
  "occasion": "Nikah",
  "group": "wedding",
  "poster": "/cards/the-arch/img/poster.webp",
  "sample": {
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
  "sample": {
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
  "sample": {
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
  "poster": "/cards/titli/img/poster.webp"
 },
 {
  "slug": "tohfa",
  "name": "Tohfa",
  "occasion": "Birthday Party",
  "group": "birthday",
  "poster": "/cards/tohfa/img/poster.webp",
  "sample": {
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
  "poster": "/cards/tohfa-e-rehmat/img/poster.webp"
 },
 {
  "slug": "zamzam",
  "name": "Zamzam",
  "occasion": "Umrah Mubarak",
  "group": "gathering",
  "poster": "/cards/zamzam/img/poster.webp",
  "sample": {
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
