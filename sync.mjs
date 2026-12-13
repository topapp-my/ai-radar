function normalize(i,data){
let out=[],aliases={'x-ai':'xai',alibaba:'qwen',moonshotai:'moonshotai',zhipuai:'zai','z-ai':'zai'}
function add(id,p,name,date,types,context,url,info){
if(!id||!name||!Number.isFinite(date)||date<=0||date>Date.now()+60000)return
let brand=aliases[p]||p,key=brand+'/'+id.split('/').pop().split(':')[0].toLowerCase().replace(/[-_. ]/g,'')
let tags=(types||[]).map(t=>({text:'文字',image:'图片',video:'视频',audio:'音频'}[t])).filter(Boolean)
if(/cod(e|ing)|devstral|starcoder/i.test(name))tags.push('编程')
out.push({key,p:brand,name,date,tags,context,url,info:(info||'').slice(0,280),i,id})
}
if(!i){for(let x of data.data){if(x.id.includes(':')||/router|^auto$/.test(x.id.split('/')[1])&&x.id.startsWith('openrouter/'))continue
add(x.id,x.id.split('/')[0],x.name.replace(/^[^:]+: /,''),x.created*1000,x.architecture?.output_modalities,x.context_length,'https://openrouter.ai/'+x.id,x.description)}}
else for(let p of 'openai anthropic google xai deepseek moonshotai alibaba mistral cohere zhipuai perplexity minimax'.split(' ')){
for(let x of Object.values(data[p]?.models||{})){if(x.status==='deprecated'||!/^\d{4}-\d\d-\d\d$/.test(x.release_date))continue
add(x.id,p,x.name,Date.parse(x.release_date),x.modalities?.output,x.limit?.context,'https://models.dev/#'+p+'/'+x.id,x.description)}}
if(out.length<10)throw Error('Incomplete catalog')
return out.sort((a,b)=>b.date-a.date)
}

import fs from 'node:fs'
const file='updates.json'
const data=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)): {feeds:{},news:[]}
const urls=['https://openai.com/news/rss.xml','https://blog.google/technology/ai/rss/','https://openrouter.ai/api/v1/models','https://models.dev/api.json']
const clean=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replaceAll('&lt;','<').replaceAll('&gt;','>').replace(/<[^>]*>/g,' ').replaceAll('&amp;','&').replaceAll('&quot;','"').replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(+n)).replace(/\s+/g,' ').trim()
await Promise.all(urls.map(async(url,i)=>{
 try{
 const r=await fetch(url,{signal:AbortSignal.timeout(30000)})
 if(!r.ok)throw Error(r.status)
 const time=Date.now()
 if(i<2){
 const rows=[]
 for(const item of (await r.text()).split(/<item\b[^>]*>/).slice(1)){
 const tag=k=>clean(item.split('<'+k+'>')[1]?.split('</'+k+'>')[0]||'')
 const link=tag('link'),date=Date.parse(tag('pubDate')),title=tag('title'),body=tag('description').slice(0,320)
 if(!link.startsWith(new URL(url).origin+'/')||!title||!(date<=time&&date>time-90*86400000))continue
 rows.push({i,date,title,body,link,soon:/\b(coming soon|will be available|will launch|launching next|will roll out)\b/i.test(title+' '+body)&&date>time-14*86400000})
 }
 if(!rows.length)throw Error('Empty RSS')
 data.news=data.news.filter(x=>x.i!==i).concat(rows.slice(0,30))
 data.feeds[i]={time}
 console.log(i,rows.length)
 }else{
 const json=await r.json()
 const models=normalize(i-2,json)
 if(models.length<40)throw Error('Incomplete catalog')
 data.feeds[i]={time,models}
 console.log(i,models.length)
 }
 }catch(e){console.error(i,e.message);process.exitCode=1}
}))
data.news.sort((a,b)=>b.date-a.date||a.link.localeCompare(b.link))
fs.writeFileSync(file,JSON.stringify(data))
