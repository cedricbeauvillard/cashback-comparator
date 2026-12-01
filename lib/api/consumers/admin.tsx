import {NextRouter} from 'next/router';
export const login=async(email:string,password:string,router:NextRouter)=>{
  const res=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
  if(!res.ok) throw new Error('Connexion refusée');
  await router.push('/admin/backoffice');
};
export const logout=async(router:NextRouter)=>{
  const res=await fetch('/api/admin/logout',{method:'POST'});
  if(!res.ok) throw new Error('Déconnexion impossible');
  await router.push('/admin/login');
};
