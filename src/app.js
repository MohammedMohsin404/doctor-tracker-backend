const express=require('express'),cors=require('cors'),auth=require('./middleware/auth');
const app=express();
const origins=(process.env.CLIENT_URL||'http://localhost:3000').split(',').map(s=>s.trim());
app.use(cors({origin:(o,cb)=>cb(null,!o||origins.includes(o)||/\.vercel\.app$/.test(new URL(o).hostname))}));
app.use(express.json());
app.get('/',(req,res)=>res.json({name:'Doctor Tracker API',status:'ok'}));
app.get('/api/health',(req,res)=>res.json({status:'ok',timestamp:new Date().toISOString()}));
app.use('/api/auth',require('./routes/auth'));
app.use('/api/doctors',auth,require('./routes/doctors'));
app.use('/api/patients',auth,require('./routes/patients'));
app.use('/api/dashboard',auth,require('./routes/dashboard'));
app.use((req,res)=>res.status(404).json({message:'Route not found'}));
app.use((err,req,res,next)=>{
  if(err.name==='ValidationError')return res.status(400).json({message:Object.values(err.errors).map(e=>e.message).join(', ')});
  if(err.code===11000)return res.status(409).json({message:'A record with this email already exists'});
  if(err.name==='CastError')return res.status(400).json({message:'Invalid id'});
  console.error(err);res.status(500).json({message:'Server error'});
});
module.exports=app;
