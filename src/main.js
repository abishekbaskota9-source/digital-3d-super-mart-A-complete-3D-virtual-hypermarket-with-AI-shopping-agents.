import * as THREE from 'three';
import './style.css';

const products = [
  {id:1,name:'Premium Basmati Rice',category:'Grocery',price:1450,unit:'5 kg',emoji:'🍚',tag:'Popular'},
  {id:2,name:'Fresh Red Apples',category:'Fresh Food',price:320,unit:'1 kg',emoji:'🍎',tag:'Fresh'},
  {id:3,name:'Whole Milk',category:'Fresh Food',price:115,unit:'1 L',emoji:'🥛',tag:'Daily'},
  {id:4,name:'Wireless Headphones',category:'Electronics',price:3499,unit:'1 pc',emoji:'🎧',tag:'Deal'},
  {id:5,name:'Cotton T-Shirt',category:'Fashion',price:899,unit:'1 pc',emoji:'👕',tag:'New'},
  {id:6,name:'Non-stick Cookware Set',category:'Home & Kitchen',price:2499,unit:'3 pcs',emoji:'🍳',tag:'Value'},
  {id:7,name:'Daily Face Wash',category:'Beauty',price:425,unit:'100 ml',emoji:'🧴',tag:'Care'},
  {id:8,name:'Baby Care Pack',category:'Kids & Baby',price:1299,unit:'1 pack',emoji:'🧸',tag:'Gentle'},
  {id:9,name:'Laundry Detergent',category:'Household',price:575,unit:'2 kg',emoji:'🫧',tag:'Essential'},
  {id:10,name:'Notebook Set',category:'Stationery',price:250,unit:'5 pcs',emoji:'📚',tag:'School'},
  {id:11,name:'Orange Juice',category:'Grocery',price:180,unit:'1 L',emoji:'🧃',tag:'Popular'},
  {id:12,name:'LED Desk Lamp',category:'Electronics',price:1599,unit:'1 pc',emoji:'💡',tag:'Smart'}
];
const departments=['All','Grocery','Fresh Food','Electronics','Fashion','Home & Kitchen','Beauty','Kids & Baby','Household','Stationery'];
const state={department:'All',query:'',cart:new Map(),scene:null};
const money=n=>'NPR '+n.toLocaleString('en-IN');
const root=document.querySelector('#root');

root.innerHTML=`
<header class="topbar">
  <a class="brand" href="#"><span class="brand-mark">✦</span><span>DIGITAL <b>3D</b><small>SUPER MART</small></span></a>
  <div class="search-wrap"><span>⌕</span><input id="search" placeholder="Search products, brands and departments..." aria-label="Search products"></div>
  <button class="cart-button" id="cart-open">🛒 <span>Cart</span><b id="cart-count">0</b></button>
</header>
<main>
  <section class="hero">
    <div class="hero-copy"><div class="eyebrow"><span class="live-dot"></span> YOUR VIRTUAL HYPERMARKET</div>
      <h1>One mart.<br><em>Endless discovery.</em></h1>
      <p>Walk through a digital store, explore departments and add everyday essentials to your cart.</p>
      <div class="hero-actions"><button class="primary" id="explore">Explore 3D store <span>↗</span></button><span class="trust-note">Prototype · Demo shopping</span></div>
    </div>
    <div class="hero-stats"><div><b>10</b><span>Departments</span></div><div><b>3D</b><span>Store view</span></div><div><b>24/7</b><span>Explore anytime</span></div></div>
  </section>
  <section class="store-section" id="virtual-store">
    <div class="section-heading"><div><div class="eyebrow">IMMERSIVE SHOPPING</div><h2>Step inside the mart</h2></div><div class="scene-controls"><button id="rotate">⟳ Auto rotate</button><button id="reset-view">Reset view</button></div></div>
    <div class="scene-shell"><div id="scene"></div><div class="scene-label"><span class="live-dot"></span> 3D STORE PREVIEW <small>Drag to look around · Scroll to zoom</small></div><div class="scene-help">Drag to rotate · Pinch / scroll to zoom</div></div>
  </section>
  <section class="catalog-section">
    <div class="section-heading"><div><div class="eyebrow">THE STORE DIRECTORY</div><h2>Shop by department</h2></div><span class="muted">Curated essentials for every day</span></div>
    <div class="department-list" id="departments"></div>
    <div class="catalog-heading"><h3 id="catalog-title">Popular picks</h3><span id="product-count" class="muted"></span></div>
    <div class="product-grid" id="products"></div>
  </section>
</main>
<footer><div class="brand footer-brand"><span class="brand-mark">✦</span><span>DIGITAL <b>3D</b><small>SUPER MART</small></span></div><span>Virtual shopping prototype · Demo checkout only</span></footer>
<div class="overlay" id="overlay"></div>
<aside class="cart-panel" id="cart-panel" aria-label="Shopping cart"><div class="cart-head"><div><div class="eyebrow">YOUR SELECTION</div><h2>Shopping cart</h2></div><button id="cart-close" class="icon-button">✕</button></div><div id="cart-items" class="cart-items"></div><div class="cart-foot"><div class="subtotal"><span>Subtotal</span><b id="subtotal">NPR 0</b></div><p>Delivery fees and taxes are not included.</p><button class="primary full" id="checkout">Continue to demo checkout <span>→</span></button><small>Demo only. No payment will be collected.</small></div></aside>
<div class="product-viewer" id="product-viewer" aria-hidden="true"><div class="viewer-panel"><div class="viewer-head"><div><div class="eyebrow">INTERACTIVE PRODUCT MODEL</div><h2 id="viewer-title">Product 3D View</h2><p id="viewer-meta"></p></div><button id="viewer-close" class="icon-button" aria-label="Close 3D viewer">✕</button></div><div class="viewer-stage" id="viewer-stage"><div class="viewer-hint">Drag to rotate · Pinch / scroll to zoom</div></div><div class="viewer-controls"><button id="viewer-rotate" class="selected">⟳ Auto rotate</button><button id="viewer-reset">Reset view</button><button id="viewer-add" class="viewer-add">Add to cart</button></div><p class="viewer-disclaimer">Illustrative 3D model for product preview. It may not represent the exact retail packaging.</p></div></div><div class="toast" id="toast"></div>
`;

function renderDepartments(){
 const el=document.querySelector('#departments');
 el.innerHTML=departments.map((d,i)=>`<button class="dept ${state.department===d?'active':''}" data-dept="${d}"><span>${['✦','🛒','🥬','📱','👕','🏠','✨','🧸','🧼','📚'][i]}</span>${d}</button>`).join('');
 el.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{state.department=b.dataset.dept;renderDepartments();renderProducts();}));
}
function renderProducts(){
 const q=state.query.toLowerCase();
 const list=products.filter(p=>(state.department==='All'||p.category===state.department)&&(`${p.name} ${p.category}`.toLowerCase().includes(q)));
 document.querySelector('#catalog-title').textContent=state.department==='All'?'Popular picks':state.department;
 document.querySelector('#product-count').textContent=list.length+' products';
 document.querySelector('#products').innerHTML=list.length?list.map(p=>`
 <article class="product-card"><div class="product-visual"><span class="product-tag">${p.tag}</span><span class="product-emoji">${p.emoji}</span><span class="product-category">${p.category}</span><button class="view-3d" data-view="${p.id}">↗ View in 3D</button></div><div class="product-info"><h3>${p.name}</h3><span class="unit">${p.unit}</span><div class="product-buy"><b>${money(p.price)}</b><button data-add="${p.id}" aria-label="Add ${p.name}">+</button></div></div></article>`).join(''):'<div class="empty-state">No products match your search. Try another keyword or department.</div>';
 document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(Number(b.dataset.add))));\n document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>openProductViewer(Number(b.dataset.view))));
}
function addToCart(id){state.cart.set(id,(state.cart.get(id)||0)+1);renderCart();toast('Added to your cart');}
function renderCart(){
 const count=[...state.cart.values()].reduce((a,b)=>a+b,0);
 const total=[...state.cart].reduce((sum,[id,qty])=>sum+products.find(p=>p.id===id).price*qty,0);
 document.querySelector('#cart-count').textContent=count;
 document.querySelector('#subtotal').textContent=money(total);
 const el=document.querySelector('#cart-items');
 el.innerHTML=state.cart.size?[...state.cart].map(([id,qty])=>{const p=products.find(x=>x.id===id);return `<div class="cart-row"><span class="cart-emoji">${p.emoji}</span><div class="cart-detail"><b>${p.name}</b><small>${money(p.price)} · ${p.unit}</small><div class="qty"><button data-qty="${id}" data-delta="-1">−</button><span>${qty}</span><button data-qty="${id}" data-delta="1">+</button></div></div><b>${money(p.price*qty)}</b></div>`}).join(''):'<div class="empty-cart"><span>🛍️</span><b>Your cart is waiting</b><p>Add products from the shelves to get started.</p></div>';
 el.querySelectorAll('[data-qty]').forEach(b=>b.addEventListener('click',()=>{const id=Number(b.dataset.qty),next=(state.cart.get(id)||0)+Number(b.dataset.delta);if(next<=0)state.cart.delete(id);else state.cart.set(id,next);renderCart();}));
}
function openCart(){document.querySelector('#overlay').classList.add('show');document.querySelector('#cart-panel').classList.add('open');}
function closeCart(){document.querySelector('#overlay').classList.remove('show');document.querySelector('#cart-panel').classList.remove('open');}
let toastTimer;
function toast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1800);}
document.querySelector('#search').addEventListener('input',e=>{state.query=e.target.value;renderProducts();});
document.querySelector('#cart-open').addEventListener('click',openCart);
document.querySelector('#cart-close').addEventListener('click',closeCart);
document.querySelector('#overlay').addEventListener('click',closeCart);
document.querySelector('#checkout').addEventListener('click',()=>toast('Demo checkout only — payment is not enabled.'));
document.querySelector('#explore').addEventListener('click',()=>document.querySelector('#virtual-store').scrollIntoView({behavior:'smooth'}));
renderDepartments();renderProducts();renderCart();

function createScene(){
 const host=document.querySelector('#scene');
 const scene=new THREE.Scene();scene.background=new THREE.Color('#dfe8ef');scene.fog=new THREE.Fog('#dfe8ef',22,48);
 const camera=new THREE.PerspectiveCamera(48,host.clientWidth/390,0.1,100);camera.position.set(9,7,13);
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(host.clientWidth,390);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xffffff,0x73849a,2.1));
 const sun=new THREE.DirectionalLight(0xffffff,2.5);sun.position.set(7,12,8);sun.castShadow=true;scene.add(sun);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(25,20),new THREE.MeshStandardMaterial({color:'#e8edf0',roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=-.08;floor.receiveShadow=true;scene.add(floor);
 const mat=(color,roughness=.7)=>new THREE.MeshStandardMaterial({color,roughness});
 function block(w,h,d,x,y,z,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
 // Store perimeter and glowing entrance
 block(18,.25,11,0,0,0,'#c6d1d8');
 block(18,4,.25,0,2,-5.5,'#f7fafc');block(.25,4,11,-9,2,0,'#f7fafc');block(.25,4,11,9,2,0,'#f7fafc');
 block(5,.18,.3,0,4,-5.25,'#172b48');
 // Department shelves in neat parallel aisles
 const shelfColors=['#8eae91','#d8a65c','#8ca9c7','#b99cc8','#d68f83'];
 for(let aisle=0;aisle<5;aisle++){
   const x=-6.8+aisle*3.4;
   block(2.1,2.15,.85,x,1.08,-1.4,'#35465b');
   block(2.1,2.15,.85,x,1.08,2.0,'#35465b');
   for(let level=0;level<3;level++){
     block(2.03,.07,.9,x,0.45+level*.67,-1.4,'#d9e1e7');
     block(2.03,.07,.9,x,0.45+level*.67,2.0,'#d9e1e7');
     for(let n=0;n<6;n++){
       const colors=[shelfColors[(n+aisle)%shelfColors.length],'#e8c66c','#e4edf0','#8bb7a5'];
       const box=block(.23,.34,.27,x-.82+n*.33,.66+level*.67,-1.38,colors[(n+level)%4]);box.position.z=-1.38;
       block(.23,.34,.27,x-.82+n*.33,.66+level*.67,2.02,colors[(n+aisle+level)%4]);
     }
   }
   block(2.2,.16,1.02,x,2.35,-1.4,'#24364f');block(2.2,.16,1.02,x,2.35,2,'#24364f');
 }
 // Checkout islands
 for(let i=0;i<3;i++){block(2.2,.95,1.05,-5+i*5,.48,4.35,'#273c57');block(.75,.12,.65,-5+i*5,.98,4.35,'#e4b75d');}
 // Ceiling lights
 for(let i=0;i<5;i++){const light=new THREE.PointLight(0xffffff,16,8);light.position.set(-6+i*3,4.4,-.2);scene.add(light);}
 // Store sign
 const sign=block(6,.75,.18,0,3.55,-5.25,'#172b48');
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=180;const ctx=canvas.getContext('2d');ctx.fillStyle='#172b48';ctx.fillRect(0,0,1024,180);ctx.fillStyle='#f1c66b';ctx.font='bold 78px Arial';ctx.textAlign='center';ctx.fillText('DIGITAL 3D SUPER MART',512,116);const texture=new THREE.CanvasTexture(canvas);const signFace=new THREE.Mesh(new THREE.PlaneGeometry(5.8,.62),new THREE.MeshBasicMaterial({map:texture}));signFace.position.set(0,3.55,-5.14);scene.add(signFace);
 // Orbit-like pointer controls without dependencies
 let dragging=false,px=0,py=0,theta=.62,phi=1.08,radius=17,auto=true;
 const updateCamera=()=>{phi=Math.max(.35,Math.min(1.48,phi));camera.position.set(radius*Math.sin(phi)*Math.sin(theta),radius*Math.cos(phi),radius*Math.sin(phi)*Math.cos(theta));camera.lookAt(0,1,0);};
 updateCamera();
 renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;px=e.clientX;py=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;theta-=(e.clientX-px)*.008;phi+=(e.clientY-py)*.006;px=e.clientX;py=e.clientY;auto=false;updateCamera();});
 renderer.domElement.addEventListener('pointerup',()=>dragging=false);
 renderer.domElement.addEventListener('wheel',e=>{radius=Math.max(10,Math.min(25,radius+e.deltaY*.015));updateCamera();},{passive:true});
 document.querySelector('#rotate').addEventListener('click',e=>{auto=!auto;e.currentTarget.classList.toggle('selected',auto);e.currentTarget.textContent=auto?'⟳ Auto rotate':'Ⅱ Pause rotation';});
 document.querySelector('#reset-view').addEventListener('click',()=>{theta=.62;phi=1.08;radius=17;auto=true;updateCamera();document.querySelector('#rotate').textContent='⟳ Auto rotate';});
 const resize=()=>{const w=host.clientWidth;camera.aspect=w/390;camera.updateProjectionMatrix();renderer.setSize(w,390);};new ResizeObserver(resize).observe(host);
 let frame;const animate=()=>{frame=requestAnimationFrame(animate);if(auto&&!dragging){theta+=.0017;updateCamera();}renderer.render(scene,camera);};animate();
 state.scene={renderer,scene,frame};
}
createScene();\n
let productViewer={renderer:null,frame:0,auto:true,theta:.55,phi:1.12,radius:5,productId:null};
function makeProductModel(p){
 const g=new THREE.Group();
 const mat=(color,roughness=.48,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const add=(geo,material,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 const label=(text,color='#172b48')=>{
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;const cx=cv.getContext('2d');cx.fillStyle=color;cx.fillRect(0,0,512,256);cx.fillStyle='#f5d58b';cx.font='bold 42px Arial';cx.textAlign='center';cx.fillText('DIGITAL MART',256,92);cx.fillStyle='#ffffff';cx.font='bold 30px Arial';cx.fillText(text.toUpperCase().slice(0,20),256,157);const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:tx,roughness:.65});
 };
 const box=(w,h,d,color,x=0,y=0,z=0)=>add(new THREE.BoxGeometry(w,h,d),mat(color),x,y,z);
 const cyl=(rt,rb,h,color,x=0,y=0,z=0)=>add(new THREE.CylinderGeometry(rt,rb,h,48),mat(color),x,y,z);
 const sphere=(r,color,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const m=add(new THREE.SphereGeometry(r,40,28),mat(color),x,y,z);m.scale.set(sx,sy,sz);return m;};
 switch(p.id){
  case 1: { // rice sack
   const sack=add(new THREE.CapsuleGeometry(.62,.95,8,24),mat('#eee6d2'));sack.scale.set(1,.95,.58);box(1.05,.035,.04,'#b18a4c',0,.35,.34);add(new THREE.PlaneGeometry(.95,.42),label('Basmati Rice'),0,.35,.37);cyl(.13,.13,.08,'#c6a15d',0,1.15,0);break;
  }
  case 2: { // apples
   sphere(.78,'#d83432',0,.05,0,1,.92,.92);sphere(.12,'#69462c',0,.82,0,.45,1,.45);add(new THREE.ConeGeometry(.2,.07,4),mat('#4b8b47'),.16,.83,0,0,0,-.4);break;
  }
  case 3: { // milk bottle
   cyl(.58,.64,1.55,'#f4f7f8',0,-.02,0);cyl(.34,.58,.28,'#f4f7f8',0,.86,0);cyl(.2,.2,.25,'#3d91c8',0,1.1,0);add(new THREE.PlaneGeometry(.8,.55),label('Fresh Milk','#2475a6'),0,.05,.59);break;
  }
  case 4: { // headphones
   const tor=add(new THREE.TorusGeometry(.78,.13,18,64,Math.PI),mat('#202b3b'),0,.1,0);tor.rotation.z=Math.PI;box(.38,.7,.3,'#252f40',-.78,-.35,0);box(.38,.7,.3,'#252f40',.78,-.35,0);box(.3,.55,.22,'#b5c2ce',-.78,-.35,.17);box(.3,.55,.22,'#b5c2ce',.78,-.35,.17);break;
  }
  case 5: { // folded t-shirt
   box(1.15,.35,.8,'#3577a8',0,-.12,0);const sleeve=box(.48,.25,.55,'#3577a8',-.75,-.12,0);sleeve.rotation.z=-.35;const sleeve2=box(.48,.25,.55,'#3577a8',.75,-.12,0);sleeve2.rotation.z=.35;add(new THREE.TorusGeometry(.22,.055,12,32),mat('#c7d6df'),0,.1,.39,0,0,0);break;
  }
  case 6: { // cookware set
   cyl(.75,.75,.28,'#353f4c',0,-.25,0);cyl(.68,.68,.1,'#aeb8c2',0,-.06,0);const handle=box(.78,.12,.16,'#353f4c',1,-.25,0);handle.rotation.z=-.08;cyl(.62,.62,.24,'#9ca8b5',0,.35,0);const h2=box(.7,.1,.14,'#353f4c',.9,.35,0);h2.rotation.z=-.05;break;
  }
  case 7: { // face wash bottle
   cyl(.48,.58,1.25,'#79b9b4',0,-.08,0);cyl(.3,.3,.22,'#d9e9e5',0,.66,0);cyl(.17,.17,.3,'#263e54',0,.9,0);add(new THREE.PlaneGeometry(.62,.48),label('Face Wash','#247b78'),0,-.05,.49);break;
  }
  case 8: { // teddy bear
   sphere(.58,'#c99760',0,-.12,0,1,.95,.8);sphere(.4,'#c99760',0,.65,0,1,.95,.85);sphere(.16,'#c99760',-.34,.96,0);sphere(.16,'#c99760',.34,.96,0);sphere(.07,'#282a2e',-.14,.7,.33);sphere(.07,'#282a2e',.14,.7,.33);sphere(.12,'#5d4036',0,.48,.35);break;
  }
  case 9: { // detergent bottle
   box(.9,1.35,.55,'#5d9cbd',0,-.05,0);box(.45,.4,.55,'#5d9cbd',.22,.75,0);cyl(.16,.16,.22,'#f1d16d',.22,1.06,0);add(new THREE.PlaneGeometry(.72,.58),label('Laundry Care','#286b8e'),0,-.08,.29);break;
  }
  case 10: { // notebooks
   for(let i=0;i<3;i++){const b=box(1.05,.16,.8,['#d96f61','#4c83ad','#e0b95f'][i],0,-.3+i*.2,0);b.rotation.y=(i-1)*.07;}break;
  }
  case 11: { // juice carton
   box(1,1.45,.7,'#e7a33b',0,-.05,0);add(new THREE.ConeGeometry(.5,.34,4),mat('#f0c16c'),0,.85,0,0,Math.PI/4,0);cyl(.1,.1,.16,'#d9e7e8',.2,.92,.08);add(new THREE.PlaneGeometry(.82,.72),label('Orange Juice','#b96a22'),0,-.08,.36);break;
  }
  case 12: { // desk lamp
   cyl(.55,.55,.15,'#34485e',0,-.65,0);const arm=add(new THREE.CylinderGeometry(.055,.055,1.1,16),mat('#8e9eaf'),-.05,-.05,0);arm.rotation.z=-.32;const shade=add(new THREE.CylinderGeometry(.28,.62,.5,40,1,true),mat('#e2b95f',.32,.25),-.25,.52,0,0,0,.25);sphere(.12,'#f7e5ad',-.25,.24,0);break;
  }
 }
 // Small turntable and soft product shadow
 cyl(1.25,1.25,.12,'#263b55',0,-1.02,0);
 const ring=add(new THREE.TorusGeometry(1.02,.018,8,64),mat('#edc66f',.35,.35),0,-.94,0);ring.rotation.x=Math.PI/2;
 g.position.y=.15;return g;
}
function closeProductViewer(){
 const modal=document.querySelector('#product-viewer');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');
 cancelAnimationFrame(productViewer.frame);if(productViewer.resizeObserver){productViewer.resizeObserver.disconnect();productViewer.resizeObserver=null;}if(productViewer.renderer){productViewer.renderer.dispose();productViewer.renderer.domElement.remove();productViewer.renderer=null;}
}
function openProductViewer(id){
 const p=products.find(x=>x.id===id);if(!p)return;closeProductViewer();
 document.querySelector('#viewer-title').textContent=p.name;document.querySelector('#viewer-meta').textContent=p.category+' · '+p.unit+' · '+money(p.price);
 document.querySelector('#viewer-add').onclick=()=>{addToCart(id);};document.querySelector('#product-viewer').classList.add('open');document.querySelector('#product-viewer').setAttribute('aria-hidden','false');
 const host=document.querySelector('#viewer-stage');const scene=new THREE.Scene();scene.background=new THREE.Color('#e8eef3');
 const camera=new THREE.PerspectiveCamera(42,host.clientWidth/360,.1,100);const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(host.clientWidth,360);renderer.shadowMap.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xffffff,0x78889a,2.2));const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(4,7,5);key.castShadow=true;scene.add(key);const fill=new THREE.DirectionalLight(0xd5e7ff,1.1);fill.position.set(-5,2,-4);scene.add(fill);
 const model=makeProductModel(p);scene.add(model);
 let theta=.55,phi=1.12,radius=5,drag=false,px=0,py=0,auto=true;
 const update=()=>{phi=Math.max(.35,Math.min(1.48,phi));camera.position.set(radius*Math.sin(phi)*Math.sin(theta),radius*Math.cos(phi),radius*Math.sin(phi)*Math.cos(theta));camera.lookAt(0,0,0);};update();
 renderer.domElement.addEventListener('pointerdown',e=>{drag=true;px=e.clientX;py=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;theta-=(e.clientX-px)*.009;phi+=(e.clientY-py)*.007;px=e.clientX;py=e.clientY;auto=false;document.querySelector('#viewer-rotate').classList.remove('selected');document.querySelector('#viewer-rotate').textContent='▶ Auto rotate';update();});
 renderer.domElement.addEventListener('pointerup',()=>drag=false);renderer.domElement.addEventListener('pointercancel',()=>drag=false);
 renderer.domElement.addEventListener('wheel',e=>{radius=Math.max(3.2,Math.min(8,radius+e.deltaY*.008));update();},{passive:true});
 document.querySelector('#viewer-rotate').onclick=()=>{auto=!auto;document.querySelector('#viewer-rotate').classList.toggle('selected',auto);document.querySelector('#viewer-rotate').textContent=auto?'⟳ Auto rotate':'▶ Auto rotate';};
 document.querySelector('#viewer-reset').onclick=()=>{theta=.55;phi=1.12;radius=5;auto=true;update();document.querySelector('#viewer-rotate').classList.add('selected');document.querySelector('#viewer-rotate').textContent='⟳ Auto rotate';};
 const resize=()=>{if(!productViewer.renderer)return;camera.aspect=host.clientWidth/360;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,360);};const ro=new ResizeObserver(resize);ro.observe(host);
 const animate=()=>{productViewer.frame=requestAnimationFrame(animate);if(auto&&!drag)model.rotation.y+=.008;renderer.render(scene,camera);};productViewer.renderer=renderer;productViewer.resizeObserver=ro;productViewer.frame=requestAnimationFrame(animate);
}
document.querySelector('#viewer-close').addEventListener('click',closeProductViewer);
document.querySelector('#product-viewer').addEventListener('click',e=>{if(e.target.id==='product-viewer')closeProductViewer();});
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeProductViewer();});

