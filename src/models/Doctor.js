const mongoose=require('mongoose');
const s=new mongoose.Schema({name:{type:String,required:[true,'Name required'],trim:true},specialization:{type:String,required:true,trim:true},hospital:{type:String,required:true,trim:true},phone:{type:String,required:true,trim:true},email:{type:String,required:true,unique:true,lowercase:true,trim:true,match:[/^[^\s@]+@[^\s@]+\.[^\s@]+$/,'Valid email required']}},{timestamps:true});
s.index({name:'text',specialization:'text',hospital:'text'});s.index({specialization:1,createdAt:-1});s.index({createdAt:-1});
module.exports=mongoose.model('Doctor',s);
