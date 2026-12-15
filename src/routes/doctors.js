const r=require('express').Router(),Doctor=require('../models/Doctor'),Patient=require('../models/Patient');
const{parsePagination,dateFilter,esc}=require('../utils/pagination');
r.get('/',async(req,res,next)=>{try{
  const{page,limit,skip}=parsePagination(req.query);const f={...dateFilter(req.query)};
  if(req.query.specialization)f.specialization=req.query.specialization;
  if(req.query.hospital)f.hospital=req.query.hospital;
  if(req.query.search){const rx=new RegExp(esc(req.query.search),'i');f.$or=[{name:rx},{specialization:rx},{hospital:rx},{email:rx}]}
  const[items,total]=await Promise.all([Doctor.find(f).sort({createdAt:-1}).skip(skip).limit(limit).lean(),Doctor.countDocuments(f)]);
  const counts=await Patient.aggregate([{$group:{_id:'$doctor',count:{$sum:1}}}]);
  const map=Object.fromEntries(counts.map(c=>[String(c._id),c.count]));
  res.json({items:items.map(d=>({...d,patientCount:map[String(d._id)]||0})),page,limit,total,totalPages:Math.ceil(total/limit)||1});
}catch(e){next(e)}});
r.post('/',async(req,res,next)=>{try{res.status(201).json(await Doctor.create(req.body))}catch(e){next(e)}});
r.get('/:id',async(req,res,next)=>{try{const d=await Doctor.findById(req.params.id);if(!d)return res.status(404).json({message:'Doctor not found'});res.json(d)}catch(e){next(e)}});
r.put('/:id',async(req,res,next)=>{try{const d=await Doctor.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true});if(!d)return res.status(404).json({message:'Doctor not found'});res.json(d)}catch(e){next(e)}});
r.delete('/:id',async(req,res,next)=>{try{const d=await Doctor.findByIdAndDelete(req.params.id);if(!d)return res.status(404).json({message:'Doctor not found'});await Patient.deleteMany({doctor:d._id});res.json({message:'Doctor deleted'})}catch(e){next(e)}});
r.get('/:id/patients',async(req,res,next)=>{try{
  const doctor=await Doctor.findById(req.params.id);if(!doctor)return res.status(404).json({message:'Doctor not found'});
  const{page,limit,skip}=parsePagination(req.query);const f={doctor:doctor._id,...dateFilter(req.query)};
  if(req.query.condition)f.condition=req.query.condition;
  if(req.query.search){const rx=new RegExp(esc(req.query.search),'i');f.$or=[{name:rx},{condition:rx}]}
  const[items,total]=await Promise.all([Patient.find(f).sort({createdAt:-1}).skip(skip).limit(limit),Patient.countDocuments(f)]);
  res.json({doctor,items,page,limit,total,totalPages:Math.ceil(total/limit)||1});
}catch(e){next(e)}});
r.post('/:id/patients',async(req,res,next)=>{try{
  const doctor=await Doctor.findById(req.params.id);if(!doctor)return res.status(404).json({message:'Doctor not found'});
  res.status(201).json(await Patient.create({...req.body,doctor:doctor._id}));
}catch(e){next(e)}});
module.exports=r;
