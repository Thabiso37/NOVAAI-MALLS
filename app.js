const malls = [
  {id:"nova-central",name:"Nova Central Mall",city:"Johannesburg",province:"Gauteng",stores:[{name:"Urban Style",type:"Fashion",products:["Everyday Sneakers","Classic Denim","Streetwear Hoodie"]},{name:"Tech Corner",type:"Electronics",products:["Wireless Headphones","Smart Watch","Portable Speaker"]},{name:"Daily Market",type:"Lifestyle",products:["Reusable Bottle","Travel Mug","Gift Set"]}]},
  {id:"golden-square",name:"Golden Square",city:"Pretoria",province:"Gauteng",stores:[{name:"The Style Edit",type:"Fashion",products:["Summer Shirt","Canvas Bag","Classic Cap"]},{name:"Gadget Hub",type:"Electronics",products:["Bluetooth Speaker","Power Bank","Wireless Mouse"]},{name:"Home & Living",type:"Home",products:["Desk Lamp","Decor Vase","Soft Throw"]}]},
  {id:"riverwalk",name:"Riverwalk Mall",city:"Sebokeng",province:"Gauteng",stores:[{name:"Street Culture",type:"Fashion",products:["Graphic Tee","Casual Trainers","Denim Jacket"]},{name:"Mobile Spot",type:"Electronics",products:["Phone Charger","Earbuds","Phone Stand"]},{name:"Fresh Finds",type:"Lifestyle",products:["Scented Candle","Water Bottle","Notebook Set"]}]}
];
const ads=[
 {title:"Your mall. Your moment.",kicker:"WELCOME",description:"Discover what's waiting for you.",duration:8},
 {title:"Find your next favourite.",kicker:"EXPLORE",description:"Browse stores and see what inspires you.",duration:5},
 {title:"Good things are happening.",kicker:"MALL HIGHLIGHTS",description:"Stay tuned for updates and announcements.",duration:10},
 {title:"Support local. Shop inspired.",kicker:"COMMUNITY",description:"Discover independent stores and fresh finds.",duration:7},
 {title:"See you at the mall.",kicker:"STAY CONNECTED",description:"Your next experience starts with NOVAAI MALLS.",duration:10}
];
const $=s=>document.querySelector(s);
const mallGrid=$("#mallGrid"), search=$("#mallSearch"), dialog=$("#detailDialog");
function renderMalls(query=""){
 const filtered=malls.filter(m=>(m.name+" "+m.city+" "+m.province).toLowerCase().includes(query.toLowerCase()));
 $("#mallCount").textContent=filtered.length+" destination"+(filtered.length===1?"":"s");
 mallGrid.innerHTML=filtered.length?filtered.map((m,i)=>`<article class="mall-card" data-mall="${m.id}" tabindex="0" role="button" aria-label="Explore ${m.name}"><div class="mall-visual"><div class="mini-building"></div><span class="mall-number">N° 0${i+1}</span></div><div class="mall-card-body"><span class="mall-location">${m.city} · ${m.province}</span><h3>${m.name}</h3><div class="mall-meta"><span>${m.stores.length} demo stores</span><span class="mall-open">Explore ↗</span></div><div class="card-link"><span>DISCOVER THIS MALL</span><span>→</span></div></div></article>`).join(""):'<div class="empty-state">No malls match that search. Try another name or city.</div>';
}
function openMall(id){
 const mall=malls.find(m=>m.id===id);if(!mall)return;
 $("#dialogContent").innerHTML=`<p class="eyebrow">${mall.city.toUpperCase()} · ${mall.province.toUpperCase()}</p><h2 class="dialog-title">${mall.name}</h2><p class="dialog-muted">Explore the stores listed in this demonstration. Store and product information below is sample content, not live inventory.</p><div class="store-list">${mall.stores.map((s,i)=>`<div class="store-row"><div><b>${s.name}</b><small>${s.type} · Demo store</small></div><button data-store="${mall.id}|${i}">View store →</button></div>`).join("")}</div>`;
 dialog.showModal();
}
function openStore(mallId,index){
 const mall=malls.find(m=>m.id===mallId),store=mall?.stores[index];if(!store)return;
 $("#dialogContent").innerHTML=`<p class="eyebrow">${mall.name.toUpperCase()}</p><h2 class="dialog-title">${store.name}</h2><p class="dialog-muted">${store.type} · Demonstration store</p><h3 style="font:700 14px Manrope;margin:24px 0 0">Sample products</h3><div class="product-list">${store.products.map((p,i)=>`<div class="product"><b>${p}</b><small>Demo product ${String(i+1).padStart(2,"0")}</small></div>`).join("")}</div>`;
}
mallGrid.addEventListener("click",e=>{const card=e.target.closest("[data-mall]");if(card)openMall(card.dataset.mall)});
mallGrid.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-mall]")){e.preventDefault();openMall(e.target.dataset.mall)}});
$("#dialogContent").addEventListener("click",e=>{const btn=e.target.closest("[data-store]");if(btn){const [id,index]=btn.dataset.store.split("|");openStore(id,Number(index))}});
search.addEventListener("input",()=>renderMalls(search.value));
$("#closeDialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
$("#year").textContent=new Date().getFullYear();
$("#menuToggle").addEventListener("click",()=>{const nav=$("#mainNav"),open=nav.classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open))});
$("#mainNav").addEventListener("click",e=>{if(e.target.closest("a")){$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false")}});
renderMalls();
