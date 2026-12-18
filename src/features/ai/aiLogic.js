// Pure helpers for the v3 AI chat API.
export const smart = (day, kind='general', majority=false) => ({day,kind,majority,after_hour:0,duration_hours:2,location:''});
export const prompts = [
 ['Plan together','Find the best time to meet all my friends next week','Compare dates automatically','plan_smart',smart('next_week')],
 ['Plan together','Plan dinner when most friends are available','Find the best attendance','plan_smart',smart('next_week','dinner',true)],
 ['Plan together','Plan a get-together this month','Compare dates automatically','plan_smart',smart('this_month')],
 ['Plan together','Plan dinner with friends','Choose friends and preferences',null],
 ['Plan together','Reconnect with friends','Based on past shared events','reconnect'],
 ['Manage my time','Find a relaxing weekend for me','Find personal free time','plan_smart',smart('weekend','relax')],
 ['Manage my time','Suggest some Me Time this week','Find a free two-hour break','plan_smart',smart('this_week','me_time')],
 ['Manage my time','Find my least busy day next week','Compare free windows across days','plan_smart',smart('next_week','me_time')],
 ['Special occasions','Find the best date for a birthday party next month','Compare common availability','plan_smart',smart('next_month','birthday')],
 ['My schedule','Events this week','See your schedule','this_week'],
 ['My schedule','Events next week','Plan ahead','next_week'],
 ['Find events','Find parties and celebrations','Birthdays, weddings and more','celebrations'],
];
export const groups = [...new Set(prompts.map(p=>p[0]))];
export const categories=['All','Birthday','Wedding','Baby shower','Anniversary','Party'];
export const periods=['All dates','Upcoming','This week','Next week','This month','Custom'];
const code=s=>s.toLowerCase().replaceAll(' ','_');
export function validDate(v){return /^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;}
export function eventFilter(category,period,from,to){
 if(period==='Custom'&&(!validDate(from)||!validDate(to)||from>to||Date.parse(to)-Date.parse(from)>366*86400000||to.startsWith('9999')))throw Error('Enter a valid date range of up to 367 days.');
 return {category:code(category),period:period==='All dates'?'all':code(period),...(period==='Custom'?{start_date:from,end_date:to}:{})};
}
export function dinnerPlan(day,time,duration,location,guestIds){return {day:day==='This weekend'?'weekend':code(day),after_hour:time==='Any time'?0:parseInt(time.split(' ')[1],10)+12,duration_hours:parseInt(duration,10),location:location.trim().slice(0,500),guest_ids:guestIds};}
export function chatPayload(message,turns,conversationId,context,options={},timezone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'){
 return {message:message.trim().slice(0,2000),history:turns.filter(t=>t.content?.trim()).slice(-12).map(t=>({role:t.role,content:t.content.slice(0,4000)})),timezone,conversation_id:conversationId,planning_context:context||undefined,...options};
}
export function restoredTurns(turns){return (turns||[]).map(t=>({...t,...t.result,content:t.result?.answer||t.content}));}
export function dateParts(value,zone){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(value)).map(x=>[x.type,x.value]));return {date:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute};}
export function draftForm(d,owner,now=Date.now()){
 const a=Date.parse(d.startTime),b=Date.parse(d.endTime);
 if(!Number.isFinite(a)||!Number.isFinite(b)||a<=now||b<=a)throw Error('Invalid or past event time. Please create the event manually.');
 const zone=d.timezone||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
 const first=dateParts(a,zone),last=dateParts(b,zone),personal=d.eventType==='ME_TIME';
 // Never infer IDs from names. Only use IDs provided by the authenticated AI service.
 const guests=personal?[]:(d.guests||[]).filter(g=>typeof g.userId==='string'&&g.userId!==owner);
 const ids=personal?[]:[...new Set([...guests.map(g=>g.userId),...(d.guest_ids||[]).filter(x=>typeof x==='string'&&x!==owner)])];
 return {zone,guests,form:{title:d.title||'',description:d.description||'',location:personal?'':d.location||'',locationType:!personal&&d.location?'CUSTOM':null,googlePlaceId:null,date:first.date,endDate:last.date,start:first.time,end:last.time,type:personal?'ME_TIME':'EVENT',visibility:personal?'PRIVATE':'SHARED_WITH_MEMBERS',repeat:'Never',members:[owner,...ids],image:''}};
}
export function groupEvents(events,now=Date.now()){return [ ['Upcoming events',events.filter(e=>Date.parse(e.endTime||e.startTime)>=now).sort((a,b)=>Date.parse(a.startTime)-Date.parse(b.startTime))],['Past events',events.filter(e=>Date.parse(e.endTime||e.startTime)<now).sort((a,b)=>Date.parse(b.startTime)-Date.parse(a.startTime))] ];}
