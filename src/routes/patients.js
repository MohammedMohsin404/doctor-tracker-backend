const r=require('express').Router(),Patient=require('../models/Patient');
const{parsePagination,dateFilter,esc}=require('../utils/pagination');
r.get('/',async(req,res,next)=>{try{
  const{page,limit,skip}=parsePagination(req.query);const f={...dateFilter(req.query)};
  if(req.query.condition)f.condition=req.query.condition;
  if(req.query.doctor)f.doctor=req.query.doctor;
  if(req.query.search){const rx=new RegExp(esc(req.query.search),'i');f.$or=[{name:rx},{condition:rx},{phone:rx}]}
  const[items,total]=await Promise.all([Patient.find(f).populate('doctor','name specialization hospital').sort({createdAt:-1}).skip(skip).limit(limit),Patient.countDocuments(f)]);
  res.json({items,page,limit,total,totalPages:Math.ceil(total/limit)||1});
}catch(e){next(e)}});
r.post('/',async(req,res,next)=>{try{res.status(201).json(await Patient.create(req.body))}catch(e){next(e)}});
r.put('/:id',async(req,res,next)=>{try{const p=await Patient.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true}).populate('doctor','name specialization');if(!p)return res.status(404).json({message:'Patient not found'});res.json(p)}catch(e){next(e)}});
r.delete('/:id',async(req,res,next)=>{try{const p=await Patient.findByIdAndDelete(req.params.id);if(!p)return res.status(404).json({message:'Patient not found'});res.json({message:'Patient deleted'})}catch(e){next(e)}});
module.exports=r;
