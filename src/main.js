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
<div class="toast" id="toast"></div>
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
 <article class="product-card"><div class="product-visual"><span class="product-tag">${p.tag}</span><span class="product-emoji">${p.emoji}</span><span class="product-category">${p.category}</span></div><div class="product-info"><h3>${p.name}</h3><span class="unit">${p.unit}</span><div class="product-buy"><b>${money(p.price)}</b><button data-add="${p.id}" aria-label="Add ${p.name}">+</button></div></div></article>`).join(''):'<div class="empty-state">No products match your search. Try another keyword or department.</div>';
 document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(Number(b.dataset.add))));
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
createScene();
