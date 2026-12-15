const r=require('express').Router(),jwt=require('jsonwebtoken'),User=require('../models/User'),auth=require('../middleware/auth');
r.post('/login',async(req,res,next)=>{try{
  const{email,password}=req.body||{};
  if(!email||!password)return res.status(400).json({message:'Email and password are required'});
  const user=await User.findOne({email:email.toLowerCase()}).select('+password');
  if(!user||!(await user.comparePassword(password)))return res.status(401).json({message:'Invalid email or password'});
  const token=jwt.sign({id:user._id,email:user.email,name:user.name},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'7d'});
  res.json({token,user:{id:user._id,name:user.name,email:user.email}});
}catch(e){next(e)}});
r.get('/me',auth,(req,res)=>res.json({user:req.user}));
module.exports=r;
