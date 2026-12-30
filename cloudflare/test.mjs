import app from './index.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {createHmac} from 'node:crypto'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0001.sql','utf8'))
const DB={prepare(q){return {run:()=>db.exec(q),bind(...a){return {first:()=>db.prepare(q).get(...a),run:()=>db.prepare(q).run(...a)}},all:()=>({results:db.prepare(q).all()})}},batch:arr=>arr.map(s=>s.run())}
const env={DB,ADMIN_PASSWORD:'x'.repeat(32),WIRE_API_KEY:'',WIRE_WEBHOOK_SECRET:'mock'}
let session=''
const call=(route,body,h={})=>app.fetch(new Request('https://test/'+route,{method:body?'POST':'GET',body,headers:{origin:'https://test',cookie:session,'oai-authenticated-user-email':'test',...h}}),env)
new Function((await (await call('')).text()).split('<script>')[1].split('</script>')[0])
const device=(data={})=>app.fetch(new Request('https://test/api/device',{method:'POST',headers:{Authorization:'Bearer '+'a'.repeat(64)},body:JSON.stringify(data)}),env)
assert.equal((await (await device()).json()).enabled,false)
env.WIRE_API_KEY='fake'
const l=await (await device()).json()
assert.equal(l.active,true)
assert.equal(l.expires,(await (await device()).json()).expires)
assert.match(await (await call('admin')).text(),/Админ нэвтрэх/)
assert.equal((await call('api/admin',null,{Authorization:''})).status,401)
const login=(name,password)=>call('api/admin/login',JSON.stringify({name,password}))
const first=await login('rainy',env.ADMIN_PASSWORD)
assert.equal(first.status,200)
session=first.headers.get('set-cookie').split(';')[0]
assert.match(session,/^__Host-sor=[a-f0-9]{64}$/)
new Function((await (await call('admin')).text()).split('<script>')[1].split('</script>')[0])
const home=await (await call('')).text()
assert.ok(!home.includes('Миний эрх')&&!home.includes('>Админ<'))
assert.ok(home.indexOf('Windows татах')<home.indexOf('macOS татах')&&home.indexOf('macOS татах')<home.indexOf('Linux татах'))
global.fetch=async (url,o)=>{
const data=JSON.parse(o.body)
if(url.endsWith('intents')){assert.equal(data.amount,59900);assert.equal(data.allowed_operators,undefined);return Response.json({id:'pi_test',amount:59900,currency:'MNT'})}
assert.equal(data.operator,undefined)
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
const second=(data={})=>app.fetch(new Request('https://test/api/device',{method:'POST',headers:{Authorization:'Bearer '+'b'.repeat(64)},body:JSON.stringify(data)}),env).then(r=>r.json())
const secondStart=await second({platform:'windows'})
assert.notEqual(secondStart.reference,l.reference)
assert.equal(secondStart.expires-secondStart.started,86400)
assert.equal((await second({order:bill.order})).paid,false)
db.exec("update licenses set expires=unixepoch()-1 where paid=0")
assert.equal((await second()).active,false)
for(const [months,amount] of [[1,11900],[12,89900]]){
const id='pi_month_'+months
global.fetch=async(url,o)=>{
if(url.endsWith('intents')){assert.equal(JSON.parse(o.body).amount,amount);return Response.json({id,amount,currency:'MNT'})}
return Response.json({id,next_action:{type:'qr',qr:{text:'trial'+months}}})
}
const x=await second({months})
assert.equal(x.amount,amount)
assert.ok(x.image.startsWith('data:image/gif;base64,'))
const payment={...data,id,charge:'ch_'+months,amount}
assert.equal((await send(payment)).status,200)
const end=(await second({order:id})).expires
assert.equal((await second()).active,true)
assert.equal((await send(payment)).status,200)
assert.equal((await second()).expires,end)
assert.equal((await device()).status,200)
}
const history=db.prepare("select begins,ends from orders where id like 'pi_month_%' order by months").all()
assert.equal(history[0].ends,history[1].begins)
assert.equal((await (await device()).json()).expires,row.expires)
console.log('PASS all three durations, trial expiry, replay, early renewal, separate devices')
db.prepare("UPDATE licenses SET expires=? WHERE uid=?").run(Date.parse('2028-01-31T06:00:00+08:00')/1000,row.uid)
await call('api/admin',JSON.stringify({id:row.uid,action:'extend'}))
assert.equal((await (await device()).json()).expires,Date.parse('2028-02-29T06:00:00+08:00')/1000)
console.log('PASS Ulaanbaatar leap-year month-end')
const account=(name,current,password='',confirm=password)=>call('api/admin/account',JSON.stringify({name,current,password,confirm}))
assert.equal((await account('new','bad')).status,403)
assert.equal((await account('new',env.ADMIN_PASSWORD,'short')).status,400)
assert.equal((await account('new',env.ADMIN_PASSWORD,'secure-testing-123','different')).status,400)
assert.equal((await account('Бороо',env.ADMIN_PASSWORD)).status,200)
assert.equal((await call('api/admin')).status,401)
assert.equal((await login('rainy',env.ADMIN_PASSWORD)).status,401)
session=(await login('Бороо',env.ADMIN_PASSWORD)).headers.get('set-cookie').split(';')[0]
assert.equal((await account('Бороо',env.ADMIN_PASSWORD,'secure-testing-123')).status,200)
assert.equal((await login('Бороо',env.ADMIN_PASSWORD)).status,401)
assert.equal((await call('api/admin')).status,401)
session=(await login('Бороо','secure-testing-123')).headers.get('set-cookie').split(';')[0]
assert.equal((await call('api/admin')).status,200)
await call('api/admin/logout','{}')
assert.equal((await call('api/admin')).status,401)
console.log('PASS rename, password change, old login revoked, logout')
