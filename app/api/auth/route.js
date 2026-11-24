import { cookies } from 'next/headers';
import { createUser, loginUser, logoutToken, userForToken } from '@/lib/db';
const COOKIE='foodies_session';
export async function GET(){const store=await cookies();return Response.json({user:await userForToken(store.get(COOKIE)?.value)});}
export async function POST(request){try{const {action,...payload}=await request.json();const store=await cookies();if(action==='logout'){await logoutToken(store.get(COOKIE)?.value);store.delete(COOKIE);return Response.json({user:null});}if(action==='register')await createUser(payload);if(action!=='register'&&action!=='login')return Response.json({error:'Choose login or register.'},{status:400});const {user,token}=await loginUser(payload);store.set(COOKIE,token,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:30*86400});return Response.json({user});}catch(e){return Response.json({error:e.message},{status:400});}}
