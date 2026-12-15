const User=require('./models/User'),Doctor=require('./models/Doctor'),Patient=require('./models/Patient');
const specs=['Cardiology','Neurology','Pediatrics','Orthopedics','Dermatology','General Medicine','Gynecology','Ophthalmology'];
const hospitals=['Dhaka Medical College Hospital','Square Hospital','United Hospital','Evercare Hospital Dhaka','Labaid Specialized Hospital'];
const conditions=['Hypertension','Diabetes','Asthma','Migraine','Back Pain','Fever','Skin Allergy','Heart Disease','Arthritis','Thyroid Disorder'];
const first=['Arif','Nusrat','Tanvir','Farhana','Rahim','Sharmin','Imran','Sabrina','Kamal','Ruma','Hasan','Mitu','Shakib','Priya','Anik','Laila','Rifat','Tania','Naim','Sumaiya'];
const last=['Rahman','Ahmed','Chowdhury','Islam','Khan','Hossain','Akter','Das','Sarkar','Mia'];
async function seedIfEmpty(){
  const demoAdmin=await User.findOne({email:'admin@doctortracker.demo'});
  if(!demoAdmin)
    await User.create({name:'Demo Superadmin',email:'admin@doctortracker.demo',password:'Doctor@123',role:'superadmin',status:'approved'});
  else if(demoAdmin.role!=='superadmin'||demoAdmin.status!=='approved'){
    demoAdmin.role='superadmin';demoAdmin.status='approved';await demoAdmin.save();
  }
  if(await Doctor.countDocuments()>0) return;
  const doctors=[];
  for(let i=0;i<16;i++){
    const name=`Dr. ${first[i]} ${last[i%last.length]}`;
    doctors.push(await Doctor.create({name,specialization:specs[i%specs.length],hospital:hospitals[i%hospitals.length],phone:`+8801${700000000+i*137}`,email:`doctor${i+1}@doctortracker.demo`,createdAt:new Date(Date.now()-(i*3+1)*864e5)}));
  }
  const patients=[];
  for(let i=0;i<72;i++){
    patients.push({name:`${first[(i*7)%20]} ${last[(i*3)%10]}`,age:5+(i*7)%80,gender:i%2?'Female':'Male',phone:`+8801${800000000+i*211}`,condition:conditions[i%conditions.length],doctor:doctors[i%16]._id,createdAt:new Date(Date.now()-(i%45)*864e5)});
  }
  await Patient.insertMany(patients);
}
module.exports={seedIfEmpty};
