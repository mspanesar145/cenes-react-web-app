export type Person={userId:string;displayName:string;profileImageUrl?:string};
export type Profile=Person & {profileCompleted:boolean;phoneNumber:string;email?:string};
export type Availability={availabilityPercentage:number;actualAvailabilityPercentage:number;colorCode:string;members:{userId:string;status:string}[]};
export type EventItem={id:string;updatedAt?:string;imageUrl?:string;ownerId?:string;title:string;description?:string;startTime:string;endTime:string;location?:string;timezone?:string;eventType?:string;visibility?:string;recurrenceRule?:string|null};
const base=(import.meta.env.VITE_API_BASE_URL||'').replace(/\/$/,'');
type Tokens={accessToken:string;refreshToken?:string};
const sessionKey='cenes-auth-session-v1';
let tokens:Tokens|null=null;
try{const saved=JSON.parse(sessionStorage.getItem(sessionKey)||'null');if(typeof saved?.accessToken==='string'&&saved.accessToken)tokens=saved}catch{}
export const hasSession=()=>!!tokens;
function saveTokens(value:Tokens|null){tokens=value;try{if(value)sessionStorage.setItem(sessionKey,JSON.stringify(value));else sessionStorage.removeItem(sessionKey)}catch{}}
let refresh:Promise<void>|null=null;
export const logout=()=>{saveTokens(null)};
async function request<T>(path:string,method='GET',body?:unknown,auth=true,retry=true):Promise<T>{
 const headers:Record<string,string>={}; if(body!==undefined&&!(body instanceof FormData))headers['Content-Type']='application/json'; if(auth&&tokens)headers.Authorization=`Bearer ${tokens.accessToken}`;
 const r=await fetch(base+path,{method,headers,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)});
 if(r.status===401&&auth&&retry&&tokens?.refreshToken){if(!refresh){const old=tokens;refresh=request<typeof tokens>('/api/v1/auth/token/refresh','POST',{refreshToken:old.refreshToken},false,false).then(t=>{if(!t?.accessToken)throw Error('Invalid refresh response');if(tokens===old)saveTokens({...t,refreshToken:t.refreshToken||old.refreshToken})}).catch(e=>{if(tokens===old&&[400,401,403].includes((e as any)?.status))logout();throw e}).finally(()=>{refresh=null})}await refresh;return request<T>(path,method,body,auth,false)}
 const raw=await r.text();let data:any;try{data=raw?JSON.parse(raw):undefined}catch{data=raw}if(!r.ok){const e=new Error(data?.message||data?.detail||`Request failed (${r.status})`);Object.assign(e,{status:r.status});throw e}return data as T;
}
export const api={remove:(id:string)=>request(`/api/v1/events/${id}`,'DELETE'),otp:(phoneNumber:string)=>request('/api/v1/auth/otp/request','POST',{phoneNumber},false),verify:async(phoneNumber:string,otp:string)=>{const t=await request<{accessToken:string;refreshToken?:string}>(import.meta.env.VITE_OTP_VERIFY_PATH||'/api/v1/auth/otp/verify','POST',{phoneNumber,otp},false);if(!t?.accessToken)throw Error('OTP response does not contain accessToken; check Auth DTO');saveTokens(t)},profile:()=>request<Profile>('/api/v1/users/me'),update:(displayName:string)=>request<Profile>('/api/v1/users/me','PATCH',{displayName,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone}),email:(newEmail:string)=>request('/api/v1/users/me/email-change','POST',{newEmail}),picture:(file:File)=>{const f=new FormData();f.append('file',file);return request<Profile>('/api/v1/users/me/profile-picture','POST',f)},friends:async()=>{const all:Person[]=[];for(let page=0;;page++){const batch=await request<Person[]>(`/api/v1/users/friends?page=${page}&size=100`);all.push(...batch);if(batch.length<100) return all}},lookup:(phone:string)=>request<Person[]>('/api/v1/users/contacts/lookup','POST',{phoneNumbers:[phone]}),addFriend:(userId:string)=>request('/api/v1/users/friends','POST',{userId}),events:()=>request<{content:EventItem[]}>('/api/v1/events/me?page=0&size=100'),create:(body:unknown)=>request<EventItem>('/api/v1/events','POST',body),event:(id:string)=>request<EventItem>(`/api/v1/events/${id}`),members:(id:string)=>request<{userId:string;role:string;status:string}[]>(`/api/v1/events/${id}/members`),edit:(id:string,body:unknown)=>request<EventItem>(`/api/v1/events/${id}`,'PUT',body),monthly:(body:unknown)=>request<{days:{date:string;startTime:string;endTime:string;availability:Availability}[]}>('/api/v1/availability/monthly','POST',body),check:(startTime:string,endTime:string,memberIds:string[])=>request<Availability>('/api/v1/availability/check','POST',{startTime,endTime,memberIds})};

export async function eventImage(id:string):Promise<Blob>{
 const path=`/api/v1/events/${encodeURIComponent(id)}/image`;
 const fetchImage=()=>fetch(base+path,{headers:tokens?{Authorization:`Bearer ${tokens.accessToken}`}:{}});
 let r=await fetchImage();if(r.status===401&&tokens?.refreshToken){await api.profile();r=await fetchImage()}
 if(!r.ok)throw Error(`Image unavailable (${r.status})`);const blob=await r.blob();if(!blob.type.startsWith('image/'))throw Error('Invalid image response');return blob;
}
export function uploadEventImage(id:string,file:File){const f=new FormData();f.append('file',file);return request<EventItem>(`/api/v1/events/${encodeURIComponent(id)}/image`,'POST',f)}

export async function profileImage(id:string):Promise<Blob>{const path=`/api/v1/users/${encodeURIComponent(id)}/profile-picture`;const get=()=>fetch(base+path,{headers:tokens?{Authorization:`Bearer ${tokens.accessToken}`}:{}});let r=await get();if(r.status===401&&tokens?.refreshToken){await api.profile();r=await get()}if(!r.ok)throw Error("Profile image unavailable");return r.blob()}
