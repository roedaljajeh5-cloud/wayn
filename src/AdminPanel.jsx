import React,{useEffect,useMemo,useState} from "react";
import {ArrowLeft,Check,Clock,Edit3,LogOut,MapPin,Plus,RefreshCw,Search,ShieldCheck,Store,Trash2,X} from "lucide-react";
import {categories} from "./data";
import {readShopsExcel} from "./excelImport";
import LocationPicker from "./components/LocationPicker";
import {deleteShop,getAdminSession,getAdminShops,signInAdmin,signOutAdmin,updateShop} from "./lib/db";
const blank={
  name:"",
  category:"",
  phone:"",
  contacts:[],
  address:"",
  hours:"",
  description:"",
  lat:"",
  lng:""
};function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي");
}

function shopDuplicateKey(shop) {
  return `${normalizeText(shop.name)}|${normalizeText(shop.address)}`;
}
export default function AdminPanel(){
 const [excelPreview,setExcelPreview]=useState([]);   
 const [lang,setLang]=useState("ar"),[session,setSession]=useState(null),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[shops,setShops]=useState([]),[filter,setFilter]=useState("pending"),[query,setQuery]=useState(""),[editing,setEditing]=useState(null),[form,setForm]=useState(blank),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");
 const ar=lang==="ar",dir=ar?"rtl":"ltr";
 const tx=ar?{title:"لوحة إدارة وين",sub:"إدارة المحلات والاقتراحات والتصنيفات",email:"البريد الإلكتروني",password:"كلمة المرور",login:"تسجيل الدخول",pending:"بانتظار المراجعة",approved:"منشورة",all:"كل المحلات",search:"ابحث عن محل...",name:"اسم المحل",category:"التصنيف",phone:"الهاتف",address:"العنوان",hours:"أوقات الدوام",description:"الوصف",lat:"خط العرض",lng:"خط الطول",save:"حفظ التعديلات",cancel:"إلغاء",approve:"نشر المحل",unpublish:"إلغاء النشر",edit:"تعديل",remove:"حذف",refresh:"تحديث",logout:"تسجيل الخروج",empty:"لا توجد محلات ضمن هذا القسم.",loginError:"تعذر تسجيل الدخول. تحقق من البيانات وصلاحية حساب المسؤول.",config:"يجب إعداد Supabase أولاً. راجع ملف .env.example وتعليمات schema.sql.",saved:"تم حفظ التغييرات.",deleted:"تم حذف المحل.",confirm:"هل أنت متأكد من حذف هذا المحل نهائياً؟",review:"مراجعة وإدارة المحلات",newShop:"إضافة محل مباشرة",security:"منطقة إدارية محمية",date:"تاريخ الإضافة"}:{title:"WAYN Admin",sub:"Manage businesses, submissions and listings",email:"Email",password:"Password",login:"Sign in",pending:"Pending review",approved:"Published",all:"All businesses",search:"Search businesses...",name:"Business name",category:"Category",phone:"Phone",address:"Address",hours:"Opening hours",description:"Description",lat:"Latitude",lng:"Longitude",save:"Save changes",cancel:"Cancel",approve:"Publish business",unpublish:"Unpublish",edit:"Edit",remove:"Delete",refresh:"Refresh",logout:"Sign out",empty:"No businesses in this section.",loginError:"Sign in failed. Check your credentials and admin access.",config:"Supabase must be configured first. See .env.example and schema.sql.",saved:"Changes saved.",deleted:"Business deleted.",confirm:"Are you sure you want to permanently delete this business?",review:"Review and manage businesses",newShop:"Add a business",security:"Protected admin area",date:"Submitted"};
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=dir;getAdminSession().then(s=>{if(s){setSession(s);load();}}).catch(()=>{});},[]);
 async function load(){setBusy(true);setError("");try{setShops(await getAdminShops());}catch(e){setError(e.message||tx.loginError);}finally{setBusy(false);}}
 async function handleExcelFile(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  setBusy(true);
  setError("");
  setNotice("");

  try {
    const rows = await readShopsExcel(file);
    setExcelPreview(rows);
    setNotice(
      ar
        ? `تمت قراءة ${rows.length} محل من الملف.`
        : `Read ${rows.length} businesses from the file.`
    );
  } catch (err) {
    setError(
      ar
        ? "تعذر قراءة ملف Excel. تأكد من صحة الملف."
        : "Could not read the Excel file."
    );
  } finally {
    setBusy(false);
    e.target.value = "";
  }
}
async function importExcelShops() {
  const validShops = excelPreview.filter(shop => shop.valid);

  if (!validShops.length) {
    setError(ar ? "لا توجد محلات صالحة للاستيراد." : "No valid businesses to import.");
    return;
  }

  setBusy(true);
  setError("");
  setNotice("");

  try {
    const { supabase } = await import("./lib/db");

    if (!supabase) {
      throw new Error("SUPABASE_NOT_CONFIGURED");
    }

    // جلب المحلات الموجودة في قاعدة البيانات
    const { data: existingShops, error: fetchError } = await supabase
      .from("shops")
      .select("name,address");

    if (fetchError) throw fetchError;

    const existingKeys = new Set(
      (existingShops || []).map(shopDuplicateKey)
    );

    const seenKeys = new Set();

    const uniqueShops = validShops.filter(shop => {
      const key = shopDuplicateKey(shop);

      if (existingKeys.has(key) || seenKeys.has(key)) {
        return false;
      }

      seenKeys.add(key);
      return true;
    });

    const duplicateCount = validShops.length - uniqueShops.length;

    if (!uniqueShops.length) {
      setNotice(
        ar
          ? `كل المحلات مكررة. تم استبعاد ${duplicateCount} محل.`
          : `All businesses were duplicates. ${duplicateCount} skipped.`
      );
      return;
    }

    const payload = uniqueShops.map(({ excelRow, valid, ...shop }) => ({
      ...shop,
      lat: shop.lat === "" ? null : Number(shop.lat),
      lng: shop.lng === "" ? null : Number(shop.lng),
      approved: false,
    }));

    const { error } = await supabase
      .from("shops")
      .insert(payload);

    if (error) throw error;

    setNotice(
      ar
        ? `تم استيراد ${payload.length} محل، واستبعاد ${duplicateCount} محل مكرر. المحلات بانتظار المراجعة.`
        : `Imported ${payload.length} businesses and skipped ${duplicateCount} duplicates.`
    );

    setExcelPreview([]);
    await load();

  } catch (err) {
    setError(err.message || "Import failed");
  } finally {
    setBusy(false);
  }
}
 async function login(e){e.preventDefault();setBusy(true);setError("");try{await signInAdmin(email,password);const s=await getAdminSession();setSession(s);await load();}catch(e){setError(e.message==="SUPABASE_NOT_CONFIGURED"?tx.config:tx.loginError);}finally{setBusy(false);}}
 async function logout(){await signOutAdmin();setSession(null);setShops([]);}
function startEdit(shop=null){
  setEditing(shop?.id||"new");

  setForm(shop ? {
    ...shop,
    phone: shop.phone || shop.contacts?.[0]?.number || "",
    contacts: Array.isArray(shop.contacts) && shop.contacts.length
      ? shop.contacts
      : shop.phone
        ? [{number:shop.phone,type:"phone"}]
        : [],
    lat:shop.lat??"",
    lng:shop.lng??""
  } : {...blank});
}
async function save(e){
  e.preventDefault();
  setBusy(true);

  try{
    const contacts=(form.contacts||[]).filter(c=>c.number?.trim());

    const payload={
      ...form,
      phone:contacts[0]?.number || "",
      contacts,
      lat:form.lat===""?null:Number(form.lat),
      lng:form.lng===""?null:Number(form.lng)
    };

    if(editing==="new"){
      const {supabase}=await import("./lib/db");
      const {error}=await supabase.from("shops").insert({...payload,approved:true});
      if(error)throw error;
    }else{
      await updateShop(editing,payload);
    }

    setEditing(null);
    setNotice(tx.saved);
    await load();

  }catch(e){
    setError(e.message||tx.loginError);
  }finally{
    setBusy(false);
  }
}
 async function togglePublish(shop){
 const action=shop.approved?"unpublish":"publish";
 const message=shop.approved
  ? (ar?"هل تريد إلغاء نشر هذا المحل؟":"Do you want to unpublish this business?")
  : (ar?"هل تريد نشر هذا المحل؟":"Do you want to publish this business?");

 if(!window.confirm(message))return;

 setBusy(true);
 setError("");
 try{
  await updateShop(shop.id,{approved:!shop.approved});
  setNotice(shop.approved?tx.unpublish:tx.approve);
  await load();
 }catch(e){
  setError(e.message);
 }finally{
  setBusy(false);
 }
} 
 async function remove(id){if(!window.confirm(tx.confirm))return;setBusy(true);try{await deleteShop(id);setNotice(tx.deleted);await load();}catch(e){setError(e.message);}finally{setBusy(false);}}
const visible=useMemo(()=>shops.filter(s=>
  (filter==="all"||(filter==="pending"?!s.approved:s.approved)) &&
  [
    s.name,
    s.address,
    s.phone,
    ...(s.contacts||[]).map(c=>c.number)
  ].join(" ").toLowerCase().includes(query.toLowerCase())
),[shops,filter,query]);
 if(!session)return <div className="admin-page" dir={dir}><div className="admin-login"><div className="admin-logo"><ShieldCheck size={27}/></div><div className="admin-topline"><span>{tx.security}</span><button onClick={()=>setLang(ar?"en":"ar")}>{ar?"English":"العربية"}</button></div><h1>{tx.title}</h1><p>{tx.sub}</p><form onSubmit={login}><label>{tx.email}<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username"/></label><label>{tx.password}<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/></label><button className="admin-primary" disabled={busy}>{busy?"...":tx.login}</button></form>{error&&<div className="admin-alert">{error}</div>}<a className="admin-back" href="/"> <ArrowLeft size={16}/>{ar?"العودة إلى الموقع":"Back to website"}</a></div></div>;
 return <div className="admin-page" dir={dir}><header className="admin-header"><div><span className="admin-logo small"><ShieldCheck/></span><div><h1>{tx.title}</h1><p>{tx.sub}</p></div></div><div className="admin-head-actions"><button onClick={()=>setLang(ar?"en":"ar")}>{ar?"English":"العربية"}</button><button onClick={load}><RefreshCw size={16}/>{tx.refresh}</button><button onClick={logout}><LogOut size={16}/>{tx.logout}</button></div></header><main className="admin-content"><div className="admin-welcome"><div><span>{tx.security}</span><h2>{tx.review}</h2></div><button className="admin-primary compact" onClick={()=>startEdit()}><Plus size={17}/>{tx.newShop}</button></div>
 <div className="admin-edit-form">
  <h3>{ar ? "استيراد المحلات من Excel" : "Import businesses from Excel"}</h3>

  <label>
    {ar ? "اختر ملف Excel" : "Choose Excel file"}
    <input
      type="file"
      accept=".xlsx,.xls"
      onChange={handleExcelFile}
      disabled={busy}
    />
  </label>

  {excelPreview.length > 0 && (
    <>
      <div className="admin-stats">
        <div>
          <b>{excelPreview.filter(s => s.valid).length}</b>
          <span>{ar ? "محلات جاهزة للاستيراد" : "Valid businesses"}</span>
        </div>
        <div>
          <b>{excelPreview.filter(s => !s.valid).length}</b>
          <span>{ar ? "صفوف ناقصة البيانات" : "Incomplete rows"}</span>
        </div>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>{ar ? "اسم المحل" : "Business"}</th>
              <th>{ar ? "التصنيف" : "Category"}</th>
              <th>{ar ? "العنوان" : "Address"}</th>
              <th>{ar ? "الحالة" : "Status"}</th>
            </tr>
          </thead>
          <tbody>
            {excelPreview.map((shop, index) => (
              <tr key={index}>
                <td>{shop.name}</td>
                <td>{shop.category || "—"}</td>
                <td>{shop.address || "—"}</td>
                <td>
                  {shop.valid
                    ? (ar ? "جاهز" : "Valid")
                    : (ar ? "بيانات ناقصة" : "Incomplete")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="admin-form-actions">
        <button
          type="button"
          className="admin-secondary"
          onClick={() => setExcelPreview([])}
          disabled={busy}
        >
          {ar ? "إلغاء المعاينة" : "Clear preview"}
        </button>

        <button
          type="button"
          className="admin-primary"
          onClick={importExcelShops}
          disabled={busy || !excelPreview.some(s => s.valid)}
        >
          {busy
            ? "..."
            : (ar ? "استيراد المحلات" : "Import businesses")}
        </button>
      </div>
    </>
  )}
</div>
 <div className="admin-stats"><button className={filter==="pending"?"selected":""} onClick={()=>setFilter("pending")}><Clock/><b>{shops.filter(s=>!s.approved).length}</b><span>{tx.pending}</span></button><button className={filter==="approved"?"selected":""} onClick={()=>setFilter("approved")}><Check/><b>{shops.filter(s=>s.approved).length}</b><span>{tx.approved}</span></button><button className={filter==="all"?"selected":""} onClick={()=>setFilter("all")}><Store/><b>{shops.length}</b><span>{tx.all}</span></button></div><div className="admin-toolbar"><div className="admin-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={tx.search}/></div><span>{visible.length} {ar?"نتيجة":"results"}</span></div>{error&&<div className="admin-alert">{error}</div>}{notice&&<div className="admin-success">{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}{editing&&<form className="admin-edit-form" onSubmit={save}><div className="admin-form-head"><h3>{editing==="new"?tx.newShop:tx.edit}</h3><button type="button" onClick={()=>setEditing(null)}><X/></button></div><div className="admin-fields">
  {[["name",tx.name],["category",tx.category],["address",tx.address],["hours",tx.hours],["description",tx.description],["lat",tx.lat],["lng",tx.lng]].map(([key,label])=>
    <label key={key}>
      {label}
      {key==="category" ? (
        <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} required>
          <option value="">—</option>
          {categories.map(c=><option key={c.id} value={c.id}>{ar?c.name:c.en}</option>)}
        </select>
      ) : (
        <input value={form[key]??""} onChange={e=>setForm({...form,[key]:e.target.value})} required={["name","address"].includes(key)} type={["lat","lng"].includes(key)?"number":"text"} step="any"/>
      )}
    </label>
  )}
</div>

<div className="admin-contact-fields">
  <h3>{ar ? "أرقام التواصل" : "Contact Numbers"}</h3>

  {(form.contacts||[]).map((contact,index)=>(
    <div className="admin-contact-row" key={index}>
      <input
        type="tel"
        value={contact.number||""}
        placeholder="+963..."
        onChange={e=>{
          const contacts=[...(form.contacts||[])];
          contacts[index]={...contact,number:e.target.value};
          setForm({...form,contacts,phone:contacts[0]?.number||""});
        }}
      />

      <select
        value={contact.type||"mobile"}
        onChange={e=>{
          const contacts=[...(form.contacts||[])];
          contacts[index]={...contact,type:e.target.value};
          setForm({...form,contacts});
        }}
      >
        <option value="mobile">{ar?"موبايل":"Mobile"}</option>
        <option value="phone">{ar?"أرضي":"Landline"}</option>
        <option value="whatsapp">{ar?"واتساب":"WhatsApp"}</option>
      </select>

      <button type="button" onClick={()=>{
        const contacts=(form.contacts||[]).filter((_,i)=>i!==index);
        setForm({...form,contacts,phone:contacts[0]?.number||""});
      }}>
        {ar?"حذف":"Remove"}
      </button>
    </div>
  ))}

  <button type="button" onClick={()=>{
    setForm({...form,contacts:[...(form.contacts||[]),{number:"",type:"mobile"}]});
  }}>
    {ar?"+ إضافة رقم":"+ Add number"}
  </button>
</div>
 <div style={{marginTop: "20px"}}>
  <h3>{ar ? "حدد موقع المحل على الخريطة" : "Select business location"}</h3>

  <LocationPicker
    lat={form.lat}
    lng={form.lng}
    onChange={({lat, lng}) =>
      setForm(prev => ({
        ...prev,
        lat: String(lat),
        lng: String(lng)
      }))
    }
  />

  <p>
    {ar
      ? "خط العرض: " + (form.lat || "غير محدد")
      : "Latitude: " + (form.lat || "Not selected")}
  </p>

  <p>
    {ar
      ? "خط الطول: " + (form.lng || "غير محدد")
      : "Longitude: " + (form.lng || "Not selected")}
  </p>
</div>
 <div className="admin-form-actions"><button type="button" className="admin-secondary" onClick={()=>setEditing(null)}>{tx.cancel}</button><button className="admin-primary" disabled={busy}>{tx.save}</button></div></form>}
 <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{tx.name}</th><th>{tx.category}</th><th>{tx.address}</th><th>{tx.date}</th><th>{ar?"الحالة":"Status"}</th><th>{ar?"الإجراءات":"Actions"}</th></tr></thead><tbody>{visible.map(s=><tr key={s.id}><td>
  <b>{s.name}</b>
  <small>
    {s.contacts?.length
      ? s.contacts.map(c=>c.number).filter(Boolean).join(" • ")
      : (s.phone||"—")}
  </small>
</td><td>{categories.find(c=>c.id===s.category)?.[ar?"name":"en"]||s.category}</td><td>{s.address}</td><td>{s.created_at?new Date(s.created_at).toLocaleDateString(ar?"ar-SY":"en-US"):"—"}</td><td><span className={s.approved?"status-approved":"status-pending"}>{s.approved?tx.approved:tx.pending}</span></td><td><div className="admin-row-actions"><button
 title={s.approved?tx.unpublish:tx.approve}
 onClick={()=>togglePublish(s)}
>
 {s.approved?<X size={16}/>:<Check size={16}/>}
</button><button title={tx.edit} onClick={()=>startEdit(s)}><Edit3 size={16}/></button><button className="danger" title={tx.remove} onClick={()=>remove(s.id)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table>{!visible.length&&<div className="admin-empty">{busy?"...":tx.empty}</div>}</div><a className="admin-back bottom" href="/"><ArrowLeft size={16}/>{ar?"العودة إلى الموقع":"Back to website"}</a></main></div>;
}