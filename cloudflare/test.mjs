import app from './index.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {createHmac} from 'node:crypto'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0001.sql','utf8'))
const DB={prepare(q){return {bind(...a){return {first:()=>db.prepare(q).get(...a),run:()=>db.prepare(q).run(...a)}},all:()=>({results:db.prepare(q).all()})}},batch:arr=>arr.map(s=>s.run())}
const env={DB,ADMIN_PASSWORD:'x'.repeat(32),WIRE_API_KEY:'fake',WIRE_WEBHOOK_SECRET:'mock'}
const call=(route,body,h={})=>app.fetch(new Request('https://test/'+route,{method:body?'POST':'GET',body,headers:{origin:'https://test',Authorization:'Basic '+btoa('rainy:'+env.ADMIN_PASSWORD),'oai-authenticated-user-email':'test',...h}}),env)
new Function((await (await call('')).text()).split('<script>')[1].split('</script>')[0])
const device=(data={})=>app.fetch(new Request('https://test/api/device',{method:'POST',headers:{Authorization:'Bearer '+'a'.repeat(64)},body:JSON.stringify(data)}),env)
assert.equal((await (await device()).json()).enabled,false)
env.WIRE_QPAY_OPERATOR='test-operator'
const l=await (await device()).json()
assert.equal(l.active,true)
assert.equal(l.expires,(await (await device()).json()).expires)
assert.equal((await call('admin',null,{Authorization:''})).status,401)
assert.equal((await call('api/admin',null,{Authorization:''})).status,401)
const home=await (await call('')).text()
assert.ok(!home.includes('Миний эрх')&&!home.includes('>Админ<'))
assert.ok(home.indexOf('Windows татах')<home.indexOf('macOS татах')&&home.indexOf('macOS татах')<home.indexOf('Linux татах'))
global.fetch=async (url,o)=>{
const data=JSON.parse(o.body)
if(url.endsWith('intents')){assert.equal(data.amount,59900);assert.deepEqual(data.allowed_operators,['test-operator']);return Response.json({id:'pi_test',amount:59900,currency:'MNT'})}
assert.equal(data.operator,'test-operator')
return Response.json({id:'pi_test',next_action:{type:'qr',qr:{text:'test-qr-payload'}}})
}
assert.equal((await device({months:8})).status,403)
const bill=await (await device({months:6})).json()
assert.ok(bill.image.startsWith('data:image/gif;base64,'))
assert.equal((await (await device({order:bill.order})).json()).paid,false)
const data={id:'pi_test',charge:'ch_test',amount:59900,status:'succeeded',currency:'MNT'}
function send(d){
const b=JSON.stringify({type:'payment_intent.succeeded',data:d}),t=Math.floor(Date.now()/1000)
return call('api/wire',b,{'WirePayment-Signature':'t='+t+',v1='+createHmac('sha256','mock').update(t+'.'+b).digest('hex')})}
assert.equal((await call('api/wire','{}')).status,401)
assert.equal((await send({...data,amount:1})).status,400)
for(let i=0;i<2;i++)assert.equal((await send(data)).status,200)
const row=db.prepare('select * from licenses').get()
assert.equal(row.paid,59900)
assert.ok((row.expires-l.expires)/86400>180&&(row.expires-l.expires)/86400<185)
assert.equal((await (await device({order:bill.order})).json()).paid,true)
for(const action of ['block','resume']){
await call('api/admin',JSON.stringify({id:row.uid,action}))
assert.equal((await (await device()).json()).active,action==='resume')}
console.log("PASS")

const [d]=await (await call('api/admin')).json()
assert.equal(d.bills[0].begins,d.started+86400)
assert.equal(d.bills[0].ends,d.expires)
assert.ok(d.bills[0].paid)
assert.equal(d.changes.length,2)
assert.equal((await call('api/admin','{}',{origin:'https://external.test'})).status,403)
console.log('Dates, history and admin isolation PASS')
