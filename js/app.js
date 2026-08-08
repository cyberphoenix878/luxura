const D=LUXORA_DATA;
const $=s=>document.querySelector(s);
let filters={city:"",type:"",purpose:"",max:"",query:""};
let results=[...D.properties];

function money(n){return "₦"+n.toLocaleString("en-NG")}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function getFavs(){return JSON.parse(localStorage.getItem("luxoraFavorites")||"[]")}
function saveFavs(a){localStorage.setItem("luxoraFavorites",JSON.stringify(a));updateFavCount()}
function updateFavCount(){$("#favCount").textContent=getFavs().length}
function renderCards(list){
 const grid=$("#propertyGrid"), empty=$("#emptyState");
 grid.innerHTML="";
 if(!list.length){empty.classList.remove("hidden");return}
 empty.classList.add("hidden");
 const favs=getFavs();
 list.forEach(p=>{
  const card=document.createElement("article");card.className="card";
  card.innerHTML=`<div class="cardImg"><img src="${p.image}" alt="${escapeHtml(p.title)}"><span class="tag">${p.purpose==="Rent"?"For Rent":"For Sale"}</span><button class="heart ${favs.includes(p.id)?"saved":""}" data-id="${p.id}">${favs.includes(p.id)?"♥":"♡"}</button></div>
  <div class="cardBody"><div class="price">${money(p.price)}${p.purpose==="Rent"?'<small>/ year</small>':''}</div><h3>${escapeHtml(p.title)}</h3><p class="muted">${escapeHtml(p.area)}, ${escapeHtml(p.city)}</p><div class="meta">${p.beds} Beds · ${p.baths} Baths · ${p.areaSqm} m²</div><div class="cardActions"><button class="outline small" data-view="${p.id}">View details</button><button class="primary small" data-book="${p.id}">Book viewing</button></div></div>`;
  grid.appendChild(card)
 });
 grid.querySelectorAll(".heart").forEach(b=>b.onclick=()=>{let a=getFavs(),id=b.dataset.id;a=a.includes(id)?a.filter(x=>x!==id):[...a,id];saveFavs(a);b.classList.toggle("saved");b.textContent=a.includes(id)?"♥":"♡";renderFavorites()});
 grid.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>openDetails(D.properties.find(x=>x.id===b.dataset.view)));
 grid.querySelectorAll("[data-book]").forEach(b=>b.onclick=()=>openBooking(D.properties.find(x=>x.id===b.dataset.book)));
}
function apply(){
 let list=D.properties.filter(p=>(!filters.city||p.city===filters.city)&&(!filters.type||p.type===filters.type)&&(!filters.purpose||p.purpose===filters.purpose)&&(!filters.max||p.price<=Number(filters.max))&&(!filters.query||(`${p.title} ${p.city} ${p.area}`).toLowerCase().includes(filters.query)));
 const sort=$("#sortSelect").value;
 if(sort==="low")list.sort((a,b)=>a.price-b.price);if(sort==="high")list.sort((a,b)=>b.price-a.price);if(sort==="new")list.sort((a,b)=>b.year-a.year);if(sort==="featured")list.sort((a,b)=>Number(b.featured)-Number(a.featured));
 results=list;renderCards(list);renderFilterPills()
}
function renderFilterPills(){let arr=[];if(filters.city)arr.push(filters.city);if(filters.type)arr.push(filters.type);if(filters.purpose)arr.push(filters.purpose);if(filters.max)arr.push("Up to "+money(Number(filters.max)));$("#activeFilters").innerHTML=arr.map(x=>`<span>${x} <button data-clear="${x}">×</button></span>`).join("");$("#activeFilters").querySelectorAll("button").forEach(b=>b.onclick=()=>{filters={city:"",type:"",purpose:"",max:"",query:""};syncControls();apply()})}
function syncControls(){$("#searchLocation").value=filters.city;$("#searchType").value=filters.type;$("#searchPurpose").value=filters.purpose;$("#searchPrice").value=filters.max}
function openDetails(p){
 $("#modalBody").innerHTML=`<img class="modalImg" src="${p.image}" alt="${escapeHtml(p.title)}"><div class="modalContent"><div class="eyebrow">${p.purpose==="Rent"?"FOR RENT":"FOR SALE"} · ${p.city.toUpperCase()}</div><h2>${escapeHtml(p.title)}</h2><p class="muted">${escapeHtml(p.area)}, ${escapeHtml(p.state)}</p><div class="modalPrice">${money(p.price)} ${p.purpose==="Rent"?"/ year":""}</div><div class="detailStats"><span><b>${p.beds}</b> Beds</span><span><b>${p.baths}</b> Baths</span><span><b>${p.areaSqm}</b> m²</span><span><b>${p.year}</b> Built</span></div><p>${escapeHtml(p.desc)}</p><div class="cardActions"><button class="outline" onclick="closeModal()">Close</button><button class="primary" onclick="openBooking(D.properties.find(x=>x.id==='${p.id}'))">Schedule viewing</button></div></div>`;$("#modal").classList.remove("hidden")
}
function openBooking(p){
 $("#modalBody").innerHTML=`<div class="modalContent"><div class="eyebrow">PRIVATE VIEWING</div><h2>Schedule a viewing</h2><p class="muted">${escapeHtml(p.title)} · ${p.city}</p><form id="bookingForm" class="contactForm"><input name="name" required placeholder="Full name"><input name="phone" required placeholder="Phone number"><input name="email" type="email" required placeholder="Email address"><input name="date" type="date" required min="${new Date().toISOString().split("T")[0]}"><select name="time" required><option value="">Preferred time</option><option>9:00 AM</option><option>11:00 AM</option><option>1:00 PM</option><option>3:00 PM</option><option>5:00 PM</option></select><button class="primary">Confirm viewing</button></form></div>`;
 $("#bookingForm").onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),ref="LX-VW-"+Math.random().toString(36).slice(2,8).toUpperCase();let booking={ref,property:p.title,propertyId:p.id,city:p.city,name:f.get("name"),phone:f.get("phone"),email:f.get("email"),date:f.get("date"),time:f.get("time"),created:new Date().toISOString()};let all=JSON.parse(localStorage.getItem("luxoraBookings")||"[]");all.push(booking);localStorage.setItem("luxoraBookings",JSON.stringify(all));$("#modalBody").innerHTML=`<div class="confirmation"><div class="check">✓</div><p class="eyebrow">VIEWING CONFIRMED</p><h2>Your viewing is booked.</h2><p>${escapeHtml(p.title)}</p><div class="receipt"><b>Reference</b><span>${ref}</span><b>Date</b><span>${booking.date}</span><b>Time</b><span>${booking.time}</span><b>Location</b><span>${p.area}, ${p.city}</span></div><button class="primary" onclick="closeModal()">Done</button></div>`}
}
function renderLocations(){
 $("#locationGrid").innerHTML=D.cities.map(c=>`<button class="locationCard" data-city="${c.name}"><img src="${c.image}" alt="${c.name}"><span><b>${c.name}</b><small>${c.state}</small></span></button>`).join("");
 $("#locationGrid").querySelectorAll("button").forEach(b=>b.onclick=()=>{filters.city=b.dataset.city;syncControls();apply();$("#properties").scrollIntoView({behavior:"smooth"})})
}
function renderAgents(){$("#agentGrid").innerHTML=D.agents.map(a=>`<article class="agent"><div class="avatar">${a.initials}</div><h3>${a.name}</h3><p>${a.role}</p><small>${a.city}</small><button class="outline small" onclick="contactAgent('${a.name}')">Contact agent</button></article>`).join("")}
function contactAgent(name){$("#contact").scrollIntoView({behavior:"smooth"});$("#contactForm").message.value=`I'd like to speak with ${name} about a property.`}
function renderFavorites(){
 let ids=getFavs(),list=D.properties.filter(p=>ids.includes(p.id));
 $("#favoritesList").innerHTML=list.length?list.map(p=>`<div class="favItem"><img src="${p.image}" alt=""><div><b>${p.title}</b><small>${p.city} · ${money(p.price)}</small><button data-viewfav="${p.id}">View</button></div></div>`).join(""):'<p class="muted">No saved properties yet.</p>';
 $("#favoritesList").querySelectorAll("[data-viewfav]").forEach(b=>b.onclick=()=>openDetails(D.properties.find(x=>x.id===b.dataset.viewfav)));
}
$("#searchForm").onsubmit=e=>{e.preventDefault();filters={city:$("#searchLocation").value,type:$("#searchType").value,purpose:$("#searchPurpose").value,max:$("#searchPrice").value,query:""};apply();$("#properties").scrollIntoView({behavior:"smooth"})};
$("#sortSelect").onchange=apply;$("#clearFilters").onclick=()=>{filters={city:"",type:"",purpose:"",max:"",query:""};syncControls();apply()};
$("#favoritesBtn").onclick=()=>{$("#drawer").classList.remove("hidden");renderFavorites()};$("#closeDrawer").onclick=()=>$("#drawer").classList.add("hidden");
$("#closeModal").onclick=()=>closeModal();$("#modal").onclick=e=>{if(e.target.id==="modal")closeModal()};function closeModal(){$("#modal").classList.add("hidden")}
function applyTheme(theme){
 document.body.classList.toggle("dark",theme==="dark");
 localStorage.setItem("luxoraTheme",theme);
 $("#themeBtn").textContent=theme==="dark"?"☀":"☾";
 $("#themeBtn").setAttribute("aria-label",theme==="dark"?"Switch to light mode":"Switch to dark mode");
}
$("#themeBtn").onclick=()=>applyTheme(document.body.classList.contains("dark")?"light":"dark");
$("#contactForm").onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),items=JSON.parse(localStorage.getItem("luxoraEnquiries")||"[]");items.push(Object.fromEntries(f));localStorage.setItem("luxoraEnquiries",JSON.stringify(items));$("#contactMsg").textContent="Enquiry sent successfully. We'll contact you soon.";e.target.reset()};
$("#menuBtn").onclick=()=>document.querySelector("nav").classList.toggle("mobileNav");
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();$("#drawer").classList.add("hidden")}});
D.cities.forEach(c=>$("#searchLocation").insertAdjacentHTML("beforeend",`<option value="${c.name}">${c.name}, ${c.state}</option>`));
renderLocations();renderAgents();updateFavCount();apply();
applyTheme(localStorage.getItem("luxoraTheme")==="dark"?"dark":"light");
loadApiImages();
