import { getFoods, saveFood, deleteFood, userForToken } from '@/lib/db';
import { cookies } from 'next/headers';
async function isAdmin(){const c=await cookies();return (await userForToken(c.get('foodies_session')?.value))?.role==='ADMIN';}
export async function GET(){return Response.json({foods:await getFoods()});}
export async function POST(request){if(!await isAdmin())return Response.json({error:'Administrator login required.'},{status:403});try{return Response.json({food:await saveFood(await request.json())},{status:201});}catch(e){return Response.json({error:e.message},{status:400});}}
export async function PUT(request){if(!await isAdmin())return Response.json({error:'Administrator login required.'},{status:403});try{return Response.json({food:await saveFood(await request.json())});}catch(e){return Response.json({error:e.message},{status:400});}}
export async function DELETE(request){if(!await isAdmin())return Response.json({error:'Administrator login required.'},{status:403});const {id}=await request.json();await deleteFood(id);return Response.json({ok:true});}
