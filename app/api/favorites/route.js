import { getFavorites, saveFavorite, removeFavorite, userForToken } from '@/lib/db';
import { cookies } from 'next/headers';
async function currentUser(){const c=await cookies();return userForToken(c.get('foodies_session')?.value);}
export async function GET(){const u=await currentUser();return Response.json({favorites:await getFavorites(u?.id)});}
export async function POST(request){const u=await currentUser();if(!u)return Response.json({error:'Please log in to save favorites.'},{status:401});const {foodId}=await request.json();return Response.json({favorites:await saveFavorite(foodId,u.id)});}
export async function DELETE(request){const u=await currentUser();if(!u)return Response.json({error:'Please log in to manage favorites.'},{status:401});const {foodId}=await request.json();return Response.json({favorites:await removeFavorite(foodId,u.id)});}
