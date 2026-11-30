import { getFoods } from '@/lib/db';
export async function GET(request){
 const p=new URL(request.url).searchParams;const budget=Number(p.get('budget')||Infinity);const category=p.get('category');const meal=p.get('meal');const spice=p.get('spice');const surprise=p.get('surprise')==='true';const all=(await getFoods()).filter(f=>f.price<=budget);if(!all.length)return Response.json({foods:[],message:'Nothing is under that budget yet. Try increasing it a little.'});
 let list=all.filter(f=>(!category||f.category===category)&&(!meal||f.mealType.toLowerCase()===meal.toLowerCase())&&(!spice||spice==='Any'||f.spicyLevel.toLowerCase()===spice.toLowerCase()));let message='';
 if(!list.length){list=all.filter(f=>(!category||f.category===category)&&(!meal||f.mealType.toLowerCase()===meal.toLowerCase()));if(list.length)message='No exact spice match, so we relaxed spice level.';}
 if(!list.length){list=all.filter(f=>(!category||f.category===category));if(list.length)message='No exact meal match, so we relaxed spice level and meal time.';}
 if(!list.length&&category){return Response.json({foods:[],message:`No ${category} dishes fit this budget, even after relaxing spice and meal time. Try increasing your budget or choosing another food type.`});}
 if(!list.length){list=all;message='Showing closest matches after relaxing spice level and meal time.';}
 if(surprise){const item=list[Math.floor(Math.random()*list.length)];return Response.json({foods:[item],message:'A little surprise, picked just for you.'});}
 return Response.json({foods:list,message});
}
