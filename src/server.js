require('dotenv').config();
const mongoose=require('mongoose'),app=require('./app'),{seedIfEmpty}=require('./seedData');
(async()=>{
  if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI is required');
  if(!process.env.JWT_SECRET)throw new Error('JWT_SECRET is required');
  await mongoose.connect(process.env.MONGODB_URI);
  if(process.env.SEED_ON_START!=='false')await seedIfEmpty();
  const port=process.env.PORT||5000;
  app.listen(port,()=>console.log(`Doctor Tracker API listening on ${port}`));
})().catch(e=>{console.error(e);process.exit(1)});
