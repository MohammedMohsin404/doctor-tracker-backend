const r=require('express').Router(),Doctor=require('../models/Doctor'),Patient=require('../models/Patient');
r.get('/',async(req,res,next)=>{try{
  const since=new Date(Date.now()-30*864e5);
  const[totalDoctors,totalPatients,patientsPerDoctor,byCondition,trend,recentDoctors,recentPatients]=await Promise.all([
    Doctor.countDocuments(),Patient.countDocuments(),
    Patient.aggregate([{$group:{_id:'$doctor',patients:{$sum:1}}},{$lookup:{from:'doctors',localField:'_id',foreignField:'_id',as:'doctor'}},{$unwind:'$doctor'},{$project:{_id:0,doctorId:'$_id',name:'$doctor.name',specialization:'$doctor.specialization',patients:1}},{$sort:{patients:-1}}]),
    Patient.aggregate([{$group:{_id:'$condition',count:{$sum:1}}},{$sort:{count:-1}}]),
    Patient.aggregate([{$match:{createdAt:{$gte:since}}},{$group:{_id:{$dateToString:{format:'%Y-%m-%d',date:'$createdAt'}},patients:{$sum:1}}},{$sort:{_id:1}}]),
    Doctor.countDocuments({createdAt:{$gte:since}}),Patient.countDocuments({createdAt:{$gte:since}})
  ]);
  res.json({totalDoctors,totalPatients,patientsPerDoctor,byCondition:byCondition.map(x=>({condition:x._id,count:x.count})),trend:trend.map(x=>({date:x._id,patients:x.patients})),last30Days:{doctors:recentDoctors,patients:recentPatients}});
}catch(e){next(e)}});
module.exports=r;
