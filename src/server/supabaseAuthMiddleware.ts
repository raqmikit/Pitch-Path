import type { NextFunction, Request, Response } from 'express';
export interface AuthenticatedRequest extends Request { user?: {uid:string; email_verified:boolean}; }
export async function requireSupabaseAuth(req:AuthenticatedRequest,res:Response,next:NextFunction):Promise<void>{
 const token=req.headers.authorization?.match(/^Bearer ([^\s]+)$/)?.[1];
 if(!token||token.length>8192){res.status(401).json({error:'Authentication required'});return;}
 try {
 const url=process.env.SUPABASE_URL || 'https://xlgabtotcflyslhxzlkn.supabase.co';
 const key=process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_1ar93nrgqFZ8nTvtvP7IoA_4-5fWfcn';
 const r=await fetch(new URL('/auth/v1/user',url),{headers:{apikey:key,Authorization:`Bearer ${token}`},signal:AbortSignal.timeout(10000)});
 if(!r.ok){res.status(r.status>=500?503:401).json({error:'Authentication verification failed'});return;}
 const u=await r.json();
 if(typeof u.id!=='string'||! /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(u.id)){res.status(401).json({error:'Invalid user'});return;}
 req.user={uid:u.id,email_verified:typeof u.email_confirmed_at==='string'&&!!u.email_confirmed_at};next();
 }catch{res.status(503).json({error:'Authentication service unavailable'});}
}
export function requireVerifiedEmail(req:AuthenticatedRequest,res:Response,next:NextFunction):void{if(!req.user?.email_verified){res.status(403).json({error:'Verified email required'});return;}next();}
