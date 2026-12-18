import React,{useEffect,useMemo,useState} from "react";
import {Search,MapPin,Phone,Clock,Plus,Menu,X,Store,ArrowDown,Globe2,Utensils,ShoppingBasket,Shirt,Scissors,HeartPulse,Smartphone,Sofa,Car,Wrench,GraduationCap,ChevronLeft,ChevronRight,CheckCircle2,MapPinned} from "lucide-react";
import {categories,translations} from "./data";
import {getShops,saveShop,registerVisit,getPublicStats} from "./lib/db";import ShopCard from "./components/ShopCard";
import ShopMap from "./components/ShopMap";
import AdminPanel from "./AdminPanel";
import { Analytics } from "@vercel/analytics/react";

const icons={Utensils,ShoppingBasket,Shirt,Scissors,HeartPulse,Smartphone,Sofa,Car,Wrench,GraduationCap,Store};
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (value) => (value * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
    Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
export default function App(){
 if(window.location.pathname.replace(/\/$/,"")==="/admin") return <AdminPanel/>;
 const [lang,setLang]=useState("ar"),[shops,setShops]=useState([]),[category,setCategory]=useState("all"),[query,setQuery]=useState(""),[selected,setSelected]=useState(null),[showForm,setShowForm]=useState(false),[menu,setMenu]=useState(false),[loading,setLoading]=useState(true),[notice,setNotice]=useState(""),[userLocation,setUserLocation]=useState(null),[nearbyMode,setNearbyMode]=useState(false);
 const t={...translations[lang],lang},rtl=lang==="ar";
const [form,setForm]=useState({
  name:"",
  category:"",
  phone:"",
  contacts:[],
  address:"",
  hours:"",
  description:"",
  lat:"",
  lng:""
});useEffect(()=>{
  document.documentElement.lang=lang;
  document.documentElement.dir=rtl?"rtl":"ltr";
  document.title=rtl?"وين | WAYN":"WAYN";
},[lang,rtl]); useEffect(()=>{getShops().then(setShops).catch(()=>setNotice("تعذر تحميل البيانات. تحقق من إعداد قاعدة البيانات.")).finally(()=>setLoading(false));},[]);
const [stats,setStats]=useState(null);

useEffect(()=>{
  let active=true;

  async function loadStats(){
    try{
      const result=await getPublicStats();
      if(active && result) setStats(result);
    }catch(error){
      console.error("Stats error:",error);
    }
  }

  loadStats();

  const interval=setInterval(loadStats,15000);

  return ()=>{
    active=false;
    clearInterval(interval);
  };
},[]);
const normalizeSearch = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي");

const visible = useMemo(() => {
  const search = normalizeSearch(query);

  const filtered = shops.filter((shop) => {
    const matchesCategory =
      category === "all" || shop.category === category;

    const searchableText = normalizeSearch(
      [shop.name, shop.address, shop.description].join(" ")
    );

    return matchesCategory && searchableText.includes(search);
  });

  if (!nearbyMode || !userLocation) {
    return filtered;
  }

  return [...filtered].sort((a, b) => {
    const hasLocation = (shop) =>
      shop.lat != null &&
      shop.lng != null &&
      shop.lat !== "" &&
      shop.lng !== "" &&
      Number.isFinite(Number(shop.lat)) &&
      Number.isFinite(Number(shop.lng));

    if (!hasLocation(a)) return 1;
    if (!hasLocation(b)) return -1;

    const distanceA = calculateDistance(
      userLocation.lat,
      userLocation.lng,
      Number(a.lat),
      Number(a.lng)
    );

    const distanceB = calculateDistance(
      userLocation.lat,
      userLocation.lng,
      Number(b.lat),
      Number(b.lng)
    );

    return distanceA - distanceB;
  });
}, [shops, category, query, nearbyMode, userLocation]);
 const scrollTo=id=>{document.getElementById(id)?.scrollIntoView({behavior:"smooth"});setMenu(false);};
 async function submit(e){e.preventDefault();if(!form.name.trim()||!form.category||!form.address.trim()){setNotice(t.required);return;}

try{
  await saveShop({
    ...form,
    phone:form.contacts?.[0]?.number || "",
    contacts:form.contacts || [],
    lat:form.lat?Number(form.lat):null,
    lng:form.lng?Number(form.lng):null
  });

  setNotice(t.sent);

  setForm({
    name:"",
    category:"",
    phone:"",
    contacts:[],
    address:"",
    hours:"",
    description:"",
    lat:"",
    lng:""
  });

  setShowForm(false);
}
  catch{setNotice(lang==="ar"?"تعذر إرسال الاقتراح. حاول لاحقاً.":"Could not submit. Please try again.");}
 }
 const changeLang=()=>setLang(x=>x==="ar"?"en":"ar");
 function findNearbyShops() {
  if (!navigator.geolocation) {
    setNotice(
      lang === "ar"
        ? "متصفحك لا يدعم تحديد الموقع."
        : "Your browser does not support geolocation."
    );
    return;
  }

  setNotice(
    lang === "ar"
      ? "جاري تحديد موقعك..."
      : "Getting your location..."
  );

  navigator.geolocation.getCurrentPosition(
    (position) => {
      setUserLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      });

      setNearbyMode(true);
      setNotice(
        lang === "ar"
          ? "تم تحديد موقعك بنجاح."
          : "Your location was found."
      );
    },
    () => {
      setNotice(
        lang === "ar"
          ? "تعذر تحديد موقعك. تأكد من السماح بالوصول للموقع."
          : "Could not get your location. Please allow location access."
      );
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    }
  );
}
 return <div className="app-shell">
  <header className="site-header"><div className="header-inner">
   <a className="brand" href="#home" onClick={e=>{e.preventDefault();scrollTo("home");}}><span className="brand-mark"><MapPinned size={22}/></span><span><b>{t.brand}</b><small>{t.tagline}</small></span></a>
   <nav className={menu?"nav-links open":"nav-links"}><button onClick={()=>scrollTo("home")}>{t.navHome}</button><button onClick={()=>scrollTo("explore")}>{t.navExplore}</button><button onClick={()=>scrollTo("map")}>{t.navMap}</button><button onClick={()=>scrollTo("about")}>{t.navAbout}</button></nav>
<div className="header-actions">
  <button className="language-button" onClick={changeLang}>
    <Globe2 size={17}/>{t.language}
  </button>
  <button className="language-button" onClick={()=>window.location.href="/admin"}>
    <Store size={17}/>{rtl?"الإدارة":"Admin"}
  </button>
  <button className="add-top" onClick={()=>setShowForm(true)}>
    <Plus size={17}/>{t.addShop}
  </button>
  <button className="menu-button" aria-label="Menu" onClick={()=>setMenu(!menu)}>
    {menu?<X/>:<Menu/>}
  </button>
</div>  </div></header>
  <main>
   <section className="hero" id="home"><div className="hero-grid"><div className="hero-copy"><span className="eyebrow"><span className="live-dot"></span>{t.heroEyebrow}</span>
    <h1>{t.heroTitle}<br/><em>{t.heroAccent}</em></h1><p>{t.heroText}</p>
    <div className="hero-search"><Search size={20}/><input value={query} onChange={e=>{setQuery(e.target.value);scrollTo("explore");}} placeholder={t.searchPlaceholder}/><button onClick={()=>scrollTo("explore")}>{t.searchButton}</button></div>
    <div className="hero-note"><MapPin size={15}/>{t.allArea}<span>•</span>{rtl?"دليل مجتمعي متجدد":"A community-powered directory"}</div>
   </div><div className="hero-art"><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div><div className="map-card"><div className="map-card-head"><span className="map-pin-icon"><MapPin size={19}/></span><div><b>{rtl?"اكتشف محيطك":"Explore nearby"}</b><small>{rtl?"اكتشف الأماكن من حولك":"Discover places around you"}</small></div></div><div className="abstract-map"><div className="street street-a"></div><div className="street street-b"></div><div className="street street-c"></div><div className="map-block block-a"></div><div className="map-block block-b"></div><div className="map-block block-c"></div><div className="map-block block-d"></div><div className="map-point point-a"><span></span></div><div className="map-point point-b"><span></span></div><div className="map-point point-c"><span></span></div><div className="map-label">{rtl?"ضاحيتك أقرب":"Your neighborhood"}</div></div><div className="map-card-foot"><span><i></i>{rtl?"دليلك لاكتشاف كل شيء":"Your guide to discover everything"}</span><ArrowDown size={17}/></div></div><div className="floating-tag tag-top"><Store size={17}/><span>{rtl?"محلات المنطقة":"Local businesses"}</span></div><div className="floating-tag tag-bottom"><CheckCircle2 size={17}/><span>{rtl?"معلومات يتم التحقق منها":"Reviewed information"}</span></div></div></div></section>
   <section className="categories-section section-wrap"><div className="section-heading"><div><span className="section-kicker">{rtl?"اكتشف ضاحيتك":"DISCOVER YOUR AREA"}</span><h2>{t.categoriesTitle}</h2><p>{t.categoriesSub}</p></div><button className="text-link" onClick={()=>{setCategory("all");scrollTo("explore");}}>{t.all} <ChevronLeft size={17}/></button></div>
    <div className="category-grid"><button className={`category-tile all-tile ${category==="all"?"active":""}`} onClick={()=>setCategory("all")}><span className="category-icon"><Store/></span><b>{t.all}</b><small>{rtl?"عرض كل المحلات":"View all businesses"}</small></button>
     {categories.map(c=>{const Icon=icons[c.icon]||Store;return <button key={c.id} className={`category-tile ${category===c.id?"active":""}`} onClick={()=>{setCategory(c.id);scrollTo("explore");}}><span className={`category-icon ${c.color}`}><Icon/></span><b>{rtl?c.name:c.en}</b><small>{rtl?"استكشف الأماكن":"Explore places"}</small></button>;})}
    </div>
   </section>
   <section className="explore-section section-wrap" id="explore"><div className="section-heading"><div><span className="section-kicker">{rtl?"دليل الأعمال المحلي":"LOCAL BUSINESS DIRECTORY"}</span><h2>{t.featuredTitle}</h2><p>{t.featuredSub}</p></div><span className="result-count">{visible.length} {rtl?"محل":"businesses"}</span></div>
    <div className="filter-row"><div className="filter-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.searchPlaceholder}/></div><select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{t.all}</option>{categories.map(c=><option value={c.id} key={c.id}>{rtl?c.name:c.en}</option>)}</select></div>
    <button
  className="secondary-button"
  onClick={() => {
    if (nearbyMode) {
      setNearbyMode(false);
      setUserLocation(null);
      setNotice(
        rtl
          ? "تم إيقاف ترتيب المحلات حسب القرب."
          : "Nearby sorting disabled."
      );
    } else {
      findNearbyShops();
    }
  }}
>
  <MapPin size={17} />
  {nearbyMode
    ? (rtl ? "عرض الترتيب العادي" : "Show normal order")
    : (rtl ? "المحلات الأقرب إليك" : "Nearest shops")}
</button>
    {loading?<div className="empty-state"><div className="spinner"></div><p>{t.loading}</p></div>:visible.length?<div className="shops-grid">{visible.map(s => {
  const hasLocation =
    s.lat != null &&
    s.lng != null &&
    s.lat !== "" &&
    s.lng !== "" &&
    Number.isFinite(Number(s.lat)) &&
    Number.isFinite(Number(s.lng));

  const distance =
    nearbyMode && userLocation && hasLocation
      ? calculateDistance(
          userLocation.lat,
          userLocation.lng,
          Number(s.lat),
          Number(s.lng)
        )
      : null;

  return (
    <ShopCard
      key={s.id}
      shop={s}
      onSelect={setSelected}
      t={t}
      distance={distance}
    />
  );
})}</div>:<div className="empty-state"><span className="empty-icon"><Store size={28}/></span><h3>{query||category!=="all"?t.noResults:t.emptyTitle}</h3><p>{query||category!=="all"?t.noResults:t.emptyText}</p><button className="primary-button" onClick={()=>setShowForm(true)}><Plus size={17}/>{t.addShop}</button></div>}
   </section>
   <section className="map-section section-wrap" id="map"><div className="section-heading"><div><span className="section-kicker">{rtl?"اعثر على المكان":"FIND THE PLACE"}</span><h2>{t.mapTitle}</h2><p>{t.mapSub}</p></div><span className="map-count"><MapPin size={16}/>{shops.filter(s=>s.lat&&s.lng).length} {rtl?"موقع":"locations"}</span></div>
    {shops.some(s=>s.lat&&s.lng)?<ShopMap shops={shops}/>:<div className="map-placeholder"><div className="map-placeholder-pattern"></div><span className="map-placeholder-icon"><MapPin size={28}/></span><h3>{t.mapEmpty}</h3><p>{rtl?"سنضيف النقاط بعد تثبيت إحداثيات كل محل.":"Pins will appear once each business location is confirmed."}</p></div>}
   </section>
   <section className="about-section" id="about"><div className="about-inner"><div className="about-symbol"><MapPinned size={34}/></div><div><span className="section-kicker">{rtl?"عن المشروع":"ABOUT THE PROJECT"}</span><h2>{t.aboutTitle}</h2><p>{t.aboutText}</p></div><button className="about-button" onClick={()=>setShowForm(true)}>{t.addShop}<ChevronLeft size={17}/></button></div></section>
  </main>
  <footer className="footer"><div className="footer-inner"><div className="footer-brand"><MapPinned size={21}/><b>{t.brand}</b></div><p>{t.footerNote}</p><span>©️ {new Date().getFullYear()} وين | WAYN</span></div></footer>
  {notice&&<div className="toast" role="status">{notice}<button onClick={()=>setNotice("")}><X size={16}/></button></div>}
  {showForm&&<div className="modal-backdrop" onClick={()=>setShowForm(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="section-kicker">{rtl?"ساهم في الدليل":"CONTRIBUTE"}</span><h2>{t.formTitle}</h2><p>{t.formHint}</p></div><button className="icon-button" onClick={()=>setShowForm(false)}><X/></button></div><form onSubmit={submit} className="shop-form">
   <label>{t.shopName} *<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></label>
   <label>{t.category} *<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} required><option value="">{t.chooseCategory}</option>{categories.map(c=><option key={c.id} value={c.id}>{rtl?c.name:c.en}</option>)}</select></label>

<div className="contact-fields">
  <label>{rtl ? "أرقام التواصل" : "Contact Numbers"}</label>

  {form.contacts.map((contact,index)=>(
    <div className="contact-row" key={index}>
      <input
        value={contact.number}
        onChange={e=>{
          const contacts=[...form.contacts];
          contacts[index]={...contact,number:e.target.value};
          setForm({...form,contacts,phone:contacts[0]?.number||""});
        }}
        placeholder="+963..."
        type="tel"
      />

      <select
        value={contact.type}
        onChange={e=>{
          const contacts=[...form.contacts];
          contacts[index]={...contact,type:e.target.value};
          setForm({...form,contacts});
        }}
      >
        <option value="mobile">{rtl?"موبايل":"Mobile"}</option>
        <option value="phone">{rtl?"أرضي":"Landline"}</option>
        <option value="whatsapp">{rtl?"واتساب":"WhatsApp"}</option>
      </select>

      <button
        type="button"
        onClick={()=>{
          const contacts=form.contacts.filter((_,i)=>i!==index);
          setForm({...form,contacts,phone:contacts[0]?.number||""});
        }}
      >
        ✕
      </button>
    </div>
  ))}

  <button
    type="button"
    onClick={()=>{
      setForm({
        ...form,
        contacts:[...form.contacts,{number:"",type:"mobile"}]
      });
    }}
  >
    + {rtl?"إضافة رقم آخر":"Add another number"}
  </button>
</div>
   <label>{t.shopAddress} *<input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} required/></label>
   <label>{t.shopHours}<input value={form.hours} onChange={e=>setForm({...form,hours:e.target.value})} placeholder={rtl?"مثال: يومياً 9 صباحاً – 11 مساءً":"e.g. Daily 9 AM – 11 PM"}/></label>
   <label>{t.shopDescription}<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
   <div className="form-two"><label>{t.mapLat}<input type="number" step="any" value={form.lat} onChange={e=>setForm({...form,lat:e.target.value})}/></label><label>{t.mapLng}<input type="number" step="any" value={form.lng} onChange={e=>setForm({...form,lng:e.target.value})}/></label></div>
   <div className="form-actions"><button type="button" className="secondary-button" onClick={()=>setShowForm(false)}>{t.cancel}</button><button className="primary-button" type="submit">{t.send}</button></div>
  </form></div></div>}
  {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><div className="modal detail-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="section-kicker">{rtl?"تفاصيل المحل":"BUSINESS DETAILS"}</span><h2>{selected.name}</h2><p>{categories.find(c=>c.id===selected.category)?.[rtl?"name":"en"]}</p></div><button className="icon-button" onClick={()=>setSelected(null)}><X/></button></div>
<div className="detail-list">
  <div>
    <MapPin/>
    <span>
      <b>{t.address}</b>
      {selected.address}
    </span>
  </div>

  <div>
    <Phone/>
    <span>
      <b>{t.phone}</b>

      {(selected.contacts?.length
        ? selected.contacts
        : selected.phone
          ? [{number:selected.phone,type:"phone"}]
          : []
      ).length > 0 ? (
        <div className="detail-contacts">
          {(selected.contacts?.length
            ? selected.contacts
            : [{number:selected.phone,type:"phone"}]
          ).map((contact,index)=>{
            const whatsapp=contact.type==="whatsapp";
            const number=contact.number||"";

            return (
              <a
                key={index}
                href={whatsapp
                  ? `https://wa.me/${number.replace(/\D/g,"")}`
                  : `tel:${number}`}
                target={whatsapp?"_blank":undefined}
                rel={whatsapp?"noopener noreferrer":undefined}
              >
                {contact.type==="whatsapp"
                  ? (rtl?"واتساب":"WhatsApp")
                  : contact.type==="mobile"
                    ? (rtl?"موبايل":"Mobile")
                    : (rtl?"أرضي":"Landline")
                }
                {" — "}
                {number}
              </a>
            );
          })}
        </div>
      ) : t.notAvailable}
    </span>
  </div>

  <div>
    <Clock/>
    <span>
      <b>{t.hours}</b>
      {selected.hours||t.notAvailable}
    </span>
  </div>
</div>
   {selected.description&&<p className="detail-description">{selected.description}</p>}
<div className="form-actions">
  {(selected.contacts?.find(c=>c.type!=="whatsapp"&&c.number)?.number || selected.phone) && (
    <a
      className="primary-button"
      href={`tel:${selected.contacts?.find(c=>c.type!=="whatsapp"&&c.number)?.number || selected.phone}`}
    >
      <Phone size={17}/>
      {t.call}
    </a>
  )}

  {selected.lat&&selected.lng&&(
    <a
      className="secondary-button"
      target="_blank"
      rel="noreferrer"
      href={`https://www.google.com/maps?q=${selected.lat},${selected.lng}`}
    >
      {t.directions}
    </a>
  )}
</div>
  </div></div>}
  <div className="stats-section">
  <div className="stats-card">
    <span>👁️</span>
    <strong>{Number(stats?.visits ?? 0).toLocaleString()}</strong>
    <p>{rtl?"إجمالي الزيارات":"Total Visits"}</p>
  </div>

  <div className="stats-card">
    <span>🏪</span>
    <strong>{Number(stats?.published_shops ?? 0).toLocaleString()}</strong>
    <p>{rtl?"المحلات المنشورة":"Published Shops"}</p>
  </div>

  <div className="stats-card">
    <span>🤝</span>
    <strong>{Number(stats?.pending_suggestions ?? 0).toLocaleString()}</strong>
    <p>{rtl?"اقتراحات قيد المراجعة":"Pending Suggestions"}</p>
  </div>
</div>
  <div className="demo-note">{t.localMode}</div>
  <Analytics />
 </div>;
}