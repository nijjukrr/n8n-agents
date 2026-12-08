const cheerio = require('cheerio');
const GH='nijjukrr', LC='nijjju';
const DAY=86400000;
const iso=t=>new Date(t).toISOString().slice(0,10);
async function request(url,options={}) {
  const r=await fetch(url,{...options,signal:AbortSignal.timeout(10000)});
  if(!r.ok) throw Error('Upstream returned HTTP '+r.status);
  return r;
}
function parseGitHub(html) {
  const $=cheerio.load(html), map={};
  const tips=new Map();
  $('tool-tip[for]').each((_,el)=>tips.set($(el).attr('for'),$(el).text().trim()));
  $('[data-date][data-level]').each((_,el)=>{
    const cell=$(el),date=cell.attr('data-date');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;
    const raw=cell.attr('data-count'), tip=tips.get(cell.attr('id'))||cell.attr('aria-label')||'';
    const m=tip.match(/([\d,]+)\s+contributions?/i);
    const count=raw!=null&&/^\d+$/.test(raw)?Number(raw):m?Number(m[1].replace(/,/g,'')):/no contributions/i.test(tip)||cell.attr('data-level')==='0'?0:null;
    if(Number.isInteger(count)&&count>=0)map[date]=count;
  });
  if(Object.keys(map).length<300)throw Error('GitHub calendar incomplete');
  return map;
}
async function github() {
  const r=await request('https://github.com/users/'+GH+'/contributions',{headers:{Accept:'text/html','User-Agent':'TRY-HARD-Heatmap/1.0'}});
  return parseGitHub(await r.text());
}
function parseLeetCodeCalendar(json) {
  const field=json?.data?.matchedUser?.userCalendar?.submissionCalendar;
  if(typeof field!=='string'||json.errors?.length)throw Error('LeetCode calendar unavailable');
  const raw=JSON.parse(field);
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid calendar');
  const map={};
  for(const [ts,n] of Object.entries(raw)){
    if(!/^\d{10}$/.test(ts)||!Number.isInteger(n)||n<0)throw Error('Invalid calendar entry');
    map[iso(Number(ts)*1000)]=n;
  }
  return map;
}
async function leetcode(start,end){
  const years=[...new Set([Number(start.slice(0,4)),Number(end.slice(0,4))])];
  const results=await Promise.all(years.map(async year=>{
    const r=await request('https://leetcode.com/graphql/',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json',Referer:'https://leetcode.com/u/'+LC+'/'},body:JSON.stringify({query:'query Calendar($username:String!,$year:Int){matchedUser(username:$username){userCalendar(year:$year){submissionCalendar}}}',variables:{username:LC,year}})});
    return parseLeetCodeCalendar(await r.json());
  }));
  return Object.assign({},...results);
}
function days(map,start,end,missingIsZero){
  const out=[];
  for(let t=Date.parse(start);t<=Date.parse(end);t+=DAY){const date=iso(t);out.push({date,count:Object.hasOwn(map,date)?map[date]:missingIsZero?0:null});}
  return out;
}
async function handler(req,res){
  if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
  const end=iso(Date.now()),start=iso(Date.parse(end)-364*DAY);
  const settled=await Promise.allSettled([github(),leetcode(start,end)]);
  const payload={start,end,updatedAt:new Date().toISOString()};
  for(const [i,key] of ['github','leetcode'].entries()){
    const v=settled[i];
    payload[key]=v.status==='fulfilled'?{days:days(v.value,start,end,i===1)}:{error:'Public calendar currently unavailable; no activity inferred.'};
  }
  const both=settled.every(x=>x.status==='fulfilled');
  res.setHeader('Cache-Control',both?'public, s-maxage=900, stale-while-revalidate=3600':'public, s-maxage=60');
  return res.status(200).json(payload);
}
module.exports=handler;
module.exports.parseGitHub=parseGitHub;
module.exports.parseLeetCodeCalendar=parseLeetCodeCalendar;
module.exports.days=days;
