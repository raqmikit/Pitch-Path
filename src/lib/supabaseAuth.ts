import { createClient } from '@supabase/supabase-js';
export const supabase = createClient('https://xlgabtotcflyslhxzlkn.supabase.co', 'sb_publishable_1ar93nrgqFZ8nTvtvP7IoA_4-5fWfcn');
export type User = {uid:string; email:string|null; displayName:string|null};
export const auth: {currentUser: User|null} = {currentUser:null};
export function onAuthStateChanged(_auth: typeof auth, callback:(user:User|null)=>void) {
  let previous: string|null|undefined;
  const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session)=>{
    const u=session?.user;
    auth.currentUser=u?{uid:u.id,email:u.email??null,displayName:u.user_metadata?.full_name??null}:null;
    const id=auth.currentUser?.uid??null;
    if(previous!==id){previous=id; const current=auth.currentUser; setTimeout(()=>{if(auth.currentUser?.uid===current?.uid) callback(current);},0);}
  });
  return ()=>subscription.unsubscribe();
}
export async function signOut(_auth:typeof auth){const {error}=await supabase.auth.signOut();if(error)throw error;}
