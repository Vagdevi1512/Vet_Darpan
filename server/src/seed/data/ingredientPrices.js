// Regional price rows keyed by ingredient name; seed.js resolves the FK.
// Every ingredient has at least one national-average row (state=null,
// district=null), per the presentation Slide 16 minimum requirement.
module.exports = [
  { name: 'Maize grain', rows: [{ state: null, price: 22 }, { state: 'Telangana', price: 21 }, { state: 'Punjab', price: 20 }, { state: 'Maharashtra', price: 23 }] },
  { name: 'Wheat grain', rows: [{ state: null, price: 25 }, { state: 'Punjab', price: 24 }, { state: 'Uttar Pradesh', price: 23 }] },
  { name: 'Wheat straw', rows: [{ state: null, price: 8 }, { state: 'Punjab', price: 7 }, { state: 'Haryana', price: 7.5 }] },
  { name: 'Sorghum stover', rows: [{ state: null, price: 6 }, { state: 'Maharashtra', price: 5.5 }] },
  { name: 'Berseem fresh', rows: [{ state: null, price: 4 }, { state: 'Punjab', price: 3.5 }, { state: 'Haryana', price: 3.8 }] },
  { name: 'Lucerne fresh', rows: [{ state: null, price: 5 }, { state: 'Punjab', price: 4.5 }, { state: 'Rajasthan', price: 4.2 }] },
  { name: 'Soybean meal', rows: [{ state: null, price: 45 }, { state: 'Maharashtra', price: 44 }] },
  { name: 'Cotton seed meal', rows: [{ state: null, price: 38 }, { state: 'Maharashtra', price: 37 }, { state: 'Telangana', price: 39 }] },
  { name: 'Mustard cake', rows: [{ state: null, price: 32 }, { state: 'Punjab', price: 30 }, { state: 'Haryana', price: 31 }] },
  { name: 'Groundnut cake', rows: [{ state: null, price: 40 }, { state: 'Telangana', price: 38 }, { state: 'Andhra Pradesh', price: 39 }] },
  { name: 'Rice straw', rows: [{ state: null, price: 5 }, { state: 'Telangana', price: 4.5 }, { state: 'Andhra Pradesh', price: 4.8 }] },
  { name: 'Sugarcane bagasse', rows: [{ state: null, price: 3 }, { state: 'Maharashtra', price: 2.5 }, { state: 'Uttar Pradesh', price: 2.8 }] },
  { name: 'Mineral mix', rows: [{ state: null, price: 60 }, { state: 'Telangana', price: 58 }] },
  { name: 'Common salt', rows: [{ state: null, price: 12 }] },
  { name: 'Jowar grain', rows: [{ state: null, price: 24 }, { state: 'Telangana', price: 23 }, { state: 'Karnataka', price: 22 }] },
];
