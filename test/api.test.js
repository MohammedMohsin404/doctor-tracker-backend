process.env.JWT_SECRET='test-secret';process.env.DEMO_ADMIN_PASSWORD='test-admin-password';
const assert=require('assert'),mongoose=require('mongoose');
const {MongoMemoryServer}=require('mongodb-memory-server');
(async()=>{
  const mongo=await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  const {seedIfEmpty}=require('../src/seedData');await seedIfEmpty();
  const app=require('../src/app');
  const server=app.listen(0);const base=`http://127.0.0.1:${server.address().port}`;
  const j=async(p,o={})=>{const r=await fetch(base+p,{headers:{'Content-Type':'application/json',...(o.token?{Authorization:`Bearer ${o.token}`}:{})},...o});return{status:r.status,body:await r.json()}};
  let r=await j('/api/doctors');assert.equal(r.status,401);
  r=await j('/api/auth/login',{method:'POST',body:JSON.stringify({email:'admin@doctortracker.demo',password:'test-admin-password'})});assert.equal(r.status,200);const token=r.body.token;
  r=await j('/api/doctors?page=1&limit=5',{token});assert.equal(r.body.items.length,5);assert.ok(r.body.total>=15);
  r=await j('/api/doctors?search=Cardiology',{token});assert.ok(r.body.total>=1);
  r=await j('/api/doctors',{method:'POST',token,body:JSON.stringify({name:'Dr. Test',specialization:'Cardiology',hospital:'Test Hospital',phone:'+8801000000000',email:'test.doc@example.com'})});assert.equal(r.status,201);const docId=r.body._id;
  r=await j(`/api/doctors/${docId}/patients`,{method:'POST',token,body:JSON.stringify({name:'Test Patient',age:40,gender:'Male',condition:'Hypertension'})});assert.equal(r.status,201);const patId=r.body._id;
  r=await j('/api/patients?condition=Hypertension&page=1&limit=5',{token});assert.ok(r.body.total>=1);
  r=await j(`/api/patients/${patId}`,{method:'PUT',token,body:JSON.stringify({condition:'Diabetes'})});assert.equal(r.body.condition,'Diabetes');
  r=await j('/api/dashboard',{token});assert.ok(r.body.totalDoctors>=16&&r.body.totalPatients>=73&&r.body.patientsPerDoctor.length>0);
  r=await j(`/api/patients/${patId}`,{method:'DELETE',token});assert.equal(r.status,200);
  // Superadmin approval flow: demo admin is superadmin; new sign-up stays
  // pending and cannot sign in until approved; rejection blocks again.
  r=await j('/api/auth/me',{token});assert.equal(r.body.user.role,'superadmin');
  r=await j('/api/auth/register',{method:'POST',body:JSON.stringify({name:'New User',email:'new.user@example.com',password:'secret123'})});
  assert.equal(r.status,201);assert.equal(r.body.user.status,'pending');const newUserId=r.body.user.id;
  r=await j('/api/auth/login',{method:'POST',body:JSON.stringify({email:'new.user@example.com',password:'secret123'})});
  assert.equal(r.status,403);assert.equal(r.body.code,'ACCOUNT_PENDING');assert.ok(!r.body.token);
  r=await j('/api/users?status=pending',{token});assert.ok(r.body.items.some(u=>u.id===newUserId));assert.ok(r.body.summary.pending>=1);
  r=await j(`/api/users/${newUserId}/status`,{method:'PATCH',token,body:JSON.stringify({status:'approved'})});assert.equal(r.body.user.status,'approved');
  r=await j('/api/auth/login',{method:'POST',body:JSON.stringify({email:'new.user@example.com',password:'secret123'})});
  assert.equal(r.status,200);const userToken=r.body.token;
  r=await j('/api/users',{token:userToken});assert.equal(r.status,403); // not superadmin
  r=await j(`/api/users/${newUserId}/status`,{method:'PATCH',token,body:JSON.stringify({status:'rejected'})});assert.equal(r.body.user.status,'rejected');
  r=await j('/api/auth/login',{method:'POST',body:JSON.stringify({email:'new.user@example.com',password:'secret123'})});
  assert.equal(r.status,403);assert.equal(r.body.code,'ACCOUNT_REJECTED');
  r=await j('/api/doctors',{token:userToken});assert.equal(r.status,403); // rejected after sign-in loses access
  r=await j('/api/auth/google',{method:'POST',body:JSON.stringify({credential:'not-a-real-token'})});
  assert.ok([401,503].includes(r.status)); // invalid token, or Google not configured in tests
  console.log('API TESTS PASSED');
  server.close();await mongoose.disconnect();await mongo.stop();
})().catch(e=>{console.error(e);process.exit(1)});
