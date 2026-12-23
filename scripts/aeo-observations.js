// Runs only in the downloaded dashboard. No network calls.
const observationFile=document.getElementById('observation-file');
const status=document.getElementById('observation-status');
observationFile.addEventListener('change',async()=>{
 if(!observationFile.files.length)return;
 try{
  const data=JSON.parse(await observationFile.files[0].text());
  if(!data||typeof data!=='object'||!Array.isArray(data.observations)||typeof data.assistantSessions!=='object'||data.assistantSessions===null)throw Error('Invalid observation file');
  const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v));
  const range=data.range, hasRange=range&&validDate(range.start)&&validDate(range.end)&&range.start<=range.end;
  for(const slot of document.querySelectorAll('[data-assistant]')){
   const n=data.assistantSessions[slot.dataset.assistant];
   const measured=hasRange&&Number.isSafeInteger(n)&&n>=0;
   slot.querySelector('strong').textContent=measured?String(n):'—';
   slot.querySelector('span').textContent=measured?range.start+' to '+range.end:'Not measured';
  }
  for(const cell of document.querySelectorAll('[data-observation]')){
   cell.textContent='Not measured';
   const found=data.observations.filter(o=>o&&o.prompt===cell.dataset.prompt&&o.platform===cell.dataset.observation&&validDate(o.date)&&typeof o.mentioned==='boolean').sort((a,b)=>b.date.localeCompare(a.date))[0];
   if(!found)continue;
   cell.textContent=(found.mentioned?'Mentioned':'Not mentioned')+' · '+found.date;
   if(typeof found.citedUrl==='string'){try{
    const url=new URL(found.citedUrl);
    if(url.protocol==='https:'&&!url.username&&!url.password){
     const link=document.createElement('a');link.href=url.href;link.textContent=' View citation';link.target='_blank';link.rel='noopener noreferrer';cell.appendChild(link);
    }
   }catch{}}
  }
  status.textContent='Imported local observations. No data was transmitted. Confirm the accuracy of your source records.';
 }catch{status.textContent='Could not load the observation JSON. Use the supplied template.';}
});
