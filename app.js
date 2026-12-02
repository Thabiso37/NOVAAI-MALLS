const malls = [
  {id:"vaal-mall",name:"Vaal on Mall",mallName:"Vaal Mall",logo:"assets/vaal-on-mall.svg",city:"Vanderbijlpark",province:"Gauteng",area:"Vaal Triangle",website:"https://vaalmallshopping.co.za/",image:"https://www.nws.co.za/wp-content/uploads/2018/10/Vaal-Mall95.png",description:"A major shopping destination in the Vaal Triangle.",stores:[
    ["Woolworths","Fashion & food","Shop 100"],["Pick n Pay","Supermarket","Shop 133"],["Edgars","Department store","Shop 89"],["Game","Department store","Shop 75A"],["Clicks","Health & beauty","Shop 113"],["Dis-Chem","Pharmacy","Shop 67"],["Foschini","Fashion","Shop 95"],["Ackermans","Fashion","Shop 57"],["Cotton On","Fashion","Shop 90"],["Mr Price","Fashion","Shop 46"],["Truworths","Fashion","Shop 161B"],["iStore","Electronics","Shop 31"],["KFC","Food","Pad 1"],["McDonald's","Food","Pad 3B"],["Ster-Kinekor","Entertainment","Mezzanine"],["Mugg & Bean","Restaurant","Shop 127"],["Pep","Fashion","Shop 85"],["Tekkie Town","Footwear","Shop S058"],["Sportscene","Fashion & sport","Shop 96"],["Cash Crusaders","Electronics","Shop 177A"]
  ]},
  {id:"botshabelo-mall",name:"Botshabelo on Mall",mallName:"Botshabelo Mall",logo:"assets/botshabelo-on-mall.svg",city:"Botshabelo",province:"Free State",area:"Botshabelo",website:"",description:"A community shopping mall serving Botshabelo and surrounding areas.",stores:[
    ["Shoprite","Supermarket","Mall tenant"],["Pick n Pay","Supermarket","Major tenant"],["Cashbuild","Building supplies","Shop 69"],["Ackermans","Fashion","Shop 17"],["PEP","Fashion","Shop 48"],["PEP Home","Homeware","Shop 56"],["PEP Cell","Mobile phones","Shop 38"],["Tekkie Town","Footwear","Shop 45"],["Markham","Fashion","Shop 22"],["Bradlows","Furniture","Shop 4"],["Clicks","Health & beauty","Mall tenant"],["KFC","Food","Shop 70"],["Hungry Lion","Food","Shop 41"],["Debonairs Pizza","Food","Shop 39"],["Sportscene","Fashion & sport","Shop 20"],["Fair Price","Fashion","Mall tenant"],["Alpha Pharm","Pharmacy","Shop 3"],["Sterns","Jewellery","Shop 61"]
  ]}
];
const $=s=>document.querySelector(s);
const mallGrid=$("#mallGrid"), search=$("#mallSearch"), dialog=$("#detailDialog");
function mallZone(m){return m.city==="Vanderbijlpark"?"Vaal":m.city;}
function renderMalls(query=""){
 const filtered=malls.filter(m=>(m.name+" "+m.city+" "+m.province+" "+m.area).toLowerCase().includes(query.toLowerCase()));
 $("#mallCount").textContent=filtered.length+" mall"+(filtered.length===1?"":"s");
 mallGrid.innerHTML=filtered.length?filtered.map((m,i)=>`<article class="mall-card" data-mall="${m.id}" tabindex="0" role="button" aria-label="View stores at ${m.name}"><div class="mall-visual">${m.image?`<img class="mall-photo" src="${m.image}" alt="Mall view of ${m.name}" loading="lazy">`:`<div class="mall-photo-placeholder"><span>${m.name}</span></div>`}<div class="mall-photo-shade"></div><span class="mall-visual-kicker">NOVAAI MALLS</span><div class="mall-visual-title"><strong>${mallZone(m)}</strong><span>ON MALL</span></div><span class="mall-number">N° ${String(i+1).padStart(2,"0")}</span></div><div class="mall-card-body"><img class="destination-logo" src="${m.logo}" alt="${m.name} logo" loading="lazy"><span class="mall-location">${m.city} · ${m.province}</span><h3>${m.mallName}</h3><div class="mall-meta"><span>${m.stores.length} listed stores</span><span class="mall-open">View stores ↗</span></div><div class="card-link"><span>EXPLORE STORES</span><span>→</span></div></div></article>`).join(""):'<div class="empty-state">No malls match that search. Try another mall or location.</div>';
}
function openMall(id){
 const mall=malls.find(m=>m.id===id);if(!mall)return;
 const storeRows=mall.stores.map((s,i)=>`<article class="store-logo-card"><div class="store-wordmark logo-tone-${i%8}" aria-hidden="true">${s[0]}</div><div class="store-info"><strong>${s[0]}</strong><span>${s[1]}</span><small>${s[2]}</small></div></article>`).join("");
 $("#dialogContent").innerHTML=`<p class="eyebrow">${mallZone(mall).toUpperCase()} ON MALL · ${mall.province.toUpperCase()}</p><img class="dialog-destination-logo" src="${mall.logo}" alt="${mall.name} logo"><h2 class="dialog-title">${mall.mallName}</h2><p class="dialog-muted">Browse stores listed at this mall. Store details can change; check with the mall before visiting a specific shop.</p><div class="store-toolbar"><label class="store-search"><span>⌕</span><input id="storeSearch" type="search" placeholder="Search stores..." autocomplete="off"></label><span class="store-count">${mall.stores.length} stores</span></div><div class="store-directory" id="storeDirectory">${storeRows}</div>${mall.website?`<div class="mall-detail-actions"><a class="button button-light" href="${mall.website}" target="_blank" rel="noopener noreferrer">Visit official mall website <span>↗</span></a></div>`:""}`;
 const input=$("#storeSearch"), directory=$("#storeDirectory");
 input.addEventListener("input",()=>{const q=input.value.trim().toLowerCase();directory.querySelectorAll(".store-logo-card").forEach(card=>{card.hidden=!card.textContent.toLowerCase().includes(q);});});
 dialog.showModal();
}
mallGrid.addEventListener("click",e=>{const card=e.target.closest("[data-mall]");if(card)openMall(card.dataset.mall)});
mallGrid.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-mall]")){e.preventDefault();openMall(e.target.dataset.mall)}});
search.addEventListener("input",()=>renderMalls(search.value));
$("#closeDialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
$("#year").textContent=new Date().getFullYear();
$("#menuToggle").addEventListener("click",()=>{const nav=$("#mainNav"),open=nav.classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",String(open))});
$("#mainNav").addEventListener("click",e=>{if(e.target.closest("a")){$("#mainNav").classList.remove("open");$("#menuToggle").setAttribute("aria-expanded","false")}});
renderMalls();
