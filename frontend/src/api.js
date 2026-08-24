const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
export async function api(path, options={}) {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE + path, {headers:{'Content-Type':'application/json', ...(token?{Authorization:`Bearer ${token}`}:{})}, ...options});
  const data = await res.json().catch(()=>({detail:'Unexpected server response'}));
  if(!res.ok) throw new Error(data.detail || 'Request failed');
  return data;
}
export const login=(body)=>api('/auth/login',{method:'POST',body:JSON.stringify(body)});
export const register=(body)=>api('/auth/register',{method:'POST',body:JSON.stringify(body)});
export const orders=(params='')=>api('/orders'+params);
export const quote=(body)=>api('/orders/quote',{method:'POST',body:JSON.stringify(body)});
export const createOrder=(body)=>api('/orders',{method:'POST',body:JSON.stringify(body)});
