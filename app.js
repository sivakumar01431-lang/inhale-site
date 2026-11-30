import * as THREE from 'three';
gsap.registerPlugin(ScrollTrigger);
const $=s=>document.querySelector(s);
/* ---------- 3D scene ---------- */
const cv=$('#gl'),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.outputColorSpace=THREE.SRGBColorSpace;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,50);cam.position.set(0,.4,11);
sc.add(new THREE.HemisphereLight(0xffffff,0x88aa55,1.1));
const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(4,6,6);key.castShadow=true;sc.add(key);
const rim=new THREE.PointLight(0xffee66,40,20);rim.position.set(-4,2,-3);sc.add(rim);
// label texture built from the photo crop (front) + generated back
const W=2048,H=1024,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
x.fillStyle='#4fc10f';x.fillRect(0,0,W,H);x.fillStyle='#ffe81a';x.fillRect(0,H*.106,W,H*.67);x.fillStyle='#0f5a1c';x.fillRect(0,H*.776,W,H*.155);
x.font='900 150px system-ui';x.textAlign='center';x.fillStyle='#0f5a1c';x.fillText('INHALE',W/2,H*.5);
const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
new THREE.TextureLoader().load('assets/label.jpg',img=>{const w=W*170/360;
 x.drawImage(img.image,-w/2,0,w,H);x.drawImage(img.image,W-w/2,0,w,H);tex.needsUpdate=true;});
const bottle=new THREE.Group(),body=new THREE.Mesh(new THREE.CylinderGeometry(1,1,2.9,64,1,true),
 new THREE.MeshPhysicalMaterial({map:tex,roughness:.35,clearcoat:.8,side:THREE.DoubleSide}));body.castShadow=true;
const base=new THREE.Mesh(new THREE.CircleGeometry(1,48),new THREE.MeshStandardMaterial({color:0x4fc10f}));base.rotation.x=Math.PI/2;base.position.y=-1.45;
const rimM=new THREE.Mesh(new THREE.TorusGeometry(.97,.05,12,64),new THREE.MeshStandardMaterial({color:0x4fc10f}));rimM.rotation.x=Math.PI/2;rimM.position.y=1.45;
const cap=new THREE.Group(),cm=new THREE.MeshPhysicalMaterial({color:0x8fe000,roughness:.3,clearcoat:.6});
cap.add(new THREE.Mesh(new THREE.CylinderGeometry(.97,.97,.7,64),cm));
for(let i=0;i<72;i++){const a=i/72*Math.PI*2,r=new THREE.Mesh(new THREE.BoxGeometry(.04,.62,.05),cm);r.position.set(Math.sin(a)*.98,0,Math.cos(a)*.98);r.rotation.y=a;cap.add(r);}
cap.position.y=1.85;bottle.add(body,base,rimM,cap);sc.add(bottle);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(1.4,48),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:0}));
shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.9;sc.add(shadow);
const S={x:0,y:0,rx:0,ry:0,rz:0,spin:0,sc:1};
function fit(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();S.side=w>800?2.7:0;cam.position.z=w>800?11:15;}
fit();addEventListener('resize',()=>{fit();ScrollTrigger.refresh()});
/* ---------- intro: cap opens and falls into the bottle ---------- */
const intro=gsap.timeline({delay:.4});
intro.from(bottle.scale,{x:.01,y:.01,z:.01,duration:1,ease:'back.out(1.6)'})
 .to(cap.position,{y:3.4,duration:.8,ease:'power2.out'}).to(cap.rotation,{z:.6,x:.4,duration:.8},'<')
 .to(cap.position,{y:-.4,duration:.9,ease:'power3.in'}).to(cap.rotation,{z:0,x:0,duration:.9},'<')
 .to(cap.scale,{x:.9,z:.9,duration:.9},'<');
gsap.to(S,{spin:Math.PI*2,duration:14,repeat:-1,ease:'none'}); // slow idle rotation (hero)
/* ---------- scroll-synced fall through sections ---------- */
const sd=()=>S.side,tl=gsap.timeline({scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:1}});
tl.to(S,{x:()=>sd(),y:-.2,ry:Math.PI*2,rx:.35,rz:.25,ease:'none',duration:1})
  .to(S,{x:()=>-sd(),y:.2,ry:Math.PI*4,rx:-.3,rz:-.25,ease:'none',duration:1})
  .to(S,{x:()=>sd(),y:-.2,ry:Math.PI*6,rx:.3,rz:.2,ease:'none',duration:1})
  .to(S,{x:()=>-sd(),y:2.2,ry:Math.PI*8,rx:0,rz:0,ease:'none',duration:1})
  .to(S,{x:()=>sd(),ry:Math.PI*10,duration:1,ease:'power2.inOut'},4)
  .to(S,{y:-.5,duration:1,ease:'bounce.out'},4)               // lands in the purchase section
  .to(shadow.material,{opacity:.35,duration:.5},4.5);
R.setAnimationLoop(t=>{const idle=1-Math.min(scrollY/innerHeight,1);
 bottle.position.set(S.x,S.y,0);
 bottle.rotation.set(S.rx,S.ry+S.spin*idle,S.rz);shadow.position.x=S.x;shadow.scale.setScalar(S.sc);R.render(sc,cam);});
/* ---------- mascot ---------- */
const say=$('#bubble'),mas=$('#mascot');
document.querySelectorAll('section').forEach((s,i)=>ScrollTrigger.create({trigger:s,start:'top 55%',end:'bottom 55%',
 onToggle:t=>{if(t.isActive){say.textContent=s.dataset.say;mas.classList.toggle('right',i%2==0);}}}));
addEventListener('pointermove',e=>gsap.to('#mascot img',{rotationY:(e.clientX/innerWidth-.5)*30,duration:.5}));
/* ---------- cart (prices are fixed per your list) ---------- */
const P={1:179,2:350,3:500,4:600};
const total=q=>Math.floor(q/4)*600+(q%4?P[q%4]:0);
let sel=1,cart=0;
$('#qty').innerHTML=[1,2,3,4].map(n=>`<button data-n="${n}">${n} bottle${n>1?'s':''} — ₹${P[n]}</button>`).join('');
const upd=()=>{document.querySelectorAll('#qty button').forEach(b=>b.classList.toggle('on',+b.dataset.n===sel));$('#price').textContent=`Total: ₹${P[sel]}`;
 $('#cart').textContent=cart?`${cart} bottle(s) in cart — Order total ₹${total(cart)}`:'Cart is empty.';$('#co').style.display=cart?'block':'none';};
$('#qty').onclick=e=>{if(e.target.dataset.n){sel=+e.target.dataset.n;upd();}};
$('#add').onclick=()=>{cart+=sel;upd();};upd();
/* ---------- checkout / Razorpay (needs backend) ---------- */
const api=(window.INHALE_CONFIG||{}).API_BASE,msg=t=>$('#msg').textContent=t;
$('#pay').onclick=async()=>{
 const cu={name:$('#name').value.trim(),phone:$('#phone').value.trim(),email:$('#email').value.trim(),address:$('#addr').value.trim()};
 if(!cu.name||!/^\d{10}$/.test(cu.phone.replace(/\D/g,'').slice(-10))||!/\S+@\S+\.\S+/.test(cu.email)||cu.address.length<10)return msg('Please fill all details correctly.');
 if(!api)return msg('Payments are not configured yet: deploy the backend and set API_BASE in config.js.');
 try{msg('Creating order…');
  const o=await(await fetch(api+'/api/create-order',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({qty:cart,customer:cu})})).json();
  if(!o.orderId)throw 0;
  new Razorpay({key:o.keyId,amount:o.amount,currency:'INR',name:'INHALE',order_id:o.orderId,prefill:{name:cu.name,email:cu.email,contact:cu.phone},theme:{color:'#0f5a1c'},
   handler:async r=>{const v=await(await fetch(api+'/api/verify-payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(r)})).json();
    msg(v.ok?`✅ Order confirmed! Payment ID ${r.razorpay_payment_id}. Confirmation will be sent to ${cu.email}.`:'Payment verification failed. Contact us with your payment ID.');if(v.ok){cart=0;upd();}}}).open();msg('');
 }catch{msg('Could not start payment. Please try again.');}};
/* ---------- policies (placeholders) ---------- */
const POL={privacy:'Privacy Policy',terms:'Terms & Conditions',shipping:'Shipping Policy',refund:'Refund & Cancellation Policy'};
document.querySelectorAll('footer a').forEach(a=>a.onclick=()=>{$('#mbody').innerHTML=`<h2>${POL[a.dataset.p]}</h2><p>[Placeholder — replace with your ${POL[a.dataset.p]}. Include business name, address, contact email, delivery times/areas, return window, etc.]</p>`;$('#modal').style.display='flex';});
