const mongoose=require('mongoose');
const s=new mongoose.Schema({name:{type:String,required:true,trim:true},age:{type:Number,min:0,max:130},gender:{type:String,enum:['Male','Female','Other','']},phone:{type:String,trim:true},condition:{type:String,required:true,trim:true},doctor:{type:mongoose.Schema.Types.ObjectId,ref:'Doctor',required:true}},{timestamps:true});
s.index({name:'text',condition:'text'});s.index({doctor:1,createdAt:-1});s.index({condition:1,createdAt:-1});s.index({createdAt:-1});
module.exports=mongoose.model('Patient',s);
