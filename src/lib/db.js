import { createClient } from "@supabase/supabase-js";
const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase=url&&key?createClient(url,key):null;
console.log("Supabase connected:", !!supabase);
console.log("Supabase URL exists:", !!url);
console.log("Supabase key exists:", !!key);
const STORAGE_KEY="qudsaya-guide-shops-v1";
export async function getShops(){
 if(supabase){const {data,error}=await supabase.from("shops").select("*").eq("approved",true).order("created_at",{ascending:false});if(error)throw error;return data||[];}
 try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]").filter(x=>x.approved);}catch{return [];}
}
export async function getAllShops(){
 if(supabase){const {data,error}=await supabase.from("shops").select("*").order("created_at",{ascending:false});if(error)throw error;return data||[];}
 try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");}catch{return [];}
}
export async function saveShop(shop) {
  if (supabase) {
    const { error } = await supabase
      .from("shops")
      .insert({
        ...shop,
        approved: false
      });

    if (error) {
      console.error("Save shop error:", error);
      throw error;
    }

    return { ...shop, approved: false };
  }

  const all = await getAllShops();

  const saved = {
    ...shop,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    approved: false
  };

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([saved, ...all])
  );

  return saved;
}
export async function signInAdmin(email,password){
 if(!supabase)throw new Error("SUPABASE_NOT_CONFIGURED");
 const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;
 const {data:admin,error:adminError}=await supabase.from("admin_users").select("user_id").eq("user_id",data.user.id).maybeSingle();
 if(adminError||!admin){await supabase.auth.signOut();throw new Error("NOT_AN_ADMIN");}
 return data.user;
}
export async function getAdminSession(){if(!supabase)return null;const {data}=await supabase.auth.getSession();if(!data.session)return null;const {data:admin,error}=await supabase.from("admin_users").select("user_id").eq("user_id",data.session.user.id).maybeSingle();if(error||!admin){await supabase.auth.signOut();return null;}return data.session;}
export async function signOutAdmin(){if(supabase)await supabase.auth.signOut();}
export async function getAdminShops(){if(!supabase)throw new Error("SUPABASE_NOT_CONFIGURED");const {data,error}=await supabase.from("shops").select("*").order("created_at",{ascending:false});if(error)throw error;return data||[];}
export async function updateShop(id,changes){if(!supabase)throw new Error("SUPABASE_NOT_CONFIGURED");const {data,error}=await supabase.from("shops").update(changes).eq("id",id).select().single();if(error)throw error;return data;}
export async function deleteShop(id){if(!supabase)throw new Error("SUPABASE_NOT_CONFIGURED");const {error}=await supabase.from("shops").delete().eq("id",id);if(error)throw error;}
export async function registerVisit(){
  if(!supabase) return null;

  const {data,error}=await supabase.rpc("increment_site_visit");

  if(error) throw error;
  return data;
}

export async function getPublicStats(){
  if(!supabase) return null;

  const {data,error}=await supabase.rpc("get_public_stats");

  if(error) throw error;
  return Array.isArray(data)?data[0]:data;
}