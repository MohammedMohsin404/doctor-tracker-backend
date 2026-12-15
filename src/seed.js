require('dotenv').config();
const mongoose=require('mongoose'),{seedIfEmpty}=require('./seedData');
(async()=>{await mongoose.connect(process.env.MONGODB_URI);await seedIfEmpty();console.log('Seed complete: demo admin + doctors/patients if empty');await mongoose.disconnect()})();
