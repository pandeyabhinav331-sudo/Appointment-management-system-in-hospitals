const {useState,useEffect,useMemo}=React, html=htm.bind(React.createElement);
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const isoOf=o=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const lbl=iso=>new Date(iso+'T00:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const SLOTS=['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM','04:30 PM'];
const DEPTS=[['Cardiology','❤️','Heart and blood pressure care'],['Neurology','🧠','Headaches, nerves and stroke care'],['Orthopedics','🦴','Bones, joints and sports injuries'],['Pediatrics','🧒','Healthcare for infants and children'],['Dermatology','🧴','Skin, hair and nail conditions'],['General Medicine','🩺','First check-ups and everyday illness']];
const D0=[[1,'Dr. Ananya Sharma','Cardiology',12,4.9,800],[2,'Dr. Rohan Mehta','Neurology',15,4.8,1000],[3,'Dr. Priya Nair','Pediatrics',9,4.9,600],[4,'Dr. Vikram Singh','Orthopedics',18,4.7,900],[5,'Dr. Sneha Kapoor','Dermatology',8,4.6,700],[6,'Dr. Arjun Reddy','General Medicine',10,4.8,500],[7,'Dr. Meera Iyer','General Medicine',11,4.7,650],[8,'Dr. Kabir Khan','Cardiology',7,4.5,750]].map(([id,name,dept,exp,rate,fee])=>({id,name,dept,exp,rate,fee,avail:true}));
const SEED=()=>[[1,1,'Rahul Verma',1,'10:00 AM','Chest discomfort','Upcoming'],[2,1,'Neha Gupta',1,'11:30 AM','Routine ECG','Upcoming'],[3,3,'Aarav Jain',2,'09:30 AM','Fever for 3 days','Upcoming'],[4,2,'Sunita Rao',0,'02:30 PM','Migraine follow-up','Upcoming'],[5,4,'Karan Malhotra',-2,'04:00 PM','Knee pain','Completed']].map(([id,docId,patient,o,time,reason,status])=>({id,docId,patient,date:isoOf(o),time,reason,status}));
const ld=(k,d)=>{try{const v=localStorage.getItem('careslot_'+k);return v?JSON.parse(v):d}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem('careslot_'+k,JSON.stringify(v))}catch(e){}};
const store={s:{user:ld('user',null),appts:ld('appts',SEED()),docs:ld('docs',D0),notes:ld('notes',[])},L:new Set(),
 set(p){store.s={...store.s,...p};Object.keys(p).forEach(k=>sv(k,store.s[k]));store.L.forEach(f=>f())}};
const useS=()=>{const[,f]=useState(0);useEffect(()=>{const g=()=>f(x=>x+1);store.L.add(g);return()=>{store.L.delete(g)}},[]);return store.s};
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;$('#toasts').appendChild(t);setTimeout(()=>t.remove(),3200)}
function notify(m){store.set({notes:[{t:m,at:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})},...store.s.notes].slice(0,12)});toast(m)}
const go=h=>{location.hash=h};
const hue=id=>(id*47+160)%360;
const Av=({d})=>html`<div className="av" style=${{background:`hsl(${hue(d.id)} 55% 34%)`}}>${d.name.replace('Dr. ','').split(' ').map(w=>w[0]).join('')}</div>`;

/* ---------- Header widgets ---------- */
function Bell(){const{notes}=useS();const[o,setO]=useState(false);
 return html`<button className="ib" aria-label="Notifications" onClick=${()=>setO(!o)}>🔔${notes.length>0&&html`<span className="dot">${notes.length}</span>`}</button>
 ${o&&html`<div className="pop"><b>Notifications</b>${notes.length?notes.map((n,i)=>html`<p key=${i}>${n.t}<br/><span className="mut" style=${{fontSize:12}}>${n.at}</span></p>`):html`<p className="mut">Nothing yet. Booking confirmations and reminders show up here.</p>`}${notes.length>0&&html`<button className="btn o s" style=${{marginTop:8}} onClick=${()=>store.set({notes:[]})}>Clear all</button>`}</div>`}`}
function AuthBtn(){const{user}=useS();
 return user?html`<button className="btn o s" onClick=${()=>{store.set({user:null});toast('You have been logged out');go('#home')}}>Log out (${user.name.split(' ')[0]})</button>`:html`<a className="btn s" href="#login">Log in</a>`}

/* ---------- Booking modal ---------- */
function Book({doc,appt,onClose}){
 const{appts,user}=useS();useEffect(()=>{const k=e=>e.key==='Escape'&&onClose();addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);const days=useMemo(()=>[0,1,2,3,4,5,6].map(isoOf),[]);
 const[date,setDate]=useState(appt?appt.date:days[0]);const[time,setTime]=useState(appt?appt.time:'');const[reason,setReason]=useState(appt?appt.reason:'');const[err,setErr]=useState('');
 const taken=t=>appts.some(a=>a.docId===doc.id&&a.date===date&&a.time===t&&a.status!=='Cancelled'&&(!appt||a.id!==appt.id));
 const confirm=()=>{
  if(!time)return setErr('Choose a time slot to continue.');
  if(reason.trim().length<3)return setErr('Add a short reason for your visit.');
  if(appt){store.set({appts:appts.map(a=>a.id===appt.id?{...a,date,time,reason}:a)});notify(`Rescheduled: ${doc.name}, ${lbl(date)} at ${time}`)}
  else{store.set({appts:[...appts,{id:Date.now(),docId:doc.id,patient:user.name,date,time,reason,status:'Upcoming'}]});notify(`Confirmed: ${doc.name}, ${lbl(date)} at ${time}. We will remind you the day before.`)}
  onClose()};
 return html`<div className="ov" onClick=${e=>e.target===e.currentTarget&&onClose()}><div className="md" role="dialog" aria-modal="true">
  <div className="row" style=${{alignItems:'center',marginBottom:6}}><${Av} d=${doc}/><div><h3>${appt?'Reschedule with':'Book'} ${doc.name}</h3><span className="mut">${doc.dept} · ₹${doc.fee} consultation</span></div></div>
  <label>Day</label><div className="days">${days.map(d=>html`<button key=${d} className=${'slot'+(d===date?' on':'')} onClick=${()=>{setDate(d);setTime('')}}>${lbl(d)}</button>`)}</div>
  <label>Time</label><div className="slots">${SLOTS.map(t=>html`<button key=${t} disabled=${taken(t)} className=${'slot'+(t===time?' on':'')} onClick=${()=>setTime(t)}>${t}</button>`)}</div>
  <label htmlFor="rs">Reason for visit</label><input id="rs" className="in" value=${reason} onChange=${e=>setReason(e.target.value)} placeholder="For example, regular check-up"/>
  ${err&&html`<div className="err" role="alert">${err}</div>`}
  <div className="row" style=${{marginTop:20}}><button className="btn" onClick=${confirm}>${appt?'Save new time':'Confirm appointment'}</button><button className="btn o" onClick=${onClose}>Close</button></div></div></div>`}

/* ---------- Doctors ---------- */
function Doctors(){const{docs,user}=useS();const[q,setQ]=useState('');const[dp,setDp]=useState('All');const[sel,setSel]=useState(null);
 const list=docs.filter(d=>(dp==='All'||d.dept===dp)&&d.name.toLowerCase().includes(q.toLowerCase()));
 const depts=['All',...new Set(docs.map(d=>d.dept))];
 const book=d=>{if(!user){toast('Log in as a patient to book.');return go('#login')}if(user.role!=='patient')return toast('Only patient accounts can book appointments.');setSel(d)};
 return html`<div className="chips" style=${{marginTop:22}}><input className="in" style=${{maxWidth:320}} placeholder="Search by doctor name" aria-label="Search doctors" value=${q} onChange=${e=>setQ(e.target.value)}/>${depts.map(d=>html`<button key=${d} className=${'chip'+(d===dp?' on':'')} onClick=${()=>setDp(d)}>${d}</button>`)}</div>
 <div className="grid">${list.map(d=>html`<div key=${d.id} className="card dc"><div className="top"><${Av} d=${d}/><div><h3>${d.name}</h3><span className="mut">${d.dept}</span></div></div>
  <div className="meta"><span>★ ${d.rate} · ${d.exp} yrs experience</span><b style=${{color:'var(--tx)'}}>₹${d.fee}</b></div>
  <button className="btn" disabled=${!d.avail} onClick=${()=>book(d)}>${d.avail?'Book appointment':'Not taking bookings'}</button></div>`)}</div>
 ${list.length===0&&html`<p className="mut" style=${{marginTop:24}}>No doctors match that search. Try another name or choose All departments.</p>`}
 ${sel&&html`<${Book} doc=${sel} onClose=${()=>setSel(null)}/>`}`}

/* ---------- Login / Register ---------- */
function Login(){const[role,setRole]=useState('patient');const[reg,setReg]=useState(false);const[f,setF]=useState({name:'',email:'',pw:''});const[err,setErr]=useState('');
 const up=k=>e=>setF({...f,[k]:e.target.value});
 const submit=e=>{e.preventDefault();
  if(reg&&role==='patient'&&f.name.trim().length<2)return setErr('Enter your full name.');
  if(!/^\S+@\S+\.\S+$/.test(f.email))return setErr('Enter a valid email address, like name@example.com.');
  if(f.pw.length<6)return setErr('Password needs at least 6 characters.');
  const name=role==='doctor'?'Dr. Ananya Sharma':role==='admin'?'Admin Desk':(f.name.trim()||f.email.split('@')[0].replace(/[._]/g,' ').replace(/\b\w/g,c=>c.toUpperCase()));
  store.set({user:{role,name,email:f.email}});toast(reg?'Account created. Welcome, '+name.split(' ')[0]+'!':'Welcome back, '+name.split(' ')[0]+'.');setErr('');go('#dashboard')};
 return html`<div className="auth card"><h2>${reg?'Create your account':'Log in'}</h2><p className="mut" style=${{marginBottom:16}}>Demo mode: any valid email and a 6+ character password will work.</p>
 <div className="tabs" role="tablist">${['patient','doctor','admin'].map(r=>html`<button key=${r} type="button" className=${r===role?'on':''} onClick=${()=>{setRole(r);setReg(false)}}>${r[0].toUpperCase()+r.slice(1)}</button>`)}</div>
 <form onSubmit=${submit} noValidate>${reg&&role==='patient'&&html`<div><label htmlFor="ln">Full name</label><input id="ln" className="in" value=${f.name} onChange=${up('name')}/></div>`}
  <label htmlFor="le">Email</label><input id="le" type="email" className="in" value=${f.email} onChange=${up('email')}/>
  <label htmlFor="lp">Password</label><input id="lp" type="password" className="in" value=${f.pw} onChange=${up('pw')}/>
  ${err&&html`<div className="err" role="alert">${err}</div>`}
  <button className="btn" style=${{width:'100%',marginTop:18}}>${reg?'Create account':'Log in'}</button></form>
 ${role==='patient'&&html`<p className="mut" style=${{marginTop:14,textAlign:'center'}}>${reg?'Already registered?':'New here?'} <a href="#login" style=${{color:'var(--pri)',fontWeight:700}} onClick=${e=>{e.preventDefault();setReg(!reg)}}>${reg?'Log in':'Create an account'}</a></p>`}</div>`}

/* ---------- Dashboards ---------- */
const Row=({a,docs,children})=>{const d=docs.find(x=>x.id===a.docId)||{name:'Doctor',dept:''};
 return html`<div className="ap"><div className="i"><b>${d.name}</b> <span className="mut">· ${a.patient}</span><div className="mut" style=${{fontSize:14}}>${lbl(a.date)} at ${a.time} · ${a.reason}</div></div><span className=${'badge '+a.status}>${a.status}</span><div className="row">${children}</div></div>`};
const Empty=({t})=>html`<p className="mut" style=${{padding:'18px 0'}}>${t}</p>`;
const Stat=({n,l})=>html`<div className="stat"><b>${n}</b><span className="mut">${l}</span></div>`;
function Patient(){const{appts,docs,user}=useS();const[r,setR]=useState(null);
 const mine=appts.filter(a=>a.patient===user.name).sort((a,b)=>a.date.localeCompare(b.date));const up=mine.filter(a=>a.status==='Upcoming');
 const cancel=a=>{store.set({appts:appts.map(x=>x.id===a.id?{...x,status:'Cancelled'}:x)});notify('Appointment on '+lbl(a.date)+' was cancelled.')};
 return html`<h2>Hello, ${user.name.split(' ')[0]}</h2><p className="mut">Your appointments and records in one place.</p>
 <div className="stats" style=${{margin:'22px 0'}}><${Stat} n=${up.length} l="Upcoming"/><${Stat} n=${mine.filter(a=>a.status==='Completed').length} l="Completed"/><${Stat} n=${mine.filter(a=>a.status==='Cancelled').length} l="Cancelled"/><div className="stat"><a className="btn s" href="#doctors">Book new</a></div></div>
 <div className="two"><div className="card"><h3>Your appointments</h3>${mine.length?mine.map(a=>html`<${Row} key=${a.id} a=${a} docs=${docs}>${a.status==='Upcoming'&&html`<button className="btn o s" onClick=${()=>setR(a)}>Reschedule</button><button className="btn d s" onClick=${()=>cancel(a)}>Cancel</button>`}<//>`):html`<${Empty} t="You have no appointments yet. Find a doctor to book your first visit."/>`}</div>
 <div className="card"><h3>Prescriptions</h3><${Empty} t="Prescriptions added by your doctor after a completed visit will be listed here."/><div className="ap"><div className="i"><b>Sample: Amoxicillin 500mg</b><div className="mut" style=${{fontSize:14}}>Twice daily for 5 days · Dr. Arjun Reddy</div></div></div></div></div>
 ${r&&html`<${Book} doc=${docs.find(d=>d.id===r.docId)} appt=${r} onClose=${()=>setR(null)}/>`}`}
function Doctor(){const{appts,docs}=useS();const me=docs.find(d=>d.id===1)||docs[0];
 const mine=appts.filter(a=>a.docId===me.id).sort((a,b)=>a.date.localeCompare(b.date));
 const set=(a,s)=>{store.set({appts:appts.map(x=>x.id===a.id?{...x,status:s}:x)});notify(`${a.patient}’s appointment marked ${s.toLowerCase()}.`)};
 return html`<h2>${me.name}</h2><p className="mut">${me.dept} · Your schedule</p>
 <div className="stats" style=${{margin:'22px 0'}}><${Stat} n=${mine.filter(a=>a.status==='Upcoming').length} l="Upcoming"/><${Stat} n=${mine.filter(a=>a.date===isoOf(0)).length} l="Today"/><${Stat} n=${mine.filter(a=>a.status==='Completed').length} l="Completed"/>
  <div className="stat"><span className="mut">Accepting bookings</span><br/><button className=${'btn s '+(me.avail?'':'o')} onClick=${()=>{store.set({docs:docs.map(d=>d.id===me.id?{...d,avail:!d.avail}:d)});toast(me.avail?'Bookings paused':'Bookings reopened')}}>${me.avail?'Yes, tap to pause':'Paused, tap to resume'}</button></div></div>
 <div className="card"><h3>Appointments</h3>${mine.length?mine.map(a=>html`<${Row} key=${a.id} a=${a} docs=${docs}>${a.status==='Upcoming'&&html`<button className="btn s" onClick=${()=>set(a,'Completed')}>Mark done</button><button className="btn d s" onClick=${()=>set(a,'Cancelled')}>Cancel</button>`}<//>`):html`<${Empty} t="No appointments scheduled yet."/>`}</div>`}
function Admin(){const{appts,docs}=useS();const[n,setN]=useState('');const[dp,setDp]=useState(DEPTS[0][0]);
 const add=e=>{e.preventDefault();if(n.trim().length<3)return toast('Enter the doctor’s full name.');const id=Date.now();store.set({docs:[...docs,{id,name:'Dr. '+n.trim().replace(/^dr\.?\s*/i,''),dept:dp,exp:5,rate:4.5,fee:600,avail:true}]});notify('Doctor added to '+dp);setN('')};
 const del=d=>{store.set({docs:docs.filter(x=>x.id!==d.id)});toast(d.name+' removed')};
 return html`<h2>Admin dashboard</h2><p className="mut">Doctors, departments and every appointment in the system.</p>
 <div className="stats" style=${{margin:'22px 0'}}><${Stat} n=${docs.length} l="Doctors"/><${Stat} n=${appts.length} l="Total appointments"/><${Stat} n=${appts.filter(a=>a.status==='Upcoming').length} l="Upcoming"/><${Stat} n=${appts.filter(a=>a.status==='Cancelled').length} l="Cancelled"/></div>
 <div className="card" style=${{marginBottom:16}}><h3>Doctors</h3><form className="row" style=${{margin:'14px 0'}} onSubmit=${add}><input className="in" style=${{maxWidth:260}} aria-label="Doctor name" placeholder="New doctor’s name" value=${n} onChange=${e=>setN(e.target.value)}/><select className="in" style=${{maxWidth:200}} aria-label="Department" value=${dp} onChange=${e=>setDp(e.target.value)}>${DEPTS.map(d=>html`<option key=${d[0]}>${d[0]}</option>`)}</select><button className="btn">Add doctor</button></form>
  <div className="tbl"><table><thead><tr><th>Name</th><th>Department</th><th>Fee</th><th></th></tr></thead><tbody>${docs.map(d=>html`<tr key=${d.id}><td>${d.name}</td><td>${d.dept}</td><td>₹${d.fee}</td><td><button className="btn d s" onClick=${()=>del(d)}>Remove</button></td></tr>`)}</tbody></table></div></div>
 <div className="card"><h3>All appointments</h3><div className="tbl"><table><thead><tr><th>Patient</th><th>Doctor</th><th>When</th><th>Status</th></tr></thead><tbody>${appts.map(a=>html`<tr key=${a.id}><td>${a.patient}</td><td>${(docs.find(d=>d.id===a.docId)||{name:'Removed'}).name}</td><td>${lbl(a.date)}, ${a.time}</td><td><span className=${'badge '+a.status}>${a.status}</span></td></tr>`)}</tbody></table></div></div>`}
function Dash(){const{user}=useS();
 if(!user)return html`<div className="auth card"><h2>Log in to see your dashboard</h2><p className="mut" style=${{margin:'8px 0 18px'}}>Patients, doctors and admins each get their own view.</p><a className="btn" href="#login">Go to login</a></div>`;
 return user.role==='patient'?html`<${Patient}/>`:user.role==='doctor'?html`<${Doctor}/>`:html`<${Admin}/>`}

const mount=(id,C)=>ReactDOM.createRoot($(id)).render(html`<${C}/>`);
mount('#bell-root',Bell);mount('#auth-root',AuthBtn);mount('#doctors-root',Doctors);mount('#login-root',Login);mount('#dash-root',Dash);

/* ---------- Vanilla JS: routing, theme, home, contact ---------- */
const pages=['home','doctors','login','dashboard','contact'];
function route(){const h=(location.hash||'#home').slice(1);const p=pages.includes(h)?h:'home';
 document.title=({home:'CareSlot | Hospital Appointment Management System',doctors:'Find a doctor | CareSlot',login:'Log in | CareSlot',dashboard:'Dashboard | CareSlot',contact:'Contact | CareSlot'})[p];
 document.querySelectorAll('.page').forEach(s=>s.classList.toggle('on',s.id==='p-'+p));
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.p===p));
 $('#nav').classList.remove('open');window.scrollTo(0,0)}
addEventListener('hashchange',route);route();
$('#menu').onclick=()=>$('#nav').classList.toggle('open');
$('#theme').onclick=()=>{const r=document.documentElement;const dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=dark?'light':'dark'};
$('#svc').innerHTML=DEPTS.map(d=>`<div class="card svc"><span>${d[1]}</span><div><h3>${d[0]}</h3><p class="mut" style="font-size:14.5px">${d[2]}</p></div></div>`).join('');
(function(){const el=$('#demo-slots');const busy=['09:30 AM','10:30 AM','02:00 PM','03:30 PM'];let pick='11:00 AM';
 const draw=()=>{el.innerHTML=SLOTS.map(t=>`<div class="slot${t===pick?' on':''}" ${busy.includes(t)?'disabled':''}>${t}</div>`).join('')};
 draw();const free=SLOTS.filter(t=>!busy.includes(t));let i=0;
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)setInterval(()=>{pick=free[++i%free.length];draw()},1800)})();
$('#cform').onsubmit=e=>{e.preventDefault();const err=$('#cerr');
 if($('#cn').value.trim().length<2)return err.textContent='Enter your name.';
 if(!/^\S+@\S+\.\S+$/.test($('#ce').value))return err.textContent='Enter a valid email address.';
 if($('#cm').value.trim().length<10)return err.textContent='Write at least 10 characters so we can help.';
 err.textContent='';e.target.reset();toast('Message sent. We will reply within one working day.')};
