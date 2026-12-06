import * as THREE from 'three';
import { createClient } from '@supabase/supabase-js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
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
  {id:12,name:'LED Desk Lamp',category:'Electronics',price:1599,unit:'1 pc',emoji:'💡',tag:'Smart'},
  {id:13,name:'Farm Fresh Eggs',category:'Meat & Dairy',price:260,unit:'12 pcs',emoji:'🥚',tag:'Fresh'},
  {id:14,name:'Butter Croissant',category:'Bakery',price:160,unit:'2 pcs',emoji:'🥐',tag:'Baked today'},
  {id:15,name:'Mineral Water',category:'Beverages',price:35,unit:'1 L',emoji:'💧',tag:'Daily'},
  {id:16,name:'First Aid Kit',category:'Health & Care',price:650,unit:'1 kit',emoji:'🩹',tag:'Care'}
];
const departments=['All','Grocery','Fresh Food','Meat & Dairy','Bakery','Beverages','Electronics','Fashion','Home & Kitchen','Beauty','Kids & Baby','Household','Stationery','Health & Care'];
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
  <section class="hero hero-3d">
    <div class="hero-copy"><div class="eyebrow"><span class="live-dot"></span> YOUR VIRTUAL HYPERMARKET</div>
      <h1>Enter a new<br><em>dimension of shopping.</em></h1>
      <p>Walk through a digital hypermarket, explore 13 departments and discover products in immersive 3D.</p>
      <div class="hero-actions"><button class="primary" id="explore">Enter 3D Super Mart <span>↗</span></button><span class="trust-note">Immersive store · Demo shopping</span></div>
      <div class="hero-mini-stats"><span><b>13</b> Departments</span><span><b>3D</b> Walk-through</span><span><b>360°</b> Product view</span></div>
    </div>
    <div class="hero-world" aria-label="3D supermarket illustration">
      <div class="world-glow"></div><div class="world-floor"></div>
      <div class="mart-building"><div class="mart-roof"><span>✦ DIGITAL 3D SUPER MART</span></div><div class="mart-facade"><div class="facade-sign">FRESH • GROCERY • LIFESTYLE</div><div class="facade-bays"><div class="facade-bay"><i>🥬</i><b>FRESH</b></div><div class="facade-bay"><i>🛒</i><b>GROCERY</b></div><div class="facade-bay"><i>📱</i><b>TECH</b></div></div><div class="mart-door"><span>ENTER</span></div></div></div>
      <div class="float-product fp-one">🍎<small>FRESH PICKS</small></div><div class="float-product fp-two">🎧<small>TECH ZONE</small></div><div class="float-product fp-three">🥐<small>BAKERY</small></div>
      <div class="world-caption"><span class="live-dot"></span> 3D STORE WORLD <b>READY TO EXPLORE</b></div>
    </div>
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
 el.innerHTML=departments.map((d,i)=>`<button class="dept ${state.department===d?'active':''}" data-dept="${d}"><span>${['✦','🛒','🥬','🥛','🥐','🧃','📱','👕','🏠','✨','🧸','🧼','📚','🩹'][i]}</span>${d}</button>`).join('');
 el.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{state.department=b.dataset.dept;renderDepartments();renderProducts();}));
}
function renderProducts(){
 const q=state.query.toLowerCase();
 const list=products.filter(p=>(state.department==='All'||p.category===state.department)&&(`${p.name} ${p.category}`.toLowerCase().includes(q)));
 document.querySelector('#catalog-title').textContent=state.department==='All'?'Popular picks':state.department;
 document.querySelector('#product-count').textContent=list.length+' products';
 document.querySelector('#products').innerHTML=list.length?list.map(p=>`
 <article class="product-card"><div class="product-visual"><span class="product-tag">${p.tag}</span><span class="product-emoji">${p.emoji}</span><span class="product-category">${p.category}</span><button class="view-3d" data-view="${p.id}">↗ View in 3D</button></div><div class="product-info"><h3>${p.name}</h3><span class="unit">${p.unit}</span><div class="product-buy"><b>${money(p.price)}</b><button data-add="${p.id}" aria-label="Add ${p.name}">+</button></div></div></article>`).join(''):'<div class="empty-state">No products match your search. Try another keyword or department.</div>';
 document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(Number(b.dataset.add))));
 document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>openProductViewer(Number(b.dataset.view))));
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

let gameAvatar=null;
let gameThirdPerson=false;
function createScene(){
 const host=document.querySelector('#scene');
 const scene=new THREE.Scene();scene.background=new THREE.Color('#dce8ef');scene.fog=new THREE.Fog('#dce8ef',28,62);
 const camera=new THREE.PerspectiveCamera(72,host.clientWidth/560,.1,120);camera.position.set(0,1.72,13.2);
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(host.clientWidth,560);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xffffff,0x73849a,2.2));
 const key=new THREE.DirectionalLight(0xffffff,2.1);key.position.set(-7,14,8);key.castShadow=true;scene.add(key);
 const mat=(color,roughness=.72,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 function block(w,h,d,x,y,z,color,opts={}){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,opts.roughness??.72,opts.metalness??0));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
 function sign(text,x,y,z,w=3.7,color='#172b48'){
  const cv=document.createElement('canvas');cv.width=768;cv.height=180;const cx=cv.getContext('2d');cx.fillStyle=color;cx.fillRect(0,0,768,180);cx.fillStyle='#f2cc7b';cx.font='bold 52px Arial';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(text.toUpperCase(),384,90);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,.85),new THREE.MeshBasicMaterial({map:tx}));mesh.position.set(x,y,z);mesh.userData.department=text;scene.add(mesh);return mesh;
 }
 // Store shell, polished floor and a bright glass-front entrance
 block(34,.28,31,0,-.18,0,'#d4dde2');block(34,5,.35,0,2.45,-15.5,'#f3f7f8');block(.35,5,31,-17,2.45,0,'#f3f7f8');block(.35,5,31,17,2.45,0,'#f3f7f8');
 block(34,.35,.35,0,4.9,0,'#e9eef1');block(34,.12,31,0,4.75,0,'#edf2f4');
 // Entrance fascia and welcome sign
 block(12,.8,.35,0,4.15,15.25,'#172b48');sign('Welcome to Digital 3D Super Mart',0,4.15,15.06,11.5);
 // Ceiling light panels in long rows
 for(let x=-13;x<=13;x+=4.3)for(let z=-12;z<=12;z+=6){block(2.2,.08,1.1,x,4.62,z,'#fff4cf',{roughness:.25});const lamp=new THREE.PointLight(0xfff3d5,10,9);lamp.position.set(x,4.3,z);scene.add(lamp);}
 // Department plan, with real aisle labels and shelf banks
 const depts=[
  {name:'Grocery',x:-13,z:-9,color:'#4e8b67',icon:'🛒'},
  {name:'Fresh Produce',x:-8,z:-9,color:'#4e8b67',icon:'🥬'},
  {name:'Meat & Dairy',x:-3,z:-9,color:'#4e8b67',icon:'🥛'},
  {name:'Bakery',x:2,z:-9,color:'#b47a3d',icon:'🥐'},
  {name:'Beverages',x:7,z:-9,color:'#4e8b67',icon:'🧃'},
  {name:'Electronics',x:12,z:-9,color:'#416e9d',icon:'📱'},
  {name:'Fashion',x:-13,z:2,color:'#8c679f',icon:'👕'},
  {name:'Home & Kitchen',x:-8,z:2,color:'#9a8050',icon:'🍳'},
  {name:'Beauty',x:-3,z:2,color:'#b56d8c',icon:'✨'},
  {name:'Kids & Baby',x:2,z:2,color:'#b56d8c',icon:'🧸'},
  {name:'Household',x:7,z:2,color:'#5e8b91',icon:'🧼'},
  {name:'Stationery',x:12,z:2,color:'#5876a2',icon:'📚'},
  {name:'Health & Care',x:12,z:8,color:'#4d8d82',icon:'🩹'}
 ];
 const shelfMat='#344b62',shelfEdge='#b8c6d0';
 depts.forEach((d,i)=>{
 // Department header suspended above each zone
  block(3.9,.18,.18,d.x,3.55,d.z,'#172b48');sign(d.name,d.x,3.56,d.z-.11,3.65,d.color);
  // Two facing gondola shelves, leaving a walking lane between each department
  for(const side of [-1,1]){
   const sx=d.x+side*1.7, sz=d.z+1.45;
   block(1.35,2.35,.55,sx,1.18,sz,shelfMat);
   for(let level=0;level<4;level++){
    block(1.42,.075,.66,sx,.42+level*.56,sz,shelfEdge);
    for(let n=0;n<4;n++){
     const colors=[d.color,'#e5bd6e','#e9eff2','#789bb3','#d58e77'];
     const h=.25+(n%2)*.08;
     const p=block(.24,h,.27,sx-.48+n*.32,.57+level*.56,sz-.05,colors[(n+level+i)%colors.length]);
     p.rotation.y=(n%2)*.08;const category=d.name==='Fresh Produce'?'Fresh Food':d.name;const shelfProduct=products.find(item=>item.category===category);if(shelfProduct)p.userData.productId=shelfProduct.id;
     // Package caps add silhouette variation to shelf stock
     if((n+level)%3===0)block(.25,.045,.28,sx-.48+n*.32,.57+level*.56+h/2+.02,sz-.05,'#f4d78e');
    }
   }
   block(1.48,.13,.72,sx,2.45,sz,'#25384e');
  }
 });
 // Wide central cross-aisles and front checkout counters
 for(let i=0;i<4;i++){
  const x=-11+i*7.3;block(2.7,1.05,1.15,x,.52,12.1,'#253b55');block(.9,.08,.72,x,.98,12.1,'#e6bb68');block(.5,.18,.5,x,1.08,12.1,'#93b8c6');
 }
 sign('Checkout & Customer Service',0,2.25,13.4,7.5,'#243b55');
 // A few larger recognizable product-shaped display props near the entrance
 for(let i=0;i<5;i++){
  const x=-11+i*5.5;const box=block(.7,1.15,.58,x,.58,8.7,['#c77c43','#5a9a73','#d9b65d','#6c91b5','#c66f77'][i]);box.rotation.y=.12*i;
  block(.78,.08,.66,x,1.2,8.7,'#f0d28e');
 }
 // Build the full 30 × 22 m supermarket from its published 93-placement layout.
 // Models are loaded once per unique asset, then cloned into their real-world positions.
 // Keep the locally generated supermarket geometry visible immediately; external GLB assets enhance it progressively.
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,22),mat('#dcdcd6'));
 floor.rotation.x=-Math.PI/2;floor.position.set(0,-.035,0);floor.receiveShadow=true;scene.add(floor);
 const wallMat=mat('#eef0f2');
 const backWall=new THREE.Mesh(new THREE.BoxGeometry(30,.12,6),wallMat);backWall.position.set(0,3,-11);scene.add(backWall);
 const leftWall=new THREE.Mesh(new THREE.BoxGeometry(.12,6,22),wallMat);leftWall.position.set(-15,3,0);scene.add(leftWall);
 const rightWall=leftWall.clone();rightWall.position.x=15;scene.add(rightWall);
 for(let x=-12;x<=12;x+=4){const lamp=new THREE.PointLight(0xf4f5ff,16,12);lamp.position.set(x,5.2,0);scene.add(lamp);}
 camera.position.set(2,1.72,10);yaw=Math.PI;pitch=0;
 const layoutUrl='https://3dassets.dev/api/v1/demos/supermarket-operations';
 fetch(layoutUrl).then(r=>{if(!r.ok)throw new Error('Layout request failed');return r.json();}).then(payload=>{
   const data=payload.data;const placements=data.scene.placements;const urls=new Map(data.assets.map(asset=>[asset.slug,asset.cdnUrl]));
   const unique=[...new Set(placements.map(item=>item.asset))];
   return Promise.all(unique.map(slug=>{const url=urls.get(slug);if(!url)throw new Error('Missing asset URL: '+slug);return assetLoader.loadAsync(url).then(gltf=>[slug,gltf.scene]);})).then(async entries=>{
     const models=new Map(entries);placements.forEach(item=>{const base=models.get(item.asset);const instance=base.clone(true);instance.position.set(item.position[0],item.position[1],item.position[2]);instance.rotation.y=THREE.MathUtils.degToRad(item.rotation||0);instance.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});instance.userData.assetSlug=item.asset;scene.add(instance);});
     // Add the complete CC0 food/grocery asset showcase: 149 individual models
     // composed in one lightweight GLB, rather than fake coloured shelf blocks.
     const foodShowcaseUrl='https://cdn.3dassets.dev/assets/24460/v1/model.glb';
     try {
       const foodGLTF=await assetLoader.loadAsync(foodShowcaseUrl);
       const foodShowcase=foodGLTF.scene;
       const bounds=new THREE.Box3().setFromObject(foodShowcase);
       const size=bounds.getSize(new THREE.Vector3());
       const maxDim=Math.max(size.x,size.y,size.z)||1;
       const targetWidth=8.2;
       foodShowcase.scale.setScalar(targetWidth/maxDim);
       foodShowcase.updateMatrixWorld(true);
       const scaledBounds=new THREE.Box3().setFromObject(foodShowcase);
       foodShowcase.position.set(-9, -scaledBounds.min.y, 6.2);
       foodShowcase.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.userData.foodShowcase=true;}});
       foodShowcase.userData.foodShowcase=true;
       scene.add(foodShowcase);
       const board=document.createElement('canvas');board.width=768;board.height=160;
       const ctx=board.getContext('2d');ctx.fillStyle='#17334b';ctx.fillRect(0,0,768,160);
       ctx.fillStyle='#f2cc7b';ctx.font='bold 48px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('FRESH FOOD • 3D PRODUCT DISPLAY',384,80);
       const texture=new THREE.CanvasTexture(board);texture.colorSpace=THREE.SRGBColorSpace;
       const header=new THREE.Mesh(new THREE.PlaneGeometry(7.4,1.2),new THREE.MeshBasicMaterial({map:texture}));
       header.position.set(-9,3.7,5.2);scene.add(header);
       console.info('Loaded 149 real-scale CC0 food and grocery models');
     } catch(foodError) {
       console.error('Food showcase failed to load:',foodError);
       toast('Store fixtures loaded; food models could not load');
     }
     toast('3D supermarket fixtures and food showcase loaded');
   });
 }).catch(error=>{console.error('Supermarket scene:',error);toast('3D store assets failed to load. Please refresh.');});
 const assetLoader=new GLTFLoader();
 // Interactive first-person walk controls: keyboard/mouse on desktop, touch buttons on phones
 let yaw=0,pitch=0,locked=false,auto=false;
 const keys={};let move={forward:false,back:false,left:false,right:false};
 const startBtn=document.createElement('button');startBtn.className='walk-start';startBtn.textContent='▶ Enter store & walk';host.appendChild(startBtn);
 const mobile=document.createElement('div');mobile.className='walk-pad';mobile.innerHTML='<button data-move="forward">▲</button><div><button data-move="left">◀</button><button data-move="back">▼</button><button data-move="right">▶</button></div>';host.appendChild(mobile);
 const help=document.querySelector('.scene-help');if(help)help.textContent='Tap Enter to walk · WASD / arrows · Drag to look';
 function look(dx,dy){yaw-=dx*.0035;pitch=Math.max(-1.05,Math.min(1.05,pitch-dy*.003));}
 function setDirection(){camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;}
 startBtn.addEventListener('click',()=>{startBtn.textContent='✓ Walking mode active';startBtn.classList.add('active');if(!/iPhone|iPad|Android/i.test(navigator.userAgent)&&renderer.domElement.requestPointerLock)renderer.domElement.requestPointerLock();});
 document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;});
 document.addEventListener('mousemove',e=>{if(locked){look(e.movementX,e.movementY);setDirection();}});
 let looking=false,lastX=0,lastY=0;
 renderer.domElement.addEventListener('pointerdown',e=>{if(locked)return;looking=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(!looking||locked)return;look(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY;setDirection();});
 renderer.domElement.addEventListener('pointerup',e=>{const wasLooking=looking;looking=false;if(!wasLooking)return;const rect=renderer.domElement.getBoundingClientRect();const mouse=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);const ray=new THREE.Raycaster();ray.setFromCamera(mouse,camera);const hit=ray.intersectObjects(scene.children,true).find(h=>h.object.userData.productId||h.object.userData.department);if(hit?.object.userData.productId){openProductViewer(hit.object.userData.productId);return;}if(hit?.object.userData.department){const name=hit.object.userData.department;const category=name==='Fresh Produce'?'Fresh Food':name;state.department=departments.includes(category)?category:'All';renderDepartments();renderProducts();document.querySelector('#catalog-title').scrollIntoView({behavior:'smooth',block:'center'});}});renderer.domElement.addEventListener('pointercancel',()=>looking=false);
 document.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();});
 document.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
 mobile.querySelectorAll('[data-move]').forEach(b=>{
  const k=b.dataset.move;const down=e=>{e.preventDefault();move[k]=true;};const up=e=>{e.preventDefault();move[k]=false;};
  b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);
 });
 const resize=()=>{const w=host.clientWidth;camera.aspect=w/560;camera.updateProjectionMatrix();renderer.setSize(w,560);};const ro=new ResizeObserver(resize);ro.observe(host);
 const clock=new THREE.Clock();let frame;
 function animate(){frame=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);const forward=Number(keys.w||keys.arrowup||move.forward)-Number(keys.s||keys.arrowdown||move.back);const side=Number(keys.d||keys.arrowright||move.right)-Number(keys.a||keys.arrowleft||move.left);if(gameThirdPerson&&gameAvatar){const speed=4.2*dt;const dir=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const strafe=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));if(forward||side){const delta=dir.multiplyScalar(forward).add(strafe.multiplyScalar(side)).normalize().multiplyScalar(speed);gameAvatar.position.add(delta);gameAvatar.rotation.y=yaw+Math.atan2(side,Math.max(.001,forward));}gameAvatar.position.x=Math.max(-14,Math.min(14,gameAvatar.position.x));gameAvatar.position.z=Math.max(-10,Math.min(13,gameAvatar.position.z));const fwd=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));camera.position.copy(gameAvatar.position).addScaledVector(fwd,-4.2);camera.position.y=2.55;camera.lookAt(gameAvatar.position.x,1.25,gameAvatar.position.z);}else{if(forward||side){const speed=5.1*dt;const dir=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const strafe=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));camera.position.addScaledVector(dir,forward*speed);camera.position.addScaledVector(strafe,side*speed);camera.position.x=Math.max(-14.5,Math.min(14.5,camera.position.x));camera.position.z=Math.max(-10.5,Math.min(10.5,camera.position.z));}camera.position.y=1.72;setDirection();}window.__digitalMallSync?.(gameAvatar,yaw);renderer.render(scene,camera);}
 animate();state.scene={renderer,scene,frame};
}
createScene();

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
 cancelAnimationFrame(productViewer.frame);productViewer.realModel=null;if(productViewer.resizeObserver){productViewer.resizeObserver.disconnect();productViewer.resizeObserver=null;}if(productViewer.renderer){productViewer.renderer.dispose();productViewer.renderer.domElement.remove();productViewer.renderer=null;}
}
function openProductViewer(id){
 const p=products.find(x=>x.id===id);if(!p)return;closeProductViewer();
 document.querySelector('#viewer-title').textContent=p.name;document.querySelector('#viewer-meta').textContent=p.category+' · '+p.unit+' · '+money(p.price);
 document.querySelector('#viewer-add').onclick=()=>{addToCart(id);};document.querySelector('#product-viewer').classList.add('open');document.querySelector('#product-viewer').setAttribute('aria-hidden','false');
 const host=document.querySelector('#viewer-stage');const scene=new THREE.Scene();scene.background=new THREE.Color('#e8eef3');
 const camera=new THREE.PerspectiveCamera(42,host.clientWidth/360,.1,100);const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(host.clientWidth,360);renderer.shadowMap.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xffffff,0x78889a,2.2));const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(4,7,5);key.castShadow=true;scene.add(key);const fill=new THREE.DirectionalLight(0xd5e7ff,1.1);fill.position.set(-5,2,-4);scene.add(fill);
 const model=makeProductModel(p);scene.add(model);
 if(p.id===2){const realLoader=new GLTFLoader();realLoader.load('https://cdn.3dassets.dev/assets/24320/v1/model.glb',gltf=>{scene.remove(model);gltf.scene.scale.setScalar(10);gltf.scene.position.y=-.95;scene.add(gltf.scene);productViewer.realModel=gltf.scene;},undefined,()=>{});}
 let theta=.55,phi=1.12,radius=5,drag=false,px=0,py=0,auto=true;
 const update=()=>{phi=Math.max(.35,Math.min(1.48,phi));camera.position.set(radius*Math.sin(phi)*Math.sin(theta),radius*Math.cos(phi),radius*Math.sin(phi)*Math.cos(theta));camera.lookAt(0,0,0);};update();
 renderer.domElement.addEventListener('pointerdown',e=>{drag=true;px=e.clientX;py=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;theta-=(e.clientX-px)*.009;phi+=(e.clientY-py)*.007;px=e.clientX;py=e.clientY;auto=false;document.querySelector('#viewer-rotate').classList.remove('selected');document.querySelector('#viewer-rotate').textContent='▶ Auto rotate';update();});
 renderer.domElement.addEventListener('pointerup',()=>drag=false);renderer.domElement.addEventListener('pointercancel',()=>drag=false);
 renderer.domElement.addEventListener('wheel',e=>{radius=Math.max(3.2,Math.min(8,radius+e.deltaY*.008));update();},{passive:true});
 document.querySelector('#viewer-rotate').onclick=()=>{auto=!auto;document.querySelector('#viewer-rotate').classList.toggle('selected',auto);document.querySelector('#viewer-rotate').textContent=auto?'⟳ Auto rotate':'▶ Auto rotate';};
 document.querySelector('#viewer-reset').onclick=()=>{theta=.55;phi=1.12;radius=5;auto=true;update();document.querySelector('#viewer-rotate').classList.add('selected');document.querySelector('#viewer-rotate').textContent='⟳ Auto rotate';};
 const resize=()=>{if(!productViewer.renderer)return;camera.aspect=host.clientWidth/360;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,360);};const ro=new ResizeObserver(resize);ro.observe(host);
 const animate=()=>{productViewer.frame=requestAnimationFrame(animate);if(auto&&!drag){model.rotation.y+=.008;if(productViewer.realModel)productViewer.realModel.rotation.y+=.008;}renderer.render(scene,camera);};productViewer.renderer=renderer;productViewer.resizeObserver=ro;productViewer.frame=requestAnimationFrame(animate);
}
document.querySelector('#viewer-close').addEventListener('click',closeProductViewer);
document.querySelector('#product-viewer').addEventListener('click',e=>{if(e.target.id==='product-viewer')closeProductViewer();});
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeProductViewer();});


/* Player avatar creator and third-person shopping game */
(function initAvatarGame(){
 const style=document.createElement('style');
 style.textContent=`
 .game-launch{position:fixed;right:22px;bottom:22px;z-index:30;border:1px solid #f3d79e;border-radius:28px;padding:13px 18px;background:linear-gradient(135deg,#f4d48f,#bd8841);color:#14283c;font-weight:900;box-shadow:0 12px 32px #02091488}
 .avatar-modal{position:fixed;inset:0;z-index:40;background:#020a14dd;display:none;align-items:center;justify-content:center;padding:16px}
 .avatar-modal.open{display:flex}.avatar-card{width:min(480px,100%);background:#10263b;border:1px solid #ffffff25;border-radius:22px;padding:24px;color:#edf4fa;box-shadow:0 25px 80px #0009}
 .avatar-card h2{font:800 25px Manrope;margin:5px 0 8px}.avatar-card p{color:#a9bdce;font-size:12px;line-height:1.6}
 .avatar-form{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:18px 0}.avatar-form label{display:flex;flex-direction:column;gap:7px;color:#c7d4df;font-size:11px;font-weight:700}.avatar-form input,.avatar-form select{width:100%;background:#071a2b;border:1px solid #ffffff26;color:#f4f7fa;border-radius:9px;padding:11px}
 .avatar-actions{display:flex;gap:9px;flex-wrap:wrap}.avatar-actions button{border:1px solid #ffffff25;border-radius:10px;padding:11px 14px;background:#1b3a54;color:#edf4fa;font-weight:800}.avatar-actions .start-game{background:linear-gradient(135deg,#f4d48f,#bd8841);color:#14283c;border:0}
 .game-hud{position:absolute;left:14px;bottom:18px;z-index:5;background:#0b2035eF;border:1px solid #ffffff30;color:#f2d18e;padding:9px 12px;border-radius:10px;font-size:11px;pointer-events:none}
 @media(max-width:600px){.game-launch{right:12px;bottom:12px;font-size:11px}.avatar-card{padding:18px}.avatar-form{gap:9px}}
 `;
 document.head.appendChild(style);
 const launch=document.createElement('button');launch.className='game-launch';launch.textContent='🎮 Create Character';
 document.body.appendChild(launch);
 const modal=document.createElement('div');modal.className='avatar-modal';modal.innerHTML=`
 <div class="avatar-card"><div class="eyebrow">YOUR DIGITAL MALL IDENTITY</div><h2>Create your character</h2><p>Choose your player look, save it on this device, then enter the 3D mall in third-person mode.</p>
 <div class="avatar-form">
 <label>Player name<input id="avatar-name" maxlength="18" placeholder="Your player name" value="Shopper"></label>
 <label>Skin tone<select id="avatar-skin"><option value="#d99a70">Warm tan</option><option value="#f0c7a1">Light</option><option value="#8b563d">Deep brown</option><option value="#b87550">Brown</option></select></label>
 <label>Outfit<select id="avatar-outfit"><option value="#326f9e">Blue streetwear</option><option value="#8b4d83">Purple style</option><option value="#3f876b">Green casual</option><option value="#bd7045">Orange jacket</option><option value="#303b50">Black urban</option></select></label>
 <label>Hair style<select id="avatar-hair"><option value="short">Short</option><option value="spiky">Spiky</option><option value="long">Long</option></select></label>
 </div><div class="avatar-actions"><button id="avatar-save">Save character</button><button id="avatar-close">Cancel</button><button class="start-game" id="avatar-start">Enter the mall →</button></div>
 <p id="avatar-status">Character settings are saved locally in this browser. Online multiplayer is not connected yet.</p></div>`;
 document.body.appendChild(modal);
 const hud=document.createElement('div');hud.className='game-hud';hud.style.display='none';hud.textContent='PLAYER · WASD / arrows to move · drag to look';document.querySelector('.scene-shell').appendChild(hud);
 const online=document.createElement('span');online.className='game-online';online.textContent='Connecting to shared mall…';hud.appendChild(online);
 const defaults={name:'Shopper',skin:'#d99a70',outfit:'#326f9e',hair:'short'};
 let config={...defaults};
 try{config={...config,...JSON.parse(localStorage.getItem('digital3d-player')||'{}')}}catch{}
 function fill(){document.querySelector('#avatar-name').value=config.name;document.querySelector('#avatar-skin').value=config.skin;document.querySelector('#avatar-outfit').value=config.outfit;document.querySelector('#avatar-hair').value=config.hair;}
 function read(){config={name:document.querySelector('#avatar-name').value.trim()||'Shopper',skin:document.querySelector('#avatar-skin').value,outfit:document.querySelector('#avatar-outfit').value,hair:document.querySelector('#avatar-hair').value};}
 function buildAvatar(look,remote=false){
  const g=new THREE.Group();
  const material=(color)=>new THREE.MeshStandardMaterial({color,roughness:.72});
  const part=(geo,color,x,y,z)=>{const mesh=new THREE.Mesh(geo,material(color));mesh.position.set(x,y,z);mesh.castShadow=true;g.add(mesh);return mesh;};
  part(new THREE.CapsuleGeometry(.34,.72,5,12),look.outfit,0,1.05,0);
  part(new THREE.SphereGeometry(.29,20,16),look.skin,0,1.78,0);
  part(new THREE.SphereGeometry(.3,16,12),'#29232a',0,1.94,-.035).scale.set(1,.48,1);
  if(look.hair==='spiky'){for(let i=0;i<5;i++)part(new THREE.ConeGeometry(.09,.25,8),'#28232a',-.18+i*.09,2.13,0);}
  if(look.hair==='long'){part(new THREE.CapsuleGeometry(.09,.48,4,8),'#28232a',-.27,1.63,-.02);part(new THREE.CapsuleGeometry(.09,.48,4,8),'#28232a',.27,1.63,-.02);}
  part(new THREE.SphereGeometry(.035,10,8),'#202b36',-.105,1.81,.255);part(new THREE.SphereGeometry(.035,10,8),'#202b36',.105,1.81,.255);
  part(new THREE.CapsuleGeometry(.11,.48,4,8),'#27384a',-.16,.36,0);part(new THREE.CapsuleGeometry(.11,.48,4,8),'#27384a',.16,.36,0);
  part(new THREE.BoxGeometry(.25,.12,.38),'#d4b17b',-.16,.08,.04);part(new THREE.BoxGeometry(.25,.12,.38),'#d4b17b',.16,.08,.04);
  g.userData.playerName=look.name||'Shopper';return g;
 }
 function makeAvatar(){
  if(!state.scene?.scene)return;
  if(gameAvatar)state.scene.scene.remove(gameAvatar);
  const g=buildAvatar(config);
  g.position.set(2,0,10);g.userData.playerName=config.name;state.scene.scene.add(g);gameAvatar=g;
 }
 function save(){read();localStorage.setItem('digital3d-player',JSON.stringify(config));makeAvatar();document.querySelector('#avatar-status').textContent='Saved! Your character is ready on this device.';toast('Character saved');}
 const remotePlayers=new Map();
 const playerId=crypto.randomUUID();
 let mallChannel=null,lastBroadcast=0,multiplayerReady=false;
 function showOnline(msg){online.textContent=msg;}
 function removeRemote(id){const item=remotePlayers.get(id);if(item){state.scene.scene.remove(item.group);remotePlayers.delete(id);}}
 function upsertRemote(p){if(!p||p.id===playerId||!state.scene?.scene)return;let item=remotePlayers.get(p.id);if(!item){const group=buildAvatar(p.look||{name:p.name,skin:defaults.skin,outfit:defaults.outfit,hair:defaults.hair},true);const tag=document.createElement('div');tag.className='remote-player-label';tag.textContent=p.name||'Shopper';item={group,tag};remotePlayers.set(p.id,item);state.scene.scene.add(group);}item.group.position.set(Math.max(-14,Math.min(14,Number(p.x)||0)),0,Math.max(-10,Math.min(13,Number(p.z)||0)));item.group.rotation.y=Number(p.yaw)||0;item.tag.textContent=p.name||'Shopper';}
 async function connectMall(){const url=import.meta.env.VITE_SUPABASE_URL;const key=import.meta.env.VITE_SUPABASE_ANON_KEY;if(!url||!key){showOnline('OFFLINE · Add Supabase project keys to enable shared players');return;}try{const supabase=createClient(url,key,{realtime:{params:{eventsPerSecond:20}}});mallChannel=supabase.channel('digital-3d-super-mart-main-mall',{config:{presence:{key:playerId},broadcast:{self:false}}});mallChannel.on('broadcast',{event:'player-move'},({payload})=>upsertRemote(payload));mallChannel.on('presence',{event:'sync'},()=>{const all=mallChannel.presenceState();for(const [id,entries] of Object.entries(all)){if(id!==playerId&&entries?.[0]){const p=entries[0];upsertRemote({...p,id});}}for(const id of remotePlayers.keys()){if(!all[id])removeRemote(id);}});mallChannel.on('presence',{event:'leave'},({key})=>removeRemote(key));mallChannel.subscribe(async status=>{if(status==='SUBSCRIBED'){multiplayerReady=true;await mallChannel.track({id:playerId,name:config.name,look:config,x:gameAvatar?.position.x||2,z:gameAvatar?.position.z||10,yaw:0});showOnline('● LIVE MALL · You are connected');}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'){multiplayerReady=false;showOnline('Connection error · retrying…');}});}catch(err){showOnline('Could not connect · check Supabase settings');console.error('Mall realtime connection failed',err);}}
 window.__digitalMallSync=(avatar,angle)=>{if(!multiplayerReady||!mallChannel||!avatar)return;const now=performance.now();if(now-lastBroadcast<100)return;lastBroadcast=now;const payload={id:playerId,name:config.name,look:config,x:avatar.position.x,z:avatar.position.z,yaw:angle};mallChannel.send({type:'broadcast',event:'player-move',payload});};

 launch.addEventListener('click',()=>{fill();modal.classList.add('open');});
 document.querySelector('#avatar-close').addEventListener('click',()=>modal.classList.remove('open'));
 document.querySelector('#avatar-save').addEventListener('click',save);
 document.querySelector('#avatar-start').addEventListener('click',()=>{save();gameThirdPerson=true;modal.classList.remove('open');hud.style.display='block';const btn=document.querySelector('.walk-start');if(btn){btn.textContent='✓ Third-person game active';btn.classList.add('active');}document.querySelector('#virtual-store').scrollIntoView({behavior:'smooth'});toast('Welcome to the 3D shopping mall, '+config.name+'!');});
 fill();
 makeAvatar();
 connectMall();
})();
