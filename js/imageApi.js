
/* LUXORA image API
   Uses the public Openverse Images API. Anonymous browser requests are supported.
   The API returns openly-licensed image records; we keep the existing image as a fallback.
*/
const IMAGE_API="https://api.openverse.org/v1/images/";
const imageCache=new Map();

async function fetchPropertyImages(query, count=20){
  if(imageCache.has(query)) return imageCache.get(query);
  try{
    const url=`${IMAGE_API}?q=${encodeURIComponent(query)}&category=photograph&aspect_ratio=wide&page_size=${count}`;
    const res=await fetch(url,{headers:{Accept:"application/json"}});
    if(!res.ok) throw new Error(`Image API ${res.status}`);
    const data=await res.json();
    const urls=(data.results||[]).map(x=>x.url||x.thumbnail).filter(Boolean);
    imageCache.set(query,urls);
    return urls;
  }catch(err){
    console.warn("LUXORA image API unavailable; keeping fallback images.",err);
    imageCache.set(query,[]);
    return [];
  }
}

async function loadApiImages(){
  const propertyQueries=[
    "modern luxury house exterior",
    "modern apartment interior",
    "luxury villa exterior",
    "contemporary duplex house"
  ];
  const locationQueries=D.cities.map(c=>`${c.name} Nigeria architecture`);
  const pools=await Promise.all(propertyQueries.map(q=>fetchPropertyImages(q,12)));
  const flat=pools.flat();
  if(flat.length){
    D.properties.forEach((p,i)=>{ if(flat[i]) p.image=flat[i]; });
    renderCards(results);
  }

  const locationResults=await Promise.all(locationQueries.map(q=>fetchPropertyImages(q,3)));
  D.cities.forEach((c,i)=>{
    const img=locationResults[i]?.[0];
    if(img) c.image=img;
  });
  renderLocations();
}
