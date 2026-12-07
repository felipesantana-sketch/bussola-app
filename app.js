(function(){
"use strict";
/* ---------- utilidades ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parse=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const mondayOf=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
function isoWeek(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y=t.getUTCFullYear();const w=Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7);return y+"-W"+pad(w)}
const monthKey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1);
const DOW=["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"];
const DOWL=["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"];
const MES=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const MESL=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const fmtD=d=>d.getDate()+" "+MES[d.getMonth()];
const clone=o=>JSON.parse(JSON.stringify(o));
const COLORS=["marido","pai","empresario","diretor","leigo","homem","outro"];
const NOTION_ROLES=[["Leigo Católico","leigo"],["Marido","marido"],["Pai Afetivo","pai"],["Empresário","empresario"],["Diretor","diretor"],["Homem","homem"]];
const GENERIC_ROLES=["Profissional","Família","Saúde","Espiritual"];
function roleUsed(id){ return (S.plan.goals||[]).some(g=>g.roleId===id)||(S.plan.recorrentes||[]).some(r=>r.roleId===id)||(S.week?.metas||[]).some(m=>m.roleId===id)||(S.week?.tasks||[]).some(t=>t.roleId===id); }
const QL={1:"Urgente e importante",2:"Importante, não urgente",3:"Urgente, não importante",4:"Nem urgente nem importante"};
const TODAY=()=>ymd(new Date());
const APP_VER="v10";  // igual ao CACHE do sw.js, para dar para conferir qual versao esta aberta
const STANDALONE=!(window.claude&&window.claude.use);
const GCFG=()=>window.BUSSOLA_CONFIG||{};
const lsGet=k=>{try{return localStorage.getItem("bussola:"+k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem("bussola:"+k,v)}catch(e){}};
const lsDel=k=>{try{localStorage.removeItem("bussola:"+k)}catch(e){}};
const hash=s=>{let h=0;for(let i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))|0}return String(h)};
const safeSrc=s=>{s=String(s||"");return /^(sonhos\/[\w.-]+$|data:image\/(jpeg|png|webp|gif);base64,|\/_blob\/|https:\/\/)/.test(s)?s:"";};
const DEFAULT_SONHOS=[];  // vazio: as imagens sao adicionadas no proprio app (ficam so no aparelho)

const ICON={
 semana:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 metas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
 rotinas:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/></svg>',
 viagens:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 16l20-8-4 12-6-4-4 3v-5l10-6"/></svg>',
 assistente:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M12 13v5M9.5 15.5h5"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 ajustes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>'
};
const VIEWS=[["semana","Semana"],["metas","Metas"],["rotinas","Rotinas"],["viagens","Viagens"],["assistente","Assistente"]];

/* ---------- estado ---------- */
const S={
  plan:null, week:null, monday:mondayOf(new Date()), view:"semana",
  selDay:null, yearSel:new Date().getFullYear(), monthSel:monthKey(new Date()),
  db:null, uid:null, sample:null, downloads:null, local:false, assets:null, gevents:[], installEvt:null, boardCollapsed:false,
  ai:{status:"idle",result:null,err:"",applied:{}}
};
const EMPTY_PLAN=()=>({v:1,roles:[],goals:[],recorrentes:[],viagens:[],missao:""});
const EMPTY_WEEK=()=>({tasks:[],metas:[],gen:false,skipped:[],umaCoisa:"",revisao:""});

/* ---------- armazenamento ---------- */
let planUnsub=null, weekUnsub=null, loadTimer=null;
const queues={};
function setSave(t){ $("#savestate").textContent=t; }
function docRef(name){ return S.db.doc("data/users/"+S.uid+"/"+name); }
function persist(name,data){
  if(S.local){ try{ localStorage.setItem("bussola:"+name,JSON.stringify(data)); setSave(G.token?"Salvo. Sincronizando…":(STANDALONE?"Salvo neste aparelho":"Salvo neste navegador")); }catch(e){ setSave("Espaço do aparelho cheio. Remova imagens do quadro ou semanas antigas."); } markLocalChange(); return; }
  const q=queues[name]||(queues[name]={busy:false,next:null});
  q.next=clone(data);
  if(q.busy) return;
  const run=async()=>{
    q.busy=true;
    while(q.next){ const body=q.next; q.next=null; setSave("Salvando…");
      try{ await docRef(name).set(body); setSave("Tudo salvo"); }
      catch(e){
        if(e&&e.code==="unavailable"){ await new Promise(r=>setTimeout(r,600+Math.random()*600)); try{await docRef(name).set(body);setSave("Tudo salvo");}catch(e2){setSave("Não foi possível salvar. Verifique a conexão.");} }
        else if(e&&e.code==="quota_exceeded"){ setSave("Espaço cheio: apague semanas antigas."); }
        else setSave("Não foi possível salvar.");
      }
    }
    q.busy=false;
  };
  run();
}
const savePlan=()=>persist("plano",S.plan);
const weekName=()=>"sem-"+isoWeek(S.monday);
const saveWeek=()=>persist(weekName(),S.week);

function readLocal(name){ try{const v=localStorage.getItem("bussola:"+name);return v?JSON.parse(v):null}catch(e){return null} }

function subscribePlan(){
  if(S.local){ S.plan=readLocal("plano"); S.planLoaded=true; render(); return; }
  loadTimer=setTimeout(()=>setSave("Ainda conectando aos seus dados…"),10000);
  planUnsub=docRef("plano").onSnapshot(snap=>{
    if(!snap.metadata.fromCache){ clearTimeout(loadTimer); }
    S.plan=snap.exists?clone(snap.data()):null;
    if(snap.exists||!snap.metadata.fromCache) S.planLoaded=true;
    if(S.weekReady) ensureGenerated();
    if(!snap.metadata.hasPendingWrites) setSave("Tudo salvo");
    render();
  },e=>{ clearTimeout(loadTimer); setSave("Seus dados não estão disponíveis agora."); });
}
function subscribeWeek(){
  if(weekUnsub){ weekUnsub(); weekUnsub=null; }
  S.week=null; S.weekReady=false;
  const name=weekName();
  S.gevents=[];
  if(S.local){ S.week=readLocal(name)||EMPTY_WEEK(); S.weekReady=true; ensureGenerated(); render(); if(G.token) loadGoogleEvents().catch(()=>{}); return; }
  let first=true;
  weekUnsub=docRef(name).onSnapshot(snap=>{
    if(name!==weekName()) return;
    S.week=snap.exists?clone(snap.data()):EMPTY_WEEK();
    if(first && !snap.metadata.fromCache){ first=false; S.weekReady=true; ensureGenerated(); }
    render();
  },e=>{ S.week=EMPTY_WEEK(); render(); });
}

/* ---------- regras de domínio ---------- */
const role=id=>(S.plan?.roles||[]).find(r=>r.id===id);
const rc=id=>"var(--r-"+(role(id)?.color||"outro")+")";
const goal=id=>(S.plan?.goals||[]).find(g=>g.id===id);
const wmeta=id=>(S.week?.metas||[]).find(m=>m.id===id);
function tripOn(ds){ return (S.plan?.viagens||[]).find(v=>v.start<=ds && ds<=v.end); }
function weekDates(){ return [0,1,2,3,4,5,6].map(i=>addDays(S.monday,i)); }
/* Qual semana esta aberta, em relacao a semana de hoje: 0 = esta, 1 = a proxima. */
function weekOffsetOf(m){ return Math.round((mondayOf(m)-mondayOf(new Date()))/6048e5); }
function weekLabel(o){ return o===0?"Esta semana":o===1?"Próxima semana":o===-1?"Semana passada":o>0?("Daqui a "+o+" semanas"):("Há "+(-o)+" semanas"); }
async function readWeekData(name){
  if(S.local) return readLocal(name)||EMPTY_WEEK();
  try{ const snap=await docRef(name).get(); return snap.exists?clone(snap.data()):EMPTY_WEEK(); }catch(e){ return null; }
}
/* O que sai daqui ao mover a semana: as pedras grandes e as tarefas que o usuario
   criou. Ficam para tras as tarefas de rotina (a semana de destino gera as dela)
   e os compromissos vindos do Google, presos a data real do evento. */
function movableTasks(w){ return ((w&&w.tasks)||[]).filter(t=>!t.recId&&!t.gevId); }
async function moveWeekTo(off){
  if(!S.week) return;
  const srcName=weekName(), srcMonday=new Date(S.monday);
  const dstMonday=addDays(mondayOf(new Date()),7*off), dstName="sem-"+isoWeek(dstMonday);
  if(dstName===srcName) return;
  const shift=Math.round((dstMonday-srcMonday)/864e5);
  const src=clone(S.week), dst=await readWeekData(dstName);
  if(!dst){ toast("Não foi possível abrir a semana de destino."); return; }
  const move=movableTasks(src), keep=(src.tasks||[]).filter(t=>t.recId||t.gevId);
  dst.metas=(dst.metas||[]).concat(src.metas||[]);
  dst.tasks=(dst.tasks||[]).concat(move.map(t=>Object.assign(clone(t),{date:ymd(addDays(parse(t.date),shift))})));
  const vistos={}; dst.tasks.forEach(t=>{ if(!t.foco) return; if(vistos[t.date]) t.foco=false; else vistos[t.date]=true; });
  if(!dst.umaCoisa&&src.umaCoisa) dst.umaCoisa=src.umaCoisa;
  persist(dstName,dst);
  persist(srcName,Object.assign({},src,{metas:[],tasks:keep,umaCoisa:""}));
  S.monday=dstMonday; S.selDay=null; subscribeWeek(); render();
  toast(move.length+(move.length===1?" tarefa movida":" tarefas movidas")+((src.metas||[]).length?" e "+(src.metas||[]).length+" pedra(s) grande(s)":""));
}
function openMoveWeek(){
  const curOff=weekOffsetOf(S.monday), move=movableTasks(S.week), keep=((S.week&&S.week.tasks)||[]).length-move.length;
  const offs=[]; for(let o=-4;o<=8;o++) if(o!==curOff) offs.push(o);
  const dflt=offs.includes(curOff+1)?curOff+1:offs[0];
  openSheet('<h2>Mover esta semana</h2>'+
   '<p class="small muted" style="margin:0">Leva as pedras grandes e as tarefas que você criou para outra semana, mantendo o dia: segunda vira segunda, terça vira terça.</p>'+
   '<div class="field"><label for="mv-to">Mover para</label><select id="mv-to">'+
     offs.map(o=>{ const mo=addDays(mondayOf(new Date()),7*o); return '<option value="'+o+'"'+(o===dflt?" selected":"")+'>'+esc(weekLabel(o))+' · '+fmtD(mo)+' – '+fmtD(addDays(mo,6))+'</option>'; }).join("")+
   '</select></div>'+
   '<p class="small muted" style="margin:0">Vão '+move.length+(move.length===1?" tarefa":" tarefas")+' e '+((S.week.metas||[]).length)+' pedra(s) grande(s).'+
     (keep?' Ficam nesta semana '+keep+' tarefa(s) de rotina ou vindas do Google Agenda, que pertencem às datas delas.':"")+'</p>'+
   '<p class="small muted" id="mv-info" style="margin:0"></p>'+
   '<div class="actions"><span></span><div class="row"><button class="btn" type="button" id="mv-cancel">Cancelar</button><button class="btn primary" type="button" id="mv-go">Mover</button></div></div>',sh=>{
    const info=async()=>{ const o=+$("#mv-to").value; const mo=addDays(mondayOf(new Date()),7*o); const d=await readWeekData("sem-"+isoWeek(mo));
      const n=d?movableTasks(d).length+((d.metas||[]).length):0;
      $("#mv-info").textContent=n?("Atenção: a semana de destino já tem "+n+" item(ns). Nada é apagado lá; o que você mover entra junto."):""; };
    info(); $("#mv-to").addEventListener("change",info);
    $("#mv-cancel").onclick=closeSheet;
    $("#mv-go").onclick=()=>{ const o=+$("#mv-to").value; $("#mv-go").disabled=true; moveWeekTo(o).then(closeSheet).catch(()=>{ $("#mv-go").disabled=false; toast("Não foi possível mover."); }); };
  });
}
function gotoWeek(o){ S.monday=addDays(mondayOf(new Date()),7*o); S.selDay=null; subscribeWeek(); render(); }

function genFor(week){
  const plan=S.plan; if(!plan) return 0; let n=0;
  weekDates().forEach((d,i)=>{
    const ds=ymd(d), dow=i+1, trip=tripOn(ds);
    (plan.recorrentes||[]).forEach(r=>{
      if(!r.days.includes(dow)) return;
      if(week.tasks.some(t=>t.recId===r.id&&t.date===ds)) return;
      if((week.skipped||[]).includes(r.id+"|"+ds)) return;
      if(trip && r.travel==="pular") return;
      const adapt = trip && r.travel==="adaptar" && r.travelTitle;
      week.tasks.push({id:uid(),title:adapt?r.travelTitle:r.title,roleId:r.roleId||"",goalId:r.goalId||"",metaId:"",date:ds,time:adapt?(r.travelTime||r.time||""):(r.time||""),dur:adapt?(+r.travelDur||+r.dur||30):(+r.dur||30),q:+r.q||2,kind:"rotina",recId:r.id,done:false,subs:[],viagem:!!adapt,foco:false});
      n++;
    });
  });
  return n;
}
function ensureGenerated(){
  if(!S.plan||!S.week||S.week.gen) return;
  const today=TODAY();
  if(ymd(addDays(S.monday,6))<today && !S.week.tasks.length) return; // semanas passadas não geram sozinhas
  genFor(S.week); S.week.gen=true; saveWeek();
}

function chainFor(t){
  const parts=[]; let g=null;
  if(t.metaId){ const m=wmeta(t.metaId); if(m){ parts.push(m.title); g=goal(m.parentId); } }
  else if(t.goalId) g=goal(t.goalId);
  while(g){ parts.push(g.title); g=g.parentId?goal(g.parentId):null; }
  return parts;
}

/* ---------- links do Google Agenda ---------- */
const gstamp=d=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
function gcalTask(t){
  const p=new URLSearchParams({action:"TEMPLATE",text:t.title});
  const chain=chainFor(t); const det=[];
  if(role(t.roleId)) det.push("Papel: "+role(t.roleId).name);
  if(chain.length) det.push("Contribui para: "+chain.join(" → "));
  if(t.subs?.length) det.push("Subtarefas:\n"+t.subs.map(s=>"• "+s.t).join("\n"));
  det.push("Criado na Bússola");
  p.set("details",det.join("\n"));
  if(t.time){ const [h,m]=t.time.split(":").map(Number); const s=parse(t.date); s.setHours(h,m,0,0); const e=new Date(s.getTime()+(+t.dur||30)*60000); p.set("dates",gstamp(s)+"/"+gstamp(e)); }
  else { const s=parse(t.date); p.set("dates",ymd(s).replace(/-/g,"")+"/"+ymd(addDays(s,1)).replace(/-/g,"")); }
  return "https://calendar.google.com/calendar/render?"+p.toString();
}
const BYDAY=["MO","TU","WE","TH","FR","SA","SU"];
function gcalRec(r){
  const p=new URLSearchParams({action:"TEMPLATE",text:r.title});
  const today=new Date(); let first=null;
  for(let i=0;i<7;i++){ const d=addDays(today,i); if(r.days.includes(((d.getDay()+6)%7)+1)){ first=d; break; } }
  first=first||today;
  if(r.time){ const [h,m]=r.time.split(":").map(Number); first.setHours(h,m,0,0); const e=new Date(first.getTime()+(+r.dur||30)*60000); p.set("dates",gstamp(first)+"/"+gstamp(e)); }
  else { p.set("dates",ymd(first).replace(/-/g,"")+"/"+ymd(addDays(first,1)).replace(/-/g,"")); }
  p.set("recur","RRULE:FREQ=WEEKLY;BYDAY="+r.days.slice().sort().map(d=>BYDAY[d-1]).join(","));
  p.set("details",(role(r.roleId)?("Papel: "+role(r.roleId).name+"\n"):"")+"Rotina criada na Bússola");
  return "https://calendar.google.com/calendar/render?"+p.toString();
}
function icsWeek(){
  const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Bussola//PT-BR","CALSCALE:GREGORIAN"];
  const escI=s=>String(s).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\n/g,"\\n");
  const now=gstamp(new Date());
  S.week.tasks.filter(t=>!t.done).forEach(t=>{
    L.push("BEGIN:VEVENT","UID:"+t.id+"-"+t.date+"@bussola","DTSTAMP:"+now);
    if(t.time){ const [h,m]=t.time.split(":").map(Number); const s=parse(t.date); s.setHours(h,m,0,0); const e=new Date(s.getTime()+(+t.dur||30)*60000); L.push("DTSTART:"+gstamp(s),"DTEND:"+gstamp(e)); }
    else { L.push("DTSTART;VALUE=DATE:"+t.date.replace(/-/g,""),"DTEND;VALUE=DATE:"+ymd(addDays(parse(t.date),1)).replace(/-/g,"")); }
    const chain=chainFor(t);
    L.push("SUMMARY:"+escI(t.title),"DESCRIPTION:"+escI((role(t.roleId)?"Papel: "+role(t.roleId).name+"\n":"")+(chain.length?"Contribui para: "+chain.join(" → "):"")));
    L.push("BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+escI(t.title),"TRIGGER:-PT10M","END:VALARM","END:VEVENT");
  });
  L.push("END:VCALENDAR"); return L.join("\r\n");
}

/* ---------- modelo inicial a partir do Notion ---------- */
function notionTemplate(){
  const R=(name,color)=>({id:uid(),name,color});
  const roles={leigo:R("Leigo Católico","leigo"),marido:R("Marido","marido"),pai:R("Pai Afetivo","pai"),emp:R("Empresário","empresario"),dir:R("Diretor","diretor"),homem:R("Homem","homem")};
  const Y=String(new Date().getFullYear()), M=monthKey(new Date());
  const G=(roleKey,title,level,period,parent)=>({id:uid(),roleId:roles[roleKey].id,title,level,period,parentId:parent||"",done:false});
  const a={
    leigo:G("leigo","Praticar a fé católica","ano",Y),
    marido:G("marido","Ser o melhor marido para May","ano",Y),
    pai:G("pai","Criar uma relação de confiança com Josué","ano",Y),
    emp1:G("emp","Construir uma empresa lucrativa","ano",Y),
    emp2:G("emp","Alcançar pró-labore de 50k líquido/mês","ano",Y),
    dir:G("dir","Zerar prejuízo da Estilo e direcionar a empresa","ano",Y),
    homem:G("homem","Forte, saudável, inteligente e funcional","ano",Y)
  };
  const mProv=G("marido","Prover 22k","mes",M,a.marido.id);
  const plan={v:1,missao:"",roles:Object.values(roles),goals:[...Object.values(a),mProv],viagens:[],recorrentes:[]};
  const rec=(title,rk,gk,days,extra)=>Object.assign({id:uid(),title,roleId:roles[rk].id,goalId:a[gk].id,days,time:"",dur:30,q:2,travel:"manter",travelTitle:"",travelDur:""},extra||{});
  plan.recorrentes=[
    rec("Rezar o Terço | Exame de consciência | Leitura espiritual","leigo","leigo",[1,2,3,4,5,6,7],{dur:40}),
    rec("Treinar peito, bíceps, ombro e tríceps","homem","homem",[1],{dur:60,travel:"adaptar",travelTitle:"Treino no hotel (peso do corpo)",travelDur:30}),
    rec("Treinar costas","homem","homem",[2],{dur:60,travel:"adaptar",travelTitle:"Treino no hotel (peso do corpo)",travelDur:30}),
    rec("Brincar com Josué por 30 minutos","pai","pai",[1],{travel:"adaptar",travelTitle:"Videochamada com Josué",travelDur:15}),
    rec("Entregar DRE, DFC semanal e remuneração","emp","emp1",[1],{dur:90,q:1}),
    rec("Planejamento estratégico da Estilo e desdobramento","dir","dir",[1],{dur:90}),
    rec("Estilo","dir","dir",[2],{dur:120,travel:"pular"}),
    rec("Transforma Gestão","emp","emp1",[2],{dur:120}),
    rec("Planejamento da semana (revisar metas e agendar)","homem","homem",[7],{time:"19:00",dur:60})
  ];
  const wk=EMPTY_WEEK();
  const W=(rk,title,parent)=>({id:uid(),roleId:roles[rk].id,title,parentId:parent||"",done:false});
  wk.metas=[
    W("leigo","Terço, Lectio e leitura espiritual todos os dias",a.leigo.id),
    W("leigo","Me confessar",a.leigo.id),
    W("marido","Resolver cartório",a.marido.id),
    W("marido","Resolver igreja",a.marido.id),
    W("marido","Prover 2.275",mProv.id),
    W("emp","Redefinir ICP e produtos; refazer site, apresentação e funil",a.emp1.id),
    W("emp","Entregar CNN",a.emp1.id),
    W("emp","Entregar Pão Delícia",a.emp1.id),
    W("emp","Entregar Orçamento de Caixa FCC",a.emp1.id),
    W("emp","Zerar pendências FCC",a.emp1.id),
    W("emp","Zerar pendências Santa Clara",a.emp1.id),
    W("emp","Zerar pendências Pão Delícia",a.emp1.id)
  ];
  return {plan,wk};
}

/* ---------- UI genérica ---------- */
let toastT=null;
function toast(msg){ let el=$("#toast"); if(!el){ el=document.createElement("div"); el.id="toast"; el.className="toast"; document.body.appendChild(el);} el.textContent=msg; el.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>el.hidden=true,2400); }
function closeSheet(){ $("#layer").innerHTML=""; }
function openSheet(html,bind){
  $("#layer").innerHTML='<div class="scrim" id="scrim"><div class="sheet" role="dialog" aria-modal="true">'+html+'</div></div>';
  $("#scrim").addEventListener("click",e=>{ if(e.target.id==="scrim") closeSheet(); });
  bind&&bind($("#layer .sheet"));
  const f=$("#layer input:not([type=checkbox]),#layer textarea"); f&&f.focus();
}
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&$("#scrim")) closeSheet(); });
const roleOptions=(sel,blank)=>(blank?'<option value="">'+esc(blank)+'</option>':"")+(S.plan.roles||[]).map(r=>'<option value="'+r.id+'"'+(r.id===sel?" selected":"")+'>'+esc(r.name)+'</option>').join("");

/* ---------- navegação ---------- */
function renderNav(){
  $("#nav").innerHTML=VIEWS.map(([k,l])=>'<button data-v="'+k+'"'+(S.view===k?' aria-current="page"':"")+'>'+ICON[k]+'<span>'+l+'</span></button>').join("");
}
$("#nav").addEventListener("click",e=>{ const b=e.target.closest("button[data-v]"); if(!b) return; S.view=b.dataset.v; try{location.hash=S.view}catch(_){} render(); window.scrollTo(0,0); });
window.addEventListener("hashchange",()=>{ const h=location.hash.slice(1); if(VIEWS.some(v=>v[0]===h)&&h!==S.view){S.view=h;render();} });

function render(){
  renderNav();
  const v=$("#view");
  if(!S.planLoaded){ v.innerHTML='<div class="panel thinking"><span class="spin"></span>Abrindo seu plano…</div>'; return; }
  const B=renderBoard();
  if(!S.plan){ v.innerHTML=B+renderWelcome(); return; }
  if(S.view==="semana") v.innerHTML=B+renderWeek();
  else if(S.view==="metas") v.innerHTML=B+renderGoals();
  else if(S.view==="rotinas") v.innerHTML=B+renderRoutines();
  else if(S.view==="viagens") v.innerHTML=B+renderTrips();
  else if(S.view==="ajustes") v.innerHTML=B+renderSettings();
  else v.innerHTML=B+renderAI();
}

function renderWelcome(){
  return '<div class="panel empty">'+
    '<span class="eyebrow">Bem-vindo</span>'+
    '<h2>Do sonho do ano até a tarefa de hoje</h2>'+
    '<p>Aqui cada tarefa fica ligada a uma meta da semana, do mês e do ano, dentro dos seus papéis. As rotinas se repetem sozinhas toda semana, e o modo viagem ajusta o que muda quando você está fora.</p>'+
    '<div class="row" style="justify-content:center">'+
      '<button class="btn primary" data-act="seed">Começar com meu plano do Notion</button>'+
      '<button class="btn" data-act="blank">Só meus papéis, sem metas</button>'+
    '</div>'+
    '<p class="small faint">As duas opções usam seus papéis do Notion: Leigo Católico, Marido, Pai Afetivo, Empresário, Diretor e Homem. "Começar com meu plano do Notion" também traz as metas anuais, as metas desta semana e as rotinas dos seus prints. "Só meus papéis" começa com tudo vazio para você preencher.</p>'+
  '</div>';
}

/* ---------- SEMANA ---------- */
function weekStats(){
  const ts=S.week.tasks, done=ts.filter(t=>t.done).length;
  const mins=ts.reduce((a,t)=>a+(+t.dur||0),0);
  const q2=ts.filter(t=>+t.q===2).reduce((a,t)=>a+(+t.dur||0),0);
  const md=S.week.metas.filter(m=>m.done).length;
  const sched=S.week.metas.filter(m=>ts.some(t=>t.metaId===m.id)).length;
  const isRock=t=>!!t.metaId||t.foco;
  const rockM=ts.filter(isRock).reduce((a,t)=>a+(+t.dur||0),0);
  const rotM=ts.filter(t=>!isRock(t)&&t.recId).reduce((a,t)=>a+(+t.dur||0),0);
  return {total:ts.length,done,q2pct:mins?Math.round(q2/mins*100):0,metas:S.week.metas.length,md,sched,mins,rockM,rotM,sandM:mins-rockM-rotM};
}
function renderWeek(){
  if(!S.week) return '<div class="panel thinking"><span class="spin"></span>Abrindo a semana…</div>';
  const days=weekDates(), today=TODAY(), wk=isoWeek(S.monday).split("-W")[1];
  if(!S.selDay||!days.some(d=>ymd(d)===S.selDay)) S.selDay=days.some(d=>ymd(d)===today)?today:ymd(days[0]);
  const st=weekStats();
  const trips=(S.plan.viagens||[]).filter(v=>v.start<=ymd(days[6])&&v.end>=ymd(days[0]));
  const yearGoals=(S.plan.goals||[]).filter(g=>g.level==="ano");
  const curOff=weekOffsetOf(S.monday);
  const offs=[]; for(let o=-4;o<=8;o++) offs.push(o);
  if(!offs.includes(curOff)){ offs.push(curOff); offs.sort((a,b)=>a-b); }
  let h='<div class="top"><div><div class="eyebrow">Semana '+wk+' · '+fmtD(days[0])+' – '+fmtD(days[6])+'</div><h1>'+esc(weekLabel(curOff))+'</h1></div>'+
   '<div class="row"><button class="btn sm" data-act="wprev" aria-label="Semana anterior" title="Semana anterior">‹</button>'+
   '<select id="weekpick" class="weekpick" aria-label="Escolher a semana que você quer planejar">'+
     offs.map(o=>{ const mo=addDays(mondayOf(new Date()),7*o); return '<option value="'+o+'"'+(o===curOff?" selected":"")+'>'+esc(weekLabel(o))+' · '+fmtD(mo)+' – '+fmtD(addDays(mo,6))+'</option>'; }).join("")+
   '</select>'+
   '<button class="btn sm" data-act="wnext" aria-label="Próxima semana" title="Próxima semana">›</button>'+
   (curOff===0?'<button class="btn sm primary" data-act="wplannext" title="Abrir a semana que vem para planejar">Planejar a próxima</button>':'<button class="btn sm" data-act="wnow">Voltar para esta semana</button>')+
   '<button class="btn sm" data-act="wmove" title="Levar este planejamento para outra semana">Mover esta semana…</button>'+
   '<button class="btn sm" data-act="regen" title="Adiciona as rotinas que ainda não estão nesta semana">Aplicar rotinas</button>'+
   (STANDALONE&&G.ready?'<button class="btn sm primary" data-act="'+(G.token?"g-cal":"g-connect")+'">'+ICON.cal+(G.token?" Enviar ao Google Agenda":" Conectar Google Agenda")+'</button>':"")+
   '<button class="btn sm" data-act="ics">'+ICON.cal+' Exportar semana</button></div></div>';
  trips.forEach(v=>{ h+='<div class="banner"><span><b>Viagem: '+esc(v.place||"a trabalho")+'</b> de '+fmtD(parse(v.start))+' a '+fmtD(parse(v.end))+'. As rotinas desses dias já foram adaptadas. Reserve uma ligação diária com a família e mantenha só o essencial nas empresas.</span></div>'; });
  if(STANDALONE&&G.ready&&!G.token&&lsGet("_google")) h+='<div class="banner info"><span><b>Google desconectado.</b> Por segurança, o Google pede para reconectar de tempos em tempos. Toque para voltar a sincronizar a agenda e os dados.</span><button class="btn sm primary" data-act="g-connect">Reconectar</button></div>';
  h+='<div class="weekbar"><div class="onething"><span class="eyebrow">A Única Coisa da semana</span>'+
     '<input id="umaCoisa" value="'+esc(S.week.umaCoisa)+'" placeholder="O que, se feito, torna o resto mais fácil ou desnecessário?">'+
     '<span class="q">Até que ela esteja feita, todo o resto é distração.</span></div>'+
     '<div class="stats"><div class="stat"><div class="n mono">'+st.done+'/'+st.total+'</div><div class="l">Tarefas feitas</div><div class="meter"><i style="width:'+(st.total?st.done/st.total*100:0)+'%"></i></div></div>'+
     '<div class="stat"><div class="n mono">'+st.sched+'/'+st.metas+'</div><div class="l">Pedras grandes na agenda</div><div class="meter"><i style="width:'+(st.metas?st.sched/st.metas*100:0)+'%"></i></div></div>'+
     '<div class="stat"><div class="n mono">'+st.q2pct+'%</div><div class="l">Tempo no Quadrante II</div><div class="meter"><i style="width:'+st.q2pct+'%"></i></div></div></div></div>';
  // metas por papel
  const hrs=m=>(m/60).toFixed(1).replace(".",",")+"h";
  const pct=m=>st.mins?(m/st.mins*100):0;
  const pend=st.metas-st.sched;
  let rocks='';
  rocks+='<section class="panel"><div class="panel-head"><h2>Pedras grandes da semana</h2><span class="small muted">De 1 a 3 por papel. Elas entram na agenda primeiro e o resto se acomoda em volta.</span></div>'+
   '<div class="jar"><div class="jarbar" role="img" aria-label="Divisão do tempo planejado"><i class="r" style="width:'+pct(st.rockM)+'%"></i><i class="o" style="width:'+pct(st.rotM)+'%"></i><i class="s" style="width:'+pct(st.sandM)+'%"></i></div><div class="jarleg"><span><i style="background:var(--fg)"></i>Pedras grandes '+hrs(st.rockM)+'</span><span><i style="background:var(--accent)"></i>Rotinas '+hrs(st.rotM)+'</span><span><i style="background:var(--faint);opacity:.5"></i>Pedrinhas e areia '+hrs(st.sandM)+'</span></div></div>'+
   (pend>0&&ymd(days[6])>=today?'<div class="banner" style="margin-bottom:12px"><span><b>'+pend+(pend>1?" pedras grandes ainda fora":" pedra grande ainda fora")+' da agenda.</b> Toque em "Agendar" e reserve um bloco, de preferência pela manhã. Se ficarem para depois, as tarefas pequenas ocupam o espaço.</span></div>':"")+
   '<div class="roles-grid">';
  (S.plan.roles||[]).forEach(r=>{
    const ms=S.week.metas.filter(m=>m.roleId===r.id);
    const ann=yearGoals.filter(g=>g.roleId===r.id&&g.period===String(S.monday.getFullYear())||g.roleId===r.id&&g.period===String(addDays(S.monday,6).getFullYear()));
    rocks+='<div class="rolebox" style="--rc:'+rc(r.id)+'"><h3><span>'+esc(r.name)+'</span><span class="small faint mono">'+ms.filter(m=>m.done).length+'/'+ms.length+'</span></h3>';
    if(ann.length) rocks+='<div class="annual">Ano: '+ann.map(g=>esc(g.title)).join(" · ")+'</div>';
    ms.forEach(m=>{ const bl=S.week.tasks.filter(t=>t.metaId===m.id).sort((a,b)=>(a.date+(a.time||"99"))<(b.date+(b.time||"99"))?-1:1);
      rocks+='<div class="rock"><label class="chk'+(m.done?" done":"")+'"><input type="checkbox" data-meta="'+m.id+'"'+(m.done?" checked":"")+'><span>'+esc(m.title)+'</span></label><button class="icon-btn" data-delmeta="'+m.id+'" aria-label="Remover pedra grande">'+ICON.x+'</button><div class="rock-s">'+
       (bl.length?'<span class="pill q2">'+bl.map(t=>DOW[(parse(t.date).getDay()+6)%7]+(t.time?" "+esc(t.time):"")).join(", ")+'</span>':(m.done?"":'<span class="pill warn">Fora da agenda</span>'))+
       (m.done?"":'<button class="btn sm ghost" data-schedule="'+m.id+'">'+(bl.length?"+ Bloco":"Agendar")+'</button>')+
       '</div></div>'; });
    rocks+='<form class="addline" data-addmeta="'+r.id+'"><input id="am-'+r.id+'" placeholder="Nova meta da semana"><button class="btn sm" type="submit">+</button></form></div>';
  });
  rocks+='</div></section>';
  // grade
  const allDays=lsGet("_ui-daysall")!=="0";
  h+='<div class="dayshead"><span class="eyebrow">Os sete dias</span><span class="small muted">Toque em "+ Tarefa" no dia para ir montando a semana.</span>'+
     '<button class="btn sm ghost daysmode" data-act="days-toggle">'+(allDays?"Ver um dia por vez":"Ver a semana toda")+'</button></div>';
  h+='<div class="daytabs'+(allDays?" off":"")+'">'+days.map((d,i)=>{const ds=ymd(d);return '<button data-sel="'+ds+'" aria-pressed="'+(ds===S.selDay)+'" class="'+(ds===today?"today":"")+'">'+DOW[i]+'<b>'+d.getDate()+'</b></button>'}).join("")+'</div>';
  const freeG=freeGEvents();
  h+='<div class="weekscroll"><div class="week'+(allDays?" allday":"")+'">';
  days.forEach((d,i)=>{
    const ds=ymd(d), trip=tripOn(ds);
    const ts=S.week.tasks.filter(t=>t.date===ds).sort((a,b)=>(b.foco-a.foco)||((a.time||"99")<(b.time||"99")?-1:1));
    const gev=freeG.filter(e=>e.date===ds);
    const mins=ts.reduce((a,t)=>a+(+t.dur||0),0)+gev.reduce((a,e)=>a+(e.mins||0),0);
    h+='<div class="day'+(ds===today?" today":"")+(trip?" trip":"")+(ds===S.selDay?" sel":"")+'"><div class="dayhead"><span class="dn">'+DOWL[i]+'</span><span class="dd">'+pad(d.getDate())+'/'+pad(d.getMonth()+1)+'</span></div>';
    h+='<div class="row" style="justify-content:space-between">'+(trip?'<span class="tripchip">Em viagem</span>':'<span></span>')+'<span class="load'+(mins>600?" over":"")+'">'+(mins?Math.floor(mins/60)+"h"+pad(mins%60)+" planejadas":"livre")+'</span></div>';
    gev.forEach(e=>{ const lbl='<span class="mono">'+(e.time?esc(e.time)+"–"+esc(e.endTime):"Dia todo")+'</span> '+esc(e.title);
      h+='<div class="gevrow"><button type="button" class="gev" data-gev="'+esc(e.id)+'" title="Compromisso do Google Agenda. Toque para personalizar como tarefa.">'+lbl+'</button>'+
         (e.link?'<a class="gevlink" href="'+esc(e.link)+'" target="_blank" rel="noopener" title="Abrir no Google Agenda" aria-label="Abrir no Google Agenda">'+ICON.cal+'</a>':"")+'</div>'; });
    ts.forEach(t=>{
      const chain=chainFor(t), m=t.metaId?wmeta(t.metaId):null;
      h+='<div class="task'+(t.done?" done":"")+(t.foco?" foco":"")+'" style="--rc:'+rc(t.roleId)+'" data-task="'+t.id+'"><div class="l1"><input type="checkbox" data-done="'+t.id+'"'+(t.done?" checked":"")+' aria-label="Concluir"><span class="tt">'+esc(t.title)+'</span></div><div class="meta">';
      if(t.time) h+='<span class="mono">'+esc(t.time)+'</span>';
      h+='<span>'+(+t.dur||0)+' min</span>';
      if(t.foco) h+='<span class="pill star">'+'Única coisa'+'</span>';
      if(t.metaId) h+='<span class="pill rock">Pedra grande</span>';
      if(+t.q===2) h+='<span class="pill q2">Q2</span>';
      if(t.viagem) h+='<span class="pill trip">Viagem</span>';
      if(t.subs?.length) h+='<span>'+t.subs.filter(s=>s.d).length+'/'+t.subs.length+' sub</span>';
      if(m) h+='<span title="'+esc(chain.join(" → "))+'">→ '+esc(m.title)+'</span>';
      else if(chain.length) h+='<span title="'+esc(chain.join(" → "))+'">→ '+esc(chain[0])+'</span>';
      h+='</div></div>';
    });
    h+='<button class="addtask" data-newtask="'+ds+'">+ Tarefa</button></div>';
  });
  h+='</div></div>';
  h+=rocks;
  // revisão
  const byRole=(S.plan.roles||[]).map(r=>{const ts=S.week.tasks.filter(t=>t.roleId===r.id);return {r,mins:ts.reduce((a,t)=>a+(+t.dur||0),0),done:ts.filter(t=>t.done).length,n:ts.length}});
  const maxM=Math.max(60,...byRole.map(x=>x.mins));
  h+='<section class="panel"><div class="panel-head"><h2>Revisão da semana</h2><span class="small muted">Equilíbrio entre os papéis e o que replanejar sem culpa</span></div><div class="review"><div class="bars">'+
    byRole.map(x=>'<div class="bar" style="--rc:'+rc(x.r.id)+'"><span>'+esc(x.r.name)+'</span><span class="tr"><i style="width:'+(x.mins/maxM*100)+'%"></i></span><span class="mono small muted">'+(x.mins/60).toFixed(1)+'h</span></div>').join("")+
    '</div><div class="field"><label for="revisao">Vitórias, aprendizados e o que vai para a próxima semana</label><textarea class="notes" id="revisao">'+esc(S.week.revisao)+'</textarea></div></div></section>';
  return h;
}
function moveWeek(n){ S.monday=n===0?mondayOf(new Date()):addDays(S.monday,7*n); S.selDay=null; subscribeWeek(); render(); }

/* ---------- editor de tarefa ---------- */
function openTask(t,isNew){
  t=clone(t); t.subs=t.subs||[];
  const metas=S.week.metas, gl=(S.plan.goals||[]);
  const days=weekDates();
  const html='<h2>'+(isNew?(t.gevId?"Personalizar compromisso":"Nova tarefa"):"Editar tarefa")+'</h2>'+
   '<div class="field"><label for="t-title">Tarefa</label><input id="t-title" value="'+esc(t.title)+'" placeholder="Ex.: Entregar orçamento de caixa FCC"></div>'+
   '<div class="grid3"><div class="field"><label for="t-date">Dia</label><select id="t-date">'+days.map((d,i)=>'<option value="'+ymd(d)+'"'+(ymd(d)===t.date?" selected":"")+'>'+DOW[i]+' '+pad(d.getDate())+'/'+pad(d.getMonth()+1)+'</option>').join("")+'</select></div>'+
   '<div class="field"><label for="t-time">Horário</label><input id="t-time" type="time" value="'+esc(t.time)+'"></div>'+
   '<div class="field"><label for="t-dur">Duração (min)</label><input id="t-dur" type="number" min="5" step="5" value="'+(+t.dur||30)+'"></div></div>'+
   '<div class="grid2"><div class="field"><label for="t-role">Papel</label><select id="t-role">'+roleOptions(t.roleId,"Sem papel")+'</select></div>'+
   '<div class="field"><label for="t-q">Quadrante</label><select id="t-q">'+[1,2,3,4].map(q=>'<option value="'+q+'"'+(+t.q===q?" selected":"")+'>Q'+q+' · '+QL[q]+'</option>').join("")+'</select></div></div>'+
   '<div class="field"><label for="t-meta">Contribui para</label><select id="t-meta"><option value="">Tarefa comum</option>'+
     (metas.length?'<optgroup label="Metas desta semana">'+metas.map(m=>'<option value="m:'+m.id+'"'+(t.metaId===m.id?" selected":"")+'>'+esc((role(m.roleId)?.name||"")+" · "+m.title)+'</option>').join("")+'</optgroup>':"")+
     (gl.length?'<optgroup label="Metas do mês e do ano">'+gl.map(g=>'<option value="g:'+g.id+'"'+(!t.metaId&&t.goalId===g.id?" selected":"")+'>'+esc((g.level==="ano"?"Ano ":"Mês ")+"· "+g.title)+'</option>').join("")+'</optgroup>':"")+
   '</select></div>'+
   '<label class="chk"><input type="checkbox" id="t-foco"'+(t.foco?" checked":"")+'><span>Esta é a Única Coisa do dia</span></label>'+
   '<div class="field"><label>Subtarefas</label><div class="subs" id="t-subs"></div><form class="addline" id="t-addsub"><input id="t-subin" placeholder="Nova subtarefa"><button class="btn sm" type="submit">+</button></form></div>'+
   (t.recId?'<p class="small muted" style="margin:0">Esta tarefa vem de uma rotina. Para mudar todas as semanas, edite em Rotinas.</p>':"")+
   (t.gevId?'<p class="small muted" style="margin:0">Este compromisso veio do Google Agenda. A Bússola não mexe no evento original: ela cria uma tarefa ligada a ele, com papel, meta e quadrante seus. Se você excluir a tarefa, o compromisso volta a aparecer como evento.</p>':"")+
   '<div class="actions"><div class="row">'+(isNew?"":'<span id="t-delwrap"><button class="btn ghost" id="t-del" type="button">Excluir</button></span>')+(t.gevId?(t.gevLink?'<a class="btn sm" href="'+esc(t.gevLink)+'" target="_blank" rel="noopener">'+ICON.cal+' Ver no Google Agenda</a>':""):'<a class="btn sm" id="t-gcal" target="_blank" rel="noopener">'+ICON.cal+' Google Agenda</a>')+'</div><div class="row"><button class="btn" id="t-cancel" type="button">Cancelar</button><button class="btn primary" id="t-save" type="button">Salvar</button></div></div>';
  openSheet(html,sh=>{
    const read=()=>{ t.title=$("#t-title").value.trim(); t.date=$("#t-date").value; t.time=$("#t-time").value; t.dur=+$("#t-dur").value||30; t.roleId=$("#t-role").value; t.q=+$("#t-q").value; t.foco=$("#t-foco").checked;
      const mv=$("#t-meta").value; t.metaId=mv.startsWith("m:")?mv.slice(2):""; t.goalId=mv.startsWith("g:")?mv.slice(2):(t.metaId?"":t.goalId&&!mv?"":t.goalId);
      if(!mv){t.metaId="";t.goalId="";}
      if(t.metaId&&!t.roleId){ t.roleId=wmeta(t.metaId)?.roleId||""; }
      if(t.goalId&&!t.roleId){ t.roleId=goal(t.goalId)?.roleId||""; }
      const gb=$("#t-gcal"); if(gb) gb.href=gcalTask(t.title?t:Object.assign({},t,{title:"Tarefa"})); };
    const drawSubs=()=>{ $("#t-subs").innerHTML=t.subs.map((s,i)=>'<label class="chk'+(s.d?" done":"")+'"><input type="checkbox" data-si="'+i+'"'+(s.d?" checked":"")+'><span>'+esc(s.t)+'</span><button class="icon-btn x" type="button" data-sd="'+i+'" aria-label="Remover subtarefa">'+ICON.x+'</button></label>').join(""); };
    drawSubs(); read();
    sh.addEventListener("input",read); sh.addEventListener("change",read);
    $("#t-subs").addEventListener("change",e=>{ const i=e.target.dataset.si; if(i!=null){ t.subs[i].d=e.target.checked; drawSubs(); } });
    $("#t-subs").addEventListener("click",e=>{ const b=e.target.closest("[data-sd]"); if(b){ e.preventDefault(); t.subs.splice(+b.dataset.sd,1); drawSubs(); } });
    $("#t-addsub").addEventListener("submit",e=>{ e.preventDefault(); const v=$("#t-subin").value.trim(); if(!v) return; t.subs.push({t:v,d:false}); $("#t-subin").value=""; drawSubs(); });
    $("#t-cancel").onclick=closeSheet;
    $("#t-save").onclick=()=>{ read(); if(!t.title){ $("#t-title").focus(); return; }
      const ts=S.week.tasks;
      if(t.foco) ts.forEach(x=>{ if(x.date===t.date&&x.id!==t.id) x.foco=false; });
      const i=ts.findIndex(x=>x.id===t.id); if(i>=0) ts[i]=t; else ts.push(t);
      saveWeek(); closeSheet(); render(); toast(isNew?"Tarefa criada":"Tarefa salva"); };
    const del=$("#t-del"); if(del) del.onclick=()=>{
      $("#t-delwrap").innerHTML='<span class="confirm">Excluir mesmo? <button class="btn sm" id="t-delyes" type="button" style="color:var(--bad)">Excluir</button><button class="btn sm ghost" id="t-delno" type="button">Não</button></span>';
      $("#t-delno").onclick=()=>openTask(t,false);
      $("#t-delyes").onclick=()=>{ if(t.gcalId){ (S.week.gcalTrash=S.week.gcalTrash||[]).push(t.gcalId); } S.week.tasks=S.week.tasks.filter(x=>x.id!==t.id); if(t.recId){ S.week.skipped=S.week.skipped||[]; S.week.skipped.push(t.recId+"|"+t.date); } saveWeek(); closeSheet(); render(); toast("Tarefa excluída"); };
    };
  });
}

/* ---------- METAS ---------- */
function renderGoals(){
  const Y=String(S.yearSel), Mk=S.monthSel, gl=S.plan.goals||[];
  const yrs=[...new Set([String(new Date().getFullYear()),String(new Date().getFullYear()+1),...gl.filter(g=>g.level==="ano").map(g=>g.period)])].sort();
  const months=[]; for(let i=0;i<12;i++) months.push(Y+"-"+pad(i+1));
  if(!Mk.startsWith(Y)) S.monthSel=Y+"-"+pad(new Date().getMonth()+1);
  const prevY=String(+Y-1), hasPrev=gl.some(g=>g.level==="ano"&&g.period===prevY), hasCur=gl.some(g=>g.level==="ano"&&g.period===Y);
  let h='<div class="top"><div><div class="eyebrow">Do ano até a semana</div><h1>Metas por papel</h1></div><div class="row"><div class="seg">'+yrs.map(y=>'<button data-year="'+y+'" aria-pressed="'+(y===Y)+'">'+y+'</button>').join("")+'</div><button class="btn sm" data-act="addrole">+ Papel</button></div></div>';
  if(hasPrev&&!hasCur) h+='<div class="banner info"><span><b>'+Y+' ainda não tem metas anuais.</b> Quer trazer as metas de '+prevY+' como ponto de partida e revisar uma a uma?</span><button class="btn sm" data-act="copyyear">Trazer de '+prevY+'</button></div>';
  if((S.plan.roles||[]).some(r=>GENERIC_ROLES.includes(r.name))&&NOTION_ROLES.some(([n])=>!(S.plan.roles||[]).some(r=>r.name===n))) h+='<div class="banner info"><span><b>Seus papéis estão diferentes do Notion.</b> Troque os papéis genéricos por Leigo Católico, Marido, Pai Afetivo, Empresário, Diretor e Homem. Papéis genéricos que já têm metas ou tarefas continuam, para nada se perder.</span><button class="btn sm primary" data-act="fixroles">Usar meus papéis</button></div>';
  h+='<div class="yearbar"><span class="small muted">Mês:</span><div class="seg">'+months.map((m,i)=>'<button data-month="'+m+'" aria-pressed="'+(m===S.monthSel)+'">'+MES[i]+'</button>').join("")+'</div></div>';
  h+='<div class="tree">';
  (S.plan.roles||[]).forEach(r=>{
    const ann=gl.filter(g=>g.level==="ano"&&g.period===Y&&g.roleId===r.id);
    const mon=gl.filter(g=>g.level==="mes"&&g.period===S.monthSel&&g.roleId===r.id);
    const wms=(S.week?.metas||[]).filter(m=>m.roleId===r.id);
    const goalItem=(g,parentTitle)=>'<div class="goal'+(g.done?" done":"")+'"><input type="checkbox" data-gdone="'+g.id+'"'+(g.done?" checked":"")+' aria-label="Concluída"><span class="g"><span>'+esc(g.title)+'</span>'+(parentTitle?'<span class="p">↑ '+esc(parentTitle)+'</span>':"")+'</span><button class="icon-btn" data-gdel="'+g.id+'" aria-label="Remover">'+ICON.x+'</button></div>';
    h+='<article class="troll" style="--rc:'+rc(r.id)+'"><header><span class="dot"></span><h3>'+esc(r.name)+'</h3><span style="margin-left:auto" class="row"><button class="btn sm ghost" data-editrole="'+r.id+'">Editar papel</button></span></header><div class="tbody">';
    h+='<div class="tcol"><span class="eyebrow">Ano '+Y+'</span>'+(ann.map(g=>goalItem(g)).join("")||'<span class="small faint">Nenhuma meta anual</span>')+
       '<form class="adder" data-addgoal="ano" data-role="'+r.id+'"><div class="r"><input id="ga-'+r.id+'" placeholder="Meta para '+Y+'"><button class="btn sm" type="submit">+</button></div></form></div>';
    h+='<div class="tcol"><span class="eyebrow">'+MESL[+S.monthSel.slice(5)-1]+'</span>'+(mon.map(g=>goalItem(g,goal(g.parentId)?.title)).join("")||'<span class="small faint">Nenhuma meta no mês</span>')+
       (ann.length?'<div class="focusq">Com base na meta do ano, qual é a ÚNICA coisa que posso fazer neste mês para que o resto fique mais fácil?</div>':"")+
       '<form class="adder" data-addgoal="mes" data-role="'+r.id+'"><div class="r"><input id="gm-'+r.id+'" placeholder="Meta do mês"><select id="gmp-'+r.id+'" aria-label="Meta anual">'+ann.map(g=>'<option value="'+g.id+'">'+esc(g.title)+'</option>').join("")+'<option value="">Sem vínculo</option></select><button class="btn sm" type="submit">+</button></div></form></div>';
    h+='<div class="tcol"><span class="eyebrow">Semana atual</span>'+(wms.map(m=>'<div class="goal'+(m.done?" done":"")+'"><input type="checkbox" data-meta="'+m.id+'"'+(m.done?" checked":"")+' aria-label="Concluída"><span class="g"><span>'+esc(m.title)+'</span>'+(goal(m.parentId)?'<span class="p">↑ '+esc(goal(m.parentId).title)+'</span>':"")+'</span></div>').join("")||'<span class="small faint">Nenhuma meta nesta semana</span>')+
       '<form class="adder" data-addwgoal="'+r.id+'"><div class="r"><input id="gw-'+r.id+'" placeholder="Meta da semana"><select id="gwp-'+r.id+'" aria-label="Meta do mês ou ano">'+[...mon,...ann].map(g=>'<option value="'+g.id+'">'+esc(g.title)+'</option>').join("")+'<option value="">Sem vínculo</option></select><button class="btn sm" type="submit">+</button></div></form>'+
       (S.sample?'<button class="btn sm ghost" data-suggest="'+r.id+'">'+ICON.assistente.replace('<svg','<svg width="14" height="14"')+' Sugerir metas da semana</button><div id="sg-'+r.id+'"></div>':"")+'</div>';
    h+='</div></article>';
  });
  h+='</div>';
  h+='<section class="panel"><div class="panel-head"><h2>Recomeçar do zero</h2></div><p class="small muted" style="margin:0 0 10px">Apaga papéis, metas, pedras grandes, rotinas, viagens e todas as semanas. Não dá para desfazer. Os eventos que você já mandou para o Google Agenda continuam lá.</p><div id="resetwrap"><button class="btn" data-act="reset1" style="color:var(--bad)">Apagar tudo</button></div></section>';
  return h;
}
async function resetAll(){
  setSave("Apagando…");
  try{
    if(S.local){ try{ Object.keys(localStorage).filter(k=>k.startsWith("bussola:")&&!k.startsWith("bussola:_")).forEach(k=>localStorage.removeItem(k)); }catch(e){} markLocalChange(); }
    else { const col=S.db.collection("data/users/"+S.uid); const snap=await col.get(); for(const d of snap.docs){ await col.doc(d.id).delete(); } }
    S.plan=null; S.week=EMPTY_WEEK(); S.ai={status:"idle",result:null,err:"",applied:{}}; S.view="semana";
    try{location.hash="semana"}catch(_){}
    setSave("Tudo apagado"); render(); window.scrollTo(0,0); toast("Tudo apagado. Escolha como começar.");
  }catch(e){ setSave("Não consegui apagar tudo. Tente de novo."); render(); }
}
function openRole(r){
  const isNew=!r; r=r?clone(r):{id:uid(),name:"",color:"outro"};
  openSheet('<h2>'+(isNew?"Novo papel":"Editar papel")+'</h2><div class="field"><label for="r-name">Nome do papel</label><input id="r-name" value="'+esc(r.name)+'" placeholder="Ex.: Amigo, Filho, Mentor"></div>'+
   '<div class="field"><label for="r-color">Cor</label><select id="r-color">'+COLORS.map(c=>'<option value="'+c+'"'+(c===r.color?" selected":"")+'>'+({marido:"Azul",pai:"Mostarda",empresario:"Violeta",diretor:"Vermelho",leigo:"Terra",homem:"Verde",outro:"Cinza"})[c]+'</option>').join("")+'</select></div>'+
   '<div class="actions"><span id="r-delwrap">'+(isNew?"":'<button class="btn ghost" id="r-del" type="button">Excluir papel</button>')+'</span><div class="row"><button class="btn" type="button" id="r-cancel">Cancelar</button><button class="btn primary" type="button" id="r-save">Salvar</button></div></div>',()=>{
    $("#r-cancel").onclick=closeSheet;
    $("#r-save").onclick=()=>{ r.name=$("#r-name").value.trim(); r.color=$("#r-color").value; if(!r.name) return; const i=S.plan.roles.findIndex(x=>x.id===r.id); if(i>=0) S.plan.roles[i]=r; else S.plan.roles.push(r); savePlan(); closeSheet(); render(); };
    const d=$("#r-del"); if(d) d.onclick=()=>{ $("#r-delwrap").innerHTML='<span class="confirm">As metas deste papel também saem. <button class="btn sm" id="r-yes" type="button" style="color:var(--bad)">Excluir</button></span>'; $("#r-yes").onclick=()=>{ S.plan.roles=S.plan.roles.filter(x=>x.id!==r.id); S.plan.goals=S.plan.goals.filter(g=>g.roleId!==r.id); savePlan(); closeSheet(); render(); }; };
  });
}

/* ---------- ROTINAS ---------- */
function renderRoutines(){
  const rs=S.plan.recorrentes||[];
  let h='<div class="top"><div><div class="eyebrow">Repetem sozinhas toda semana</div><h1>Rotinas</h1></div><button class="btn primary" data-act="newrec">+ Nova rotina</button></div>';
  h+='<div class="banner info"><span><b>Como funciona:</b> toda semana nova já abre com estas tarefas. Para receber notificação no celular, toque em "Google Agenda" uma vez: a rotina vira um evento recorrente com lembrete na sua agenda.</span></div>';
  h+='<div class="list">';
  if(!rs.length) h+='<div class="panel empty"><p>Nenhuma rotina ainda. Crie as tarefas que se repetem, como oração, treino ou relatórios semanais.</p></div>';
  rs.forEach(r=>{
    h+='<div class="item" style="--rc:'+rc(r.roleId)+'"><span class="dot"></span><div class="main"><b>'+esc(r.title)+'</b><span class="small muted">'+esc(role(r.roleId)?.name||"Sem papel")+' · '+(r.time?'<span class="mono">'+esc(r.time)+'</span> · ':"sem horário · ")+(+r.dur||30)+' min · em viagem: '+({manter:"mantém",adaptar:"vira “"+esc(r.travelTitle||"versão curta")+"”",pular:"pula"})[r.travel||"manter"]+'</span></div>'+
      '<span class="days">'+DOW.map((d,i)=>'<span class="'+(r.days.includes(i+1)?"on":"")+'">'+d[0]+'</span>').join("")+'</span>'+
      '<a class="btn sm" target="_blank" rel="noopener" href="'+esc(gcalRec(r))+'">'+ICON.cal+' Google Agenda</a><button class="btn sm" data-editrec="'+r.id+'">Editar</button></div>';
  });
  h+='</div>';
  return h;
}
function openRec(r){
  const isNew=!r; r=r?clone(r):{id:uid(),title:"",roleId:"",goalId:"",days:[1,2,3,4,5],time:"",dur:30,q:2,travel:"manter",travelTitle:"",travelDur:""};
  const gl=(S.plan.goals||[]).filter(g=>g.level==="ano");
  openSheet('<h2>'+(isNew?"Nova rotina":"Editar rotina")+'</h2>'+
   '<div class="field"><label for="c-title">Rotina</label><input id="c-title" value="'+esc(r.title)+'" placeholder="Ex.: Rezar o Terço"></div>'+
   '<div class="field"><label>Dias</label><div class="daypick" id="c-days">'+DOW.map((d,i)=>'<button type="button" data-d="'+(i+1)+'" aria-pressed="'+r.days.includes(i+1)+'">'+d+'</button>').join("")+'</div></div>'+
   '<div class="grid3"><div class="field"><label for="c-time">Horário</label><input id="c-time" type="time" value="'+esc(r.time)+'"></div><div class="field"><label for="c-dur">Duração (min)</label><input id="c-dur" type="number" min="5" step="5" value="'+(+r.dur||30)+'"></div><div class="field"><label for="c-q">Quadrante</label><select id="c-q">'+[1,2,3,4].map(q=>'<option value="'+q+'"'+(+r.q===q?" selected":"")+'>Q'+q+'</option>').join("")+'</select></div></div>'+
   '<div class="grid2"><div class="field"><label for="c-role">Papel</label><select id="c-role">'+roleOptions(r.roleId,"Sem papel")+'</select></div><div class="field"><label for="c-goal">Meta anual</label><select id="c-goal"><option value="">Nenhuma</option>'+gl.map(g=>'<option value="'+g.id+'"'+(g.id===r.goalId?" selected":"")+'>'+esc(g.period+" · "+g.title)+'</option>').join("")+'</select></div></div>'+
   '<div class="field"><label for="c-travel">Quando eu estiver viajando</label><select id="c-travel"><option value="manter"'+(r.travel==="manter"?" selected":"")+'>Manter igual</option><option value="adaptar"'+(r.travel==="adaptar"?" selected":"")+'>Trocar por uma versão de viagem</option><option value="pular"'+(r.travel==="pular"?" selected":"")+'>Pular nesses dias</option></select></div>'+
   '<div class="grid2" id="c-tv"'+(r.travel==="adaptar"?"":" hidden")+'><div class="field"><label for="c-ttitle">Versão de viagem</label><input id="c-ttitle" value="'+esc(r.travelTitle)+'" placeholder="Ex.: Videochamada com Josué"></div><div class="field"><label for="c-tdur">Duração em viagem (min)</label><input id="c-tdur" type="number" min="5" step="5" value="'+esc(r.travelDur||"")+'"></div></div>'+
   '<div class="actions"><span id="c-delwrap">'+(isNew?"":'<button class="btn ghost" type="button" id="c-del">Excluir rotina</button>')+'</span><div class="row"><button class="btn" type="button" id="c-cancel">Cancelar</button><button class="btn primary" type="button" id="c-save">Salvar</button></div></div>',()=>{
    $("#c-days").onclick=e=>{ const b=e.target.closest("[data-d]"); if(!b) return; const d=+b.dataset.d; r.days=r.days.includes(d)?r.days.filter(x=>x!==d):[...r.days,d]; b.setAttribute("aria-pressed",r.days.includes(d)); };
    $("#c-travel").onchange=e=>{ $("#c-tv").hidden=e.target.value!=="adaptar"; };
    $("#c-cancel").onclick=closeSheet;
    $("#c-save").onclick=()=>{
      r.title=$("#c-title").value.trim(); if(!r.title||!r.days.length){ $("#c-title").focus(); return; }
      Object.assign(r,{time:$("#c-time").value,dur:+$("#c-dur").value||30,q:+$("#c-q").value,roleId:$("#c-role").value,goalId:$("#c-goal").value,travel:$("#c-travel").value,travelTitle:$("#c-ttitle").value.trim(),travelDur:$("#c-tdur").value});
      if(!r.roleId&&r.goalId) r.roleId=goal(r.goalId)?.roleId||"";
      const i=S.plan.recorrentes.findIndex(x=>x.id===r.id); if(i>=0) S.plan.recorrentes[i]=r; else S.plan.recorrentes.push(r);
      savePlan();
      // atualiza ocorrências futuras desta semana ainda não feitas
      if(S.week){ const today=TODAY(); S.week.tasks=S.week.tasks.filter(t=>!(t.recId===r.id&&!t.done&&t.date>=today)); genFor(S.week); saveWeek(); }
      closeSheet(); render(); toast("Rotina salva. Esta semana foi atualizada.");
    };
    const d=$("#c-del"); if(d) d.onclick=()=>{ $("#c-delwrap").innerHTML='<span class="confirm">Sai das próximas semanas. <button class="btn sm" id="c-yes" type="button" style="color:var(--bad)">Excluir</button></span>'; $("#c-yes").onclick=()=>{ S.plan.recorrentes=S.plan.recorrentes.filter(x=>x.id!==r.id); if(S.week){const today=TODAY(); S.week.tasks=S.week.tasks.filter(t=>!(t.recId===r.id&&!t.done&&t.date>=today)); saveWeek();} savePlan(); closeSheet(); render(); }; };
  });
}

/* ---------- VIAGENS ---------- */
function renderTrips(){
  const vs=(S.plan.viagens||[]).slice().sort((a,b)=>a.start<b.start?-1:1), today=TODAY();
  let h='<div class="top"><div><div class="eyebrow">Modo viagem</div><h1>Viagens a trabalho</h1></div></div>';
  h+='<div class="banner info"><span><b>O que muda quando você viaja:</b> cada rotina segue a regra que você definiu (manter, trocar pela versão de viagem ou pular). Treino vira treino no hotel, tempo com Josué vira videochamada, e a Estilo pode ficar para depois. O assistente também leva a viagem em conta ao reorganizar a semana.</span></div>';
  h+='<form class="panel adder" id="tripform"><h2>Nova viagem</h2><div class="grid3"><div class="field"><label for="v-place">Destino</label><input id="v-place" placeholder="Ex.: Teresina"></div><div class="field"><label for="v-start">Ida</label><input id="v-start" type="date" required></div><div class="field"><label for="v-end">Volta</label><input id="v-end" type="date" required></div></div><div class="row"><button class="btn primary" type="submit">Adicionar viagem</button></div></form>';
  h+='<div class="list">';
  if(!vs.length) h+='<p class="muted small">Nenhuma viagem marcada.</p>';
  vs.forEach(v=>{ const past=v.end<today; h+='<div class="item'+(past?" faint":"")+'"><div class="main"><b>'+esc(v.place||"Viagem")+'</b><span class="small muted mono">'+fmtD(parse(v.start))+' – '+fmtD(parse(v.end))+(past?" · concluída":"")+'</span></div><button class="btn sm ghost" data-deltrip="'+v.id+'">Remover</button></div>'; });
  h+='</div>';
  return h;
}
function reapplyWeekForTrips(){
  if(!S.week) return;
  const today=TODAY();
  S.week.tasks=S.week.tasks.filter(t=>!(t.recId&&!t.done&&t.date>=today));
  genFor(S.week); saveWeek();
}

/* ---------- ASSISTENTE ---------- */
function planSnapshot(){
  const days=weekDates(), Y=String(S.monday.getFullYear()), Mk=monthKey(S.monday);
  const rname=id=>role(id)?.name||"Sem papel";
  const lines=[];
  lines.push("Hoje: "+DOWL[(new Date().getDay()+6)%7]+", "+TODAY()+". Semana de "+ymd(days[0])+" a "+ymd(days[6])+".");
  lines.push("\nPAPÉIS E METAS ANUAIS ("+Y+"):");
  (S.plan.roles||[]).forEach(r=>{ const a=(S.plan.goals||[]).filter(g=>g.roleId===r.id&&g.level==="ano"&&g.period===Y).map(g=>g.title); const m=(S.plan.goals||[]).filter(g=>g.roleId===r.id&&g.level==="mes"&&g.period===Mk).map(g=>g.title); lines.push("- "+r.name+": ano ["+a.join("; ")+"]; mês ["+m.join("; ")+"]"); });
  lines.push("\nPEDRAS GRANDES (metas da semana): id | feita | papel | título | blocos já agendados");
  S.week.metas.forEach(m=>{ const b=S.week.tasks.filter(t=>t.metaId===m.id).map(t=>t.date+" "+(t.time||"sem hora")); lines.push(m.id+" | "+(m.done?"sim":"não")+" | "+rname(m.roleId)+" | "+m.title+" | "+(b.join(", ")||"NENHUM")); });
  lines.push("\nÚNICA COISA DA SEMANA: "+(S.week.umaCoisa||"(não definida)"));
  const trips=(S.plan.viagens||[]).filter(v=>v.start<=ymd(days[6])&&v.end>=ymd(days[0]));
  lines.push("\nVIAGENS NESTA SEMANA: "+(trips.length?trips.map(v=>(v.place||"viagem")+" "+v.start+" a "+v.end).join("; "):"nenhuma"));
  const freeG=freeGEvents();
  if(freeG.length){ lines.push("\nCOMPROMISSOS QUE JÁ ESTÃO NO GOOGLE AGENDA (fixos, não mover, evite conflito):"); freeG.forEach(e=>lines.push("- "+e.date+" "+(e.time?e.time+"-"+e.endTime:"dia todo")+" "+e.title)); }
  lines.push("\nTAREFAS (id | data | hora | min | papel | quadrante | feita | título | meta ligada):");
  S.week.tasks.slice().sort((a,b)=>(a.date+(a.time||"99"))<(b.date+(b.time||"99"))?-1:1).forEach(t=>{ const c=chainFor(t); lines.push(t.id+" | "+t.date+" | "+(t.time||"-")+" | "+(+t.dur||30)+" | "+rname(t.roleId)+" | Q"+(+t.q||2)+" | "+(t.done?"sim":"não")+" | "+t.title+" | "+(c[0]||"-")); });
  return lines.join("\n");
}
const AI_RULES=`Você é um coach de gestão do tempo que segue Stephen Covey (Os 7 Hábitos: papéis, metas semanais de 1 a 3 por papel, Quadrante II, "primeiro o mais importante", planejar a semana e adaptar o dia) e Gary Keller (A Única Coisa: Pergunta Foco, efeito dominó, bloco de tempo para a Única Coisa logo cedo, proteger o bloco, descanso agendado primeiro). Pedras grandes: as metas da semana por papel são as pedras grandes de Covey; elas entram na agenda antes de tudo, em blocos protegidos, de preferência pela manhã, e só depois as rotinas e as tarefas pequenas. Regras práticas: manhãs para trabalho de foco (modo criador), tardes para reuniões e operacional (modo gerente); não passe de cerca de 9 horas planejadas por dia; tarefas sem horário devem receber horário; em dias de viagem, reduza a carga, mantenha oração e uma ligação diária com a família; não abandone papéis familiares. Escreva em português do Brasil, direto e acolhedor, sem culpa.`;
async function runAI(){
  if(!S.sample||!S.week) return;
  S.ai={status:"loading",result:null,err:"",applied:{}}; render();
  const prompt=AI_RULES+"\n\nDADOS DO USUÁRIO:\n"+planSnapshot()+`

Analise a semana e responda SOMENTE com um JSON neste formato:
{"resumo":"2 a 3 frases sobre como está a semana","umaCoisa":{"texto":"sugestão de Única Coisa da semana","porque":"1 frase"},"equilibrio":[{"papel":"nome exato do papel","nivel":"ok|atencao|abandonado","nota":"1 frase"}],"agendarPedras":[{"metaId":"id exato da pedra grande","data":"AAAA-MM-DD","hora":"HH:MM","duracao":90,"motivo":"1 frase"}],"mover":[{"taskId":"id exato da lista","data":"AAAA-MM-DD dentro da semana","hora":"HH:MM","motivo":"1 frase"}],"novas":[{"titulo":"...","papel":"nome exato do papel","data":"AAAA-MM-DD","hora":"HH:MM","duracao":30,"motivo":"1 frase"}],"dicas":["até 3 dicas curtas"]}
Em "agendarPedras", proponha um bloco para cada pedra grande não feita e sem blocos agendados (no máximo 8), em dias de hoje em diante, sem conflitar com tarefas que já têm horário. No máximo 6 itens em "mover" e 4 em "novas". Só sugira mover tarefas não feitas e só para datas de hoje em diante.`;
  try{
    const res=await S.sample.json(prompt,{cache:false});
    if(!res||typeof res!=="object") throw {code:"invalid_json"};
    S.ai.status="done"; S.ai.result=res;
  }catch(e){
    S.ai.status="error";
    S.ai.err=({not_granted:STANDALONE?"A chave da API não foi aceita. Confira em Ajustes.":"Você não autorizou o assistente nesta página.",rate_limited:"Limite de uso atingido por agora. Tente de novo mais tarde.",invalid_json:"A resposta veio num formato inesperado. Tente de novo.",sampling_disabled:"O assistente não está disponível na sua conta.",session_expired:"Entre na sua conta de novo para usar o assistente."})[e&&e.code]||"Não consegui analisar agora. Tente de novo.";
    if(e&&(e.code==="not_granted"||e.code==="sampling_disabled")) S.sample=null;
  }
  render();
}
function renderAI(){
  let h='<div class="top"><div><div class="eyebrow">Covey + A Única Coisa</div><h1>Assistente</h1></div></div>';
  if(!S.sample) return h+(STANDALONE?'<div class="panel empty"><p>Para usar o assistente, coloque sua chave da API da Anthropic em Ajustes.</p><button class="btn primary" data-act="go-ajustes">Abrir Ajustes</button></div>':'<div class="panel empty"><p>O assistente precisa da sua permissão para usar o Claude nesta página. Abra o app pelo Claude (no computador ou celular) e permita quando for perguntado.</p></div>');
  h+='<section class="panel"><div class="panel-head"><h2>Reorganizar esta semana</h2><button class="btn primary" data-act="ai"'+(S.ai.status==="loading"?" disabled":"")+'>'+(S.ai.result?"Analisar de novo":"Analisar minha semana")+'</button></div><p class="muted small" style="margin:0">Primeiro encaixo as pedras grandes que ainda estão fora da agenda. Também olho suas metas do ano e do mês, suas tarefas, os quadrantes e as viagens. Depois sugiro a Única Coisa, mostro quais papéis estão esquecidos e proponho onde encaixar cada tarefa. Você aplica só o que quiser.</p></section>';
  if(S.ai.status==="loading") h+='<div class="panel thinking"><span class="spin"></span>Analisando seus papéis e sua semana… isso leva até um minuto.</div>';
  if(S.ai.status==="error") h+='<div class="banner"><span><b>Não deu certo.</b> '+esc(S.ai.err)+'</span></div>';
  const r=S.ai.result; if(S.ai.status==="done"&&r){
    const ap=S.ai.applied;
    h+='<div class="ai-out">';
    if(r.resumo) h+='<div class="ai-card"><h3>Diagnóstico</h3><p style="margin:0">'+esc(r.resumo)+'</p></div>';
    if(r.umaCoisa?.texto) h+='<div class="ai-card"><h3>Única Coisa sugerida</h3><div class="sug"><div class="t"><b>'+esc(r.umaCoisa.texto)+'</b><div class="small muted">'+esc(r.umaCoisa.porque||"")+'</div></div><button class="btn sm" data-ai-one'+(ap.one?" disabled":"")+'>'+(ap.one?"Definida":"Usar")+'</button></div></div>';
    if(Array.isArray(r.equilibrio)&&r.equilibrio.length) h+='<div class="ai-card"><h3>Equilíbrio dos papéis</h3>'+r.equilibrio.map(x=>'<div class="sug"><div class="t"><span class="lvl '+esc(["ok","atencao","abandonado"].includes(x.nivel)?x.nivel:"atencao")+'">'+esc(({ok:"Em dia",atencao:"Atenção",abandonado:"Esquecido"})[x.nivel]||x.nivel)+'</span> <b>'+esc(x.papel)+'</b><div class="small muted">'+esc(x.nota)+'</div></div></div>').join("")+'</div>';
    const pr=(Array.isArray(r.agendarPedras)?r.agendarPedras:[]).filter(p=>wmeta(String(p.metaId)));
    if(pr.length) h+='<div class="ai-card"><h3>Encaixar pedras grandes</h3>'+pr.map((p,i)=>{const m=wmeta(String(p.metaId));const d=/^\d{4}-\d{2}-\d{2}$/.test(p.data)?parse(p.data):null;return '<div class="sug"><div class="t"><b>'+esc(m.title)+'</b><div class="small muted">'+(d?DOWL[(d.getDay()+6)%7]+" "+fmtD(d):"")+(p.hora?' às <span class="mono">'+esc(p.hora)+'</span>':"")+' · '+(+p.duracao||90)+' min. '+esc(p.motivo||"")+'</div></div><button class="btn sm" data-ai-pr="'+i+'"'+(ap["pr"+i]?" disabled":"")+'>'+(ap["pr"+i]?"Agendada":"Agendar")+'</button></div>'}).join("")+(pr.length>1?'<div class="row" style="justify-content:flex-end"><button class="btn sm primary" data-ai-prall>Agendar todas</button></div>':"")+'</div>';
    const mv=(Array.isArray(r.mover)?r.mover:[]).filter(m=>S.week.tasks.some(t=>t.id===String(m.taskId)));
    if(mv.length) h+='<div class="ai-card"><h3>Reorganizar agenda</h3>'+mv.map((m,i)=>{const t=S.week.tasks.find(x=>x.id===String(m.taskId));const d=/^\d{4}-\d{2}-\d{2}$/.test(m.data)?parse(m.data):null;return '<div class="sug"><div class="t"><b>'+esc(t.title)+'</b><div class="small muted">→ '+(d?DOWL[(d.getDay()+6)%7]+" "+fmtD(d):"")+(m.hora?' às <span class="mono">'+esc(m.hora)+'</span>':"")+'. '+esc(m.motivo||"")+'</div></div><button class="btn sm" data-ai-mv="'+i+'"'+(ap["mv"+i]?" disabled":"")+'>'+(ap["mv"+i]?"Aplicado":"Aplicar")+'</button></div>'}).join("")+(mv.length>1?'<div class="row" style="justify-content:flex-end"><button class="btn sm primary" data-ai-mvall>Aplicar todas</button></div>':"")+'</div>';
    const nv=Array.isArray(r.novas)?r.novas:[];
    if(nv.length) h+='<div class="ai-card"><h3>Tarefas para incluir</h3>'+nv.map((n,i)=>{const d=/^\d{4}-\d{2}-\d{2}$/.test(n.data)?parse(n.data):null;return '<div class="sug"><div class="t"><b>'+esc(n.titulo)+'</b><div class="small muted">'+esc(n.papel||"")+(d?" · "+DOW[(d.getDay()+6)%7]+" "+fmtD(d):"")+(n.hora?' <span class="mono">'+esc(n.hora)+'</span>':"")+' · '+esc(n.motivo||"")+'</div></div><button class="btn sm" data-ai-nv="'+i+'"'+(ap["nv"+i]?" disabled":"")+'>'+(ap["nv"+i]?"Incluída":"Incluir")+'</button></div>'}).join("")+'</div>';
    if(Array.isArray(r.dicas)&&r.dicas.length) h+='<div class="ai-card"><h3>Dicas</h3>'+r.dicas.map(d=>'<div class="sug"><div class="t">'+esc(d)+'</div></div>').join("")+'</div>';
    h+='</div>';
  }
  return h;
}
function inWeek(ds){ const days=weekDates(); return /^\d{4}-\d{2}-\d{2}$/.test(ds)&&ds>=ymd(days[0])&&ds<=ymd(days[6]); }
function applyPedra(i){ if(S.ai.applied["pr"+i]) return; const pr=(S.ai.result.agendarPedras||[]).filter(p=>wmeta(String(p.metaId))); const p=pr[i]; if(!p) return; const m=wmeta(String(p.metaId)); S.week.tasks.push({id:uid(),title:m.title,date:inWeek(p.data)?p.data:(S.selDay||TODAY()),time:/^\d{2}:\d{2}$/.test(p.hora||"")?p.hora:"08:00",dur:+p.duracao||90,roleId:m.roleId,goalId:"",metaId:m.id,q:2,kind:"pedra",done:false,subs:[],foco:false}); S.ai.applied["pr"+i]=true; }
function applyMove(i){ const r=S.ai.result; const mv=(r.mover||[]).filter(m=>S.week.tasks.some(t=>t.id===String(m.taskId))); const m=mv[i]; if(!m) return; const t=S.week.tasks.find(x=>x.id===String(m.taskId)); if(!t) return; if(inWeek(m.data)) t.date=m.data; if(/^\d{2}:\d{2}$/.test(m.hora||"")) t.time=m.hora; S.ai.applied["mv"+i]=true; }
async function suggestGoals(roleId){
  const box=$("#sg-"+roleId); if(!box||!S.sample) return;
  const r=role(roleId); box.innerHTML='<div class="thinking small"><span class="spin"></span>Pensando…</div>';
  const Y=String(S.yearSel), ann=(S.plan.goals||[]).filter(g=>g.roleId===roleId&&g.level==="ano"&&g.period===Y).map(g=>g.title), mon=(S.plan.goals||[]).filter(g=>g.roleId===roleId&&g.level==="mes"&&g.period===S.monthSel).map(g=>g.title), cur=(S.week?.metas||[]).filter(m=>m.roleId===roleId).map(m=>m.title);
  try{
    const out=await S.sample.json(AI_RULES+`\n\nPapel: ${r.name}\nMetas do ano: ${ann.join("; ")||"-"}\nMetas do mês: ${mon.join("; ")||"-"}\nMetas da semana já definidas: ${cur.join("; ")||"-"}\n\nAplique a Pergunta Foco e sugira até 3 metas para ESTA semana neste papel, concretas e verificáveis até domingo. Responda SOMENTE com um JSON: ["meta 1","meta 2"]`,{modelTier:"quick",cache:false});
    const list=(Array.isArray(out)?out:[]).map(String).slice(0,3);
    box.innerHTML=list.map(s=>'<div class="sug"><div class="t small">'+esc(s)+'</div><button class="btn sm" data-addsg="'+roleId+'" data-text="'+esc(s)+'">Adicionar</button></div>').join("")||'<span class="small muted">Sem sugestões agora.</span>';
  }catch(e){ box.innerHTML='<span class="small muted">'+(e&&e.code==="not_granted"?"Assistente não autorizado.":"Não consegui sugerir agora.")+'</span>'; }
}

/* ---------- quadro dos sonhos ---------- */
function sonhos(){ return S.plan&&Array.isArray(S.plan.sonhos)?S.plan.sonhos:DEFAULT_SONHOS; }
function sonhoRole(s){ return s.roleId?role(s.roleId):(S.plan?(S.plan.roles||[]).find(r=>r.name===s.papel):null); }
function renderBoard(){
  const list=sonhos(), col=!!S.boardCollapsed;
  let h='<section class="board" aria-label="Quadro dos sonhos"><div class="board-head"><span class="eyebrow">Quadro dos sonhos</span><div class="row"><button class="btn sm ghost" data-act="board-toggle">'+(col?"Mostrar":"Recolher")+'</button>'+(S.plan?'<button class="btn sm ghost" data-act="board-edit">Editar</button>':"")+'</div></div>';
  if(!col){
    if(!list.length) h+='<button class="board-empty" data-act="board-edit">Adicione imagens do que você quer conquistar</button>';
    else h+='<div class="board-strip">'+list.map(s=>{ const r=sonhoRole(s); const src=safeSrc(s.src); return '<figure class="dream" style="--rc:'+(r?rc(r.id):"transparent")+'">'+(src?'<img src="'+esc(src)+'" alt="'+esc(s.legenda||"Sonho")+'" loading="lazy">':"")+'<figcaption>'+esc(s.legenda||"")+(r?'<span>'+esc(r.name)+'</span>':"")+'</figcaption></figure>'; }).join("")+'</div>';
  }
  return h+'</section>';
}
async function resizeImage(file,max,q){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=url; });
    const sc=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
    const c=document.createElement("canvas"); c.width=Math.max(1,Math.round(img.naturalWidth*sc)); c.height=Math.max(1,Math.round(img.naturalHeight*sc));
    c.getContext("2d").drawImage(img,0,0,c.width,c.height);
    return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error("blob")),"image/jpeg",q));
  } finally { URL.revokeObjectURL(url); }
}
async function storeImage(file){
  if(S.assets){ const blob=await resizeImage(file,1600,0.85); const r=await S.assets.upload(blob); return r.url; }
  const blob=await resizeImage(file,900,0.72);
  return await new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(fr.result); fr.onerror=rej; fr.readAsDataURL(blob); });
}
function openBoard(){
  const list=clone(sonhos()).map(s=>Object.assign({},s,{roleId:s.roleId||(sonhoRole(s)?.id||"")}));
  const draw=()=>{ $("#b-list").innerHTML=list.map((s,i)=>'<div class="bitem"><img src="'+esc(safeSrc(s.src))+'" alt=""><div class="bfields"><input id="bl-'+i+'" data-bi="'+i+'" data-bf="legenda" value="'+esc(s.legenda||"")+'" placeholder="Legenda (ex.: Nossa casa)" aria-label="Legenda"><select id="br-'+i+'" data-bi="'+i+'" data-bf="roleId" aria-label="Papel">'+roleOptions(s.roleId,"Sem papel")+'</select></div><div class="bbtns"><button class="icon-btn" type="button" data-bup="'+i+'" aria-label="Mover para a esquerda"'+(i?"":" disabled")+'>‹</button><button class="icon-btn" type="button" data-bdel="'+i+'" aria-label="Remover imagem">'+ICON.x+'</button></div></div>').join("")||'<p class="small muted" style="margin:0">Nenhuma imagem ainda.</p>'; };
  openSheet('<h2>Quadro dos sonhos</h2><p class="small muted" style="margin:0">Imagens do que você quer conquistar. Ligue cada uma ao papel que ela representa.</p><div id="b-list" class="blist"></div><div class="row"><label class="btn" for="b-file">+ Adicionar imagens</label><input type="file" id="b-file" accept="image/*" multiple hidden><span id="b-status" class="small muted"></span></div><div class="actions"><span></span><div class="row"><button class="btn" type="button" id="b-cancel">Cancelar</button><button class="btn primary" type="button" id="b-save">Salvar</button></div></div>',sh=>{
    draw();
    const upd=e=>{ const i=e.target.dataset.bi; if(i!=null) list[+i][e.target.dataset.bf]=e.target.value; };
    sh.addEventListener("input",upd); sh.addEventListener("change",upd);
    $("#b-list").addEventListener("click",e=>{ const u=e.target.closest("[data-bup]"), d=e.target.closest("[data-bdel]");
      if(u){ const i=+u.dataset.bup; if(i>0){ [list[i-1],list[i]]=[list[i],list[i-1]]; draw(); } }
      if(d){ list.splice(+d.dataset.bdel,1); draw(); } });
    $("#b-file").addEventListener("change",async e=>{ const files=[...e.target.files]; e.target.value=""; const st=$("#b-status"); let bad=0;
      for(const f of files){ st.textContent="Preparando "+f.name+"…"; try{ const src=await storeImage(f); list.push({id:uid(),src,legenda:"",roleId:""}); draw(); }catch(err){ bad++; } }
      st.textContent=bad?("Não consegui usar "+bad+" imagem(ns). Tente JPG ou PNG."):""; });
    $("#b-cancel").onclick=closeSheet;
    $("#b-save").onclick=()=>{ S.plan.sonhos=list.map(s=>({id:s.id||uid(),src:s.src,legenda:String(s.legenda||"").trim(),roleId:s.roleId||""})); savePlan(); closeSheet(); render(); toast("Quadro dos sonhos salvo"); };
  });
}

/* ---------- app instalado: Google, assistente, ajustes ---------- */
const G={token:null,exp:0,client:null,ready:false,fileId:null,pushT:null,calT:null,calBusy:false,calWriting:false,status:"",_cb:null,_err:null};
const CAL="https://www.googleapis.com/calendar/v3/calendars/primary";
const G_SCOPES="https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/drive.appdata";
const hhmm=()=>{ const d=new Date(); return pad(d.getHours())+":"+pad(d.getMinutes()); };
function gLoad(){
  if(!GCFG().googleClientId) return;
  const s=document.createElement("script"); s.src="https://accounts.google.com/gsi/client"; s.async=true;
  s.onload=()=>{ try{ G.client=google.accounts.oauth2.initTokenClient({client_id:GCFG().googleClientId,scope:G_SCOPES,callback:r=>G._cb&&G._cb(r),error_callback:e=>G._err&&G._err(e)}); G.ready=true; render(); }catch(e){} };
  document.head.appendChild(s);
}
function gAuth(interactive){
  return new Promise((res,rej)=>{
    if(!G.ready) return rej(new Error("not_ready"));
    G._cb=r=>{ if(r&&r.access_token){ G.token=r.access_token; G.exp=Date.now()+((+r.expires_in||3600)-60)*1000; lsSet("_google","1"); res(); } else rej(r); };
    G._err=e=>rej(e);
    try{ G.client.requestAccessToken({prompt:interactive&&!lsGet("_google")?"consent":""}); }catch(e){ rej(e); }
  });
}
async function gFetch(url,opt){
  opt=opt||{};
  if(!G.token||Date.now()>G.exp){ G.token=null; render(); throw new Error("no_token"); }
  const r=await fetch(url,Object.assign({},opt,{headers:Object.assign({Authorization:"Bearer "+G.token},opt.headers||{})}));
  if(r.status===401){ G.token=null; render(); throw new Error("expired"); }
  return r;
}
function snapshotLocal(){
  const items={};
  try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k&&k.startsWith("bussola:")&&!k.startsWith("bussola:_")){ try{ items[k.slice(8)]=JSON.parse(localStorage.getItem(k)); }catch(e){} } } }catch(e){}
  return {app:"bussola",v:1,ts:+(lsGet("_ts")||0),items};
}
function applyRemote(remote){
  try{
    Object.keys(localStorage).filter(k=>k.startsWith("bussola:")&&!k.startsWith("bussola:_")).forEach(k=>localStorage.removeItem(k));
    Object.entries(remote.items||{}).forEach(([k,v])=>localStorage.setItem("bussola:"+k,JSON.stringify(v)));
    localStorage.setItem("bussola:_ts",String(remote.ts||Date.now()));
  }catch(e){}
  subscribePlan(); subscribeWeek();
}
/* O app e um PWA: os arquivos ficam guardados no aparelho. Para nao depender de
   o usuario adivinhar que ha versao nova, o app pergunta ao servidor (version.json,
   que nao e guardado em cache) e avisa numa faixa quando a versao mudou. */
async function doUpdate(){
  try{ if(navigator.serviceWorker){ const rs=await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r=>r.unregister())); } }catch(e){}
  try{ if(window.caches){ const ks=await caches.keys(); await Promise.all(ks.map(k=>caches.delete(k))); } }catch(e){}
  location.replace(location.pathname+"?atualizar="+Date.now());
}
function showUpdateBar(v){
  if(document.getElementById("updbar")) return;
  const d=document.createElement("div"); d.id="updbar"; d.className="updbar";
  d.innerHTML='<span>Nova versão da Bússola ('+esc(v)+'). A sua é a '+APP_VER+'.</span>';
  const b=document.createElement("button"); b.className="btn sm primary"; b.type="button"; b.textContent="Atualizar agora";
  b.onclick=()=>{ b.disabled=true; b.textContent="Atualizando…"; doUpdate(); };
  d.appendChild(b); document.body.appendChild(d);
}
async function checkUpdate(){
  if(!STANDALONE) return;
  try{ const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"}); if(!r.ok) return;
    const j=await r.json(); if(j&&j.v&&j.v!==APP_VER) showUpdateBar(j.v);
  }catch(e){}
}
function markLocalChange(){ lsSet("_ts",String(Date.now())); schedulePush(); if(!G.calWriting) scheduleCal(); }
async function driveFind(){
  const r=await gFetch("https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id,modifiedTime)&q="+encodeURIComponent("name='bussola.json'"));
  if(!r.ok) throw new Error("drive"); const j=await r.json(); return (j.files&&j.files[0])||null;
}
async function drivePull(){ const f=await driveFind(); if(!f){ G.fileId=null; return null; } G.fileId=f.id; const r=await gFetch("https://www.googleapis.com/drive/v3/files/"+f.id+"?alt=media"); if(!r.ok) throw new Error("drive"); return await r.json(); }
async function drivePush(){
  const body=JSON.stringify(snapshotLocal());
  if(!G.fileId){ const f=await driveFind(); G.fileId=f?f.id:null; }
  if(G.fileId){ const r=await gFetch("https://www.googleapis.com/upload/drive/v3/files/"+G.fileId+"?uploadType=media",{method:"PATCH",headers:{"Content-Type":"application/json"},body}); if(!r.ok) throw new Error("drive"); return; }
  const b="bussola"+uid(), meta=JSON.stringify({name:"bussola.json",parents:["appDataFolder"]});
  const mp="--"+b+"\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n"+meta+"\r\n--"+b+"\r\nContent-Type: application/json\r\n\r\n"+body+"\r\n--"+b+"--";
  const r=await gFetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id",{method:"POST",headers:{"Content-Type":"multipart/related; boundary="+b},body:mp});
  if(!r.ok) throw new Error("drive"); G.fileId=(await r.json()).id;
}
function schedulePush(){ if(!G.token) return; clearTimeout(G.pushT); G.pushT=setTimeout(()=>drivePush().then(()=>{ G.status="Sincronizado às "+hhmm(); setSave("Salvo e sincronizado"); }).catch(()=>setSave("Salvo neste aparelho. Falhou ao sincronizar.")),2500); }
async function syncNow(){
  G.status="Sincronizando…"; setSave(G.status);
  try{
    const remote=await drivePull(), local=snapshotLocal();
    if(remote&&remote.items&&(!lsGet("_synced")||(+remote.ts||0)>local.ts)){ applyRemote(remote); toast("Dados trazidos do seu Google Drive"); }
    else await drivePush();
    lsSet("_synced","1"); G.status="Sincronizado às "+hhmm();
  }catch(e){ G.status="Falhou ao sincronizar"; }
  setSave(G.status); render();
}
async function afterConnect(){ toast("Google conectado"); await syncNow(); await loadGoogleEvents().catch(()=>{}); scheduleCal(); render(); }
const GCOLOR={marido:"9",pai:"5",empresario:"3",diretor:"11",leigo:"6",homem:"10",outro:"8"};
function localISO(d){ return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())+"T"+pad(d.getHours())+":"+pad(d.getMinutes())+":00"; }
function taskEvent(t){
  const chain=chainFor(t), det=[];
  if(role(t.roleId)) det.push("Papel: "+role(t.roleId).name);
  if(t.metaId) det.push("Pedra grande da semana");
  if(chain.length) det.push("Contribui para: "+chain.join(" → "));
  if(t.subs&&t.subs.length) det.push("Subtarefas:\n"+t.subs.map(s=>(s.d?"☑ ":"☐ ")+s.t).join("\n"));
  det.push("Criado na Bússola");
  const tz=Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [h,m]=t.time.split(":").map(Number); const s=parse(t.date); s.setHours(h,m,0,0); const e=new Date(s.getTime()+(+t.dur||30)*60000);
  const ev={summary:(t.done?"✓ ":"")+t.title,description:det.join("\n"),status:"confirmed",start:{dateTime:localISO(s),timeZone:tz},end:{dateTime:localISO(e),timeZone:tz},reminders:{useDefault:false,overrides:t.done?[]:[{method:"popup",minutes:10}]},extendedProperties:{private:{bussolaId:t.id}}};
  const c=GCOLOR[role(t.roleId)?.color]; if(c) ev.colorId=c;
  return ev;
}
async function syncCalendar(force){
  if(!G.token||!S.week) return {n:0,fail:0};
  if(G.calBusy) return {n:0,fail:0}; G.calBusy=true;
  let n=0, fail=0, changed=false;
  try{
    for(const id of (S.week.gcalTrash||[]).slice()){ try{ const r=await gFetch(CAL+"/events/"+encodeURIComponent(id),{method:"DELETE"}); if(r.ok||r.status===404||r.status===410){ S.week.gcalTrash=S.week.gcalTrash.filter(x=>x!==id); changed=true; } }catch(e){ fail++; } }
    for(const t of S.week.tasks){
      if(t.gevId) continue; // ja existe no Google Agenda: nao criar outro nem sobrescrever o original
      if(!t.time){ if(t.gcalId){ try{ await gFetch(CAL+"/events/"+encodeURIComponent(t.gcalId),{method:"DELETE"}); t.gcalId=""; t.gsig=""; changed=true; }catch(e){ fail++; } } continue; }
      const body=JSON.stringify(taskEvent(t)), sig=hash(body);
      if(t.gcalId&&t.gsig===sig&&!force) continue;
      try{
        let r=null;
        if(t.gcalId){ r=await gFetch(CAL+"/events/"+encodeURIComponent(t.gcalId),{method:"PUT",headers:{"Content-Type":"application/json"},body}); if(r.status===404||r.status===410){ t.gcalId=""; r=null; } }
        if(!t.gcalId) r=await gFetch(CAL+"/events",{method:"POST",headers:{"Content-Type":"application/json"},body});
        if(!r||!r.ok) throw new Error("cal");
        const j=await r.json(); t.gcalId=j.id; t.gsig=sig; n++; changed=true;
      }catch(e){ fail++; if(!G.token) break; }
    }
  } finally {
    G.calBusy=false;
    if(changed){ G.calWriting=true; saveWeek(); G.calWriting=false; }
  }
  return {n,fail};
}
function scheduleCal(){ if(!G.token||lsGet("_autocal")==="0") return; clearTimeout(G.calT); G.calT=setTimeout(()=>syncCalendar(false).then(r=>{ if(r.n) setSave("Google Agenda atualizado às "+hhmm()); }).catch(()=>{}),4000); }
async function loadGoogleEvents(){
  if(!G.token) return;
  const d=weekDates(), wk=weekName();
  const r=await gFetch(CAL+"/events?singleEvents=true&orderBy=startTime&maxResults=250&timeMin="+encodeURIComponent(d[0].toISOString())+"&timeMax="+encodeURIComponent(addDays(d[0],7).toISOString()));
  if(!r.ok) return; const j=await r.json(); if(wk!==weekName()) return;
  S.gevents=(j.items||[]).filter(e=>e.status!=="cancelled"&&e.start&&!(e.extendedProperties&&e.extendedProperties.private&&e.extendedProperties.private.bussolaId)).map(e=>{
    const link=typeof e.htmlLink==="string"&&e.htmlLink.startsWith("https://")?e.htmlLink:"";
    if(e.start.dateTime){ const s=new Date(e.start.dateTime), en=new Date((e.end&&e.end.dateTime)||e.start.dateTime); return {id:e.id,title:e.summary||"(sem título)",date:ymd(s),time:pad(s.getHours())+":"+pad(s.getMinutes()),endTime:pad(en.getHours())+":"+pad(en.getMinutes()),mins:Math.max(0,Math.round((en-s)/60000)),link}; }
    return {id:e.id,title:e.summary||"(sem título)",date:e.start.date,time:"",endTime:"",mins:0,link};
  });
  render();
}
/* Compromissos do Google que ainda nao viraram tarefa da Bussola.
   Ao personalizar um evento nasce uma tarefa com t.gevId = id do evento,
   e o evento deixa de aparecer sozinho para nao duplicar na semana. */
function adoptedGIds(){ return new Set(((S.week&&S.week.tasks)||[]).filter(t=>t.gevId).map(t=>t.gevId)); }
function freeGEvents(){ const a=adoptedGIds(); return (S.gevents||[]).filter(e=>!a.has(e.id)); }
function adoptGEvent(id){
  const e=(S.gevents||[]).find(x=>x.id===id); if(!e) return;
  openTask({id:uid(),title:e.title,date:e.date,time:e.time||"",dur:e.mins||30,roleId:"",goalId:"",metaId:"",q:3,kind:"comum",done:false,subs:[],foco:false,gevId:e.id,gevLink:e.link||""},true);
}
function parseLoose(t){
  try{ return JSON.parse(t); }catch(e){}
  const m=t.match(/```(?:json)?\s*([\s\S]*?)```/); if(m){ try{ return JSON.parse(m[1]); }catch(e){} }
  const i=[t.indexOf("{"),t.indexOf("[")].filter(x=>x>=0), a=i.length?Math.min(...i):-1, b=Math.max(t.lastIndexOf("}"),t.lastIndexOf("]"));
  if(a>=0&&b>a){ try{ return JSON.parse(t.slice(a,b+1)); }catch(e){} }
  throw {code:"invalid_json",text:t};
}
function makeApiSample(key){
  const call=async(prompt,opts)=>{
    opts=opts||{}; const cfg=GCFG();
    let r;
    try{ r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"content-type":"application/json","x-api-key":key,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},body:JSON.stringify({model:opts.modelTier==="quick"?(cfg.anthropicQuickModel||"claude-haiku-5-5"):(cfg.anthropicModel||"claude-sonnet-5-5"),max_tokens:4000,messages:[{role:"user",content:prompt}]})}); }
    catch(e){ throw {code:"upstream_error"}; }
    if(r.status===401||r.status===403) throw {code:"not_granted"};
    if(r.status===429) throw {code:"rate_limited"};
    if(!r.ok) throw {code:"upstream_error"};
    const j=await r.json(); return (j.content||[]).filter(c=>c.type==="text").map(c=>c.text).join("");
  };
  const s=async(p,o)=>({text:await call(p,o),truncated:false});
  s.json=async(p,o)=>parseLoose(await call(p+"\n\nResponda apenas com o JSON, sem nenhum texto antes ou depois.",o));
  return s;
}
function setupStandalone(){
  S.downloads={save:async({filename,data})=>{ const blob=data instanceof Blob?data:new Blob([data]); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),3000); return {saved:true}; }};
  const k=lsGet("_apikey"); if(k) S.sample=makeApiSample(k);
  gLoad();
  window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); S.installEvt=e; if(S.view==="ajustes") render(); });
  if("serviceWorker" in navigator&&location.protocol!=="file:") navigator.serviceWorker.register("sw.js").catch(()=>{});
  checkUpdate();
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden) checkUpdate(); });
}
function renderSettings(){
  const cfg=GCFG(), hasKey=!!lsGet("_apikey");
  let h='<div class="top"><div><div class="eyebrow">Aplicativo</div><h1>Ajustes</h1></div></div>';
  h+='<section class="panel"><div class="panel-head"><h2>Google Agenda e sincronização</h2></div>';
  if(!cfg.googleClientId) h+='<p class="small muted" style="margin:0">Falta o ID do Google no arquivo config.js. O passo a passo está no README (passo 3).</p>';
  else if(!G.ready) h+='<p class="small muted" style="margin:0">Carregando o Google…</p>';
  else if(!G.token) h+='<p class="small muted" style="margin:0 0 10px">Ao conectar, as tarefas com horário vão para o seu Google Agenda com lembrete 10 minutos antes, seus compromissos aparecem dentro da semana e seus dados ficam guardados no seu Google Drive, para usar no celular e no computador.</p><button class="btn primary" data-act="g-connect">'+(lsGet("_google")?"Reconectar Google":"Conectar Google")+'</button>';
  else h+='<p class="small" style="margin:0 0 10px">Conectado. '+esc(G.status||"")+'</p><div class="row"><button class="btn" data-act="g-sync">Sincronizar dados agora</button><button class="btn" data-act="g-cal">Enviar semana ao Google Agenda</button><button class="btn ghost" data-act="g-out">Desconectar</button></div><label class="chk" style="margin-top:12px"><input type="checkbox" id="autocal"'+(lsGet("_autocal")!=="0"?" checked":"")+'><span>Mandar as mudanças da semana para o Google Agenda sozinho</span></label>';
  h+='</section>';
  h+='<section class="panel"><div class="panel-head"><h2>Assistente</h2><span class="small muted">'+(hasKey?"Chave salva":"Sem chave")+'</span></div><p class="small muted" style="margin:0 0 10px">O assistente usa a API da Anthropic com a sua chave (console.anthropic.com). Ela fica guardada só neste aparelho.</p><form class="addline" id="keyform"><input id="apikey" type="password" autocomplete="off" placeholder="'+(hasKey?"Trocar chave":"sk-ant-…")+'" aria-label="Chave da API da Anthropic"><button class="btn sm" type="submit">Salvar</button>'+(hasKey?'<button class="btn sm ghost" type="button" data-act="key-del">Remover</button>':"")+'</form></section>';
  h+='<section class="panel"><div class="panel-head"><h2>Instalar no celular</h2></div><p class="small muted" style="margin:0">Android, no Chrome: menu ⋮ e depois "Instalar app". iPhone, no Safari: botão Compartilhar e depois "Adicionar à Tela de Início".</p>'+(S.installEvt?'<button class="btn primary" data-act="install" style="margin-top:10px">Instalar agora</button>':"")+'</section>';
  h+='<section class="panel"><div class="panel-head"><h2>Versão do app</h2></div><p class="small muted" style="margin:0 0 10px">Você está com a versão <b>'+APP_VER+'</b>. Se uma novidade não apareceu, busque a atualização: o app recarrega e baixa os arquivos novos.</p><div id="updwrap"><button class="btn" data-act="app-update">Buscar atualização</button></div></section>';
  h+='<section class="panel"><div class="panel-head"><h2>Backup</h2></div><p class="small muted" style="margin:0 0 10px">Um arquivo com tudo: papéis, metas, rotinas, viagens, semanas e o quadro dos sonhos.</p><div class="row"><button class="btn" data-act="backup">Baixar backup</button><label class="btn" for="restore">Restaurar backup</label><input type="file" id="restore" accept="application/json,.json" hidden></div></section>';
  return h;
}

/* ---------- eventos ---------- */
const V=$("#view");
V.addEventListener("click",e=>{
  const a=e.target.closest("[data-act]");
  if(a){ const k=a.dataset.act;
    if(k==="seed"){ const {plan,wk}=notionTemplate(); S.plan=plan; savePlan(); S.week=Object.assign(S.week||EMPTY_WEEK(),{metas:wk.metas}); S.week.gen=false; S.week.tasks=S.week.tasks||[]; ensureGenerated(); saveWeek(); render(); toast("Seu plano foi carregado"); return; }
    if(k==="blank"){ S.plan=EMPTY_PLAN(); S.plan.roles=NOTION_ROLES.map(([name,color])=>({id:uid(),name,color})); savePlan(); render(); return; }
    if(k==="wprev") return moveWeek(-1); if(k==="wnext") return moveWeek(1); if(k==="wnow") return moveWeek(0); if(k==="wplannext") return gotoWeek(1); if(k==="wmove") return openMoveWeek();
    if(k==="regen"){ const n=genFor(S.week); S.week.gen=true; saveWeek(); render(); toast(n?n+" rotina(s) adicionada(s)":"As rotinas já estão todas nesta semana"); return; }
    if(k==="ics"){ exportICS(); return; }
    if(k==="addrole") return openRole(null);
    if(k==="newrec") return openRec(null);
    if(k==="copyyear"){ const Y=String(S.yearSel), P=String(S.yearSel-1); (S.plan.goals||[]).filter(g=>g.level==="ano"&&g.period===P).forEach(g=>S.plan.goals.push(Object.assign(clone(g),{id:uid(),period:Y,done:false}))); savePlan(); render(); toast("Metas trazidas. Revise cada uma."); return; }
    if(k==="ai") return runAI();
    if(k==="reset1"){ $("#resetwrap").innerHTML='<span class="confirm">Tem certeza? Isso apaga tudo. <button class="btn sm" data-act="reset2" style="color:var(--bad)">Sim, apagar tudo</button><button class="btn sm ghost" data-act="reset0">Cancelar</button></span>'; return; }
    if(k==="reset0"){ render(); return; }
    if(k==="fixroles"){ S.plan.roles=(S.plan.roles||[]).filter(r=>!(GENERIC_ROLES.includes(r.name)&&!roleUsed(r.id))); NOTION_ROLES.forEach(([n,c])=>{ if(!S.plan.roles.some(r=>r.name===n)) S.plan.roles.push({id:uid(),name:n,color:c}); }); const ord=NOTION_ROLES.map(x=>x[0]); S.plan.roles.sort((a,b)=>{const i=ord.indexOf(a.name),j=ord.indexOf(b.name);return (i<0?99:i)-(j<0?99:j);}); savePlan(); render(); toast("Papéis do Notion aplicados"); return; }
    if(k==="reset2"){ a.disabled=true; return resetAll(); }
    if(k==="days-toggle"){ lsSet("_ui-daysall",lsGet("_ui-daysall")==="0"?"1":"0"); render(); return; }
    if(k==="board-toggle"){ S.boardCollapsed=!S.boardCollapsed; lsSet("_ui-board",S.boardCollapsed?"1":"0"); render(); return; }
    if(k==="board-edit"){ if(S.plan) openBoard(); return; }
    if(k==="go-ajustes"){ S.view="ajustes"; try{location.hash="ajustes"}catch(_){} render(); return; }
    if(k==="g-connect"){ a.disabled=true; gAuth(true).then(afterConnect).catch(()=>{ toast("Não foi possível conectar ao Google."); render(); }); return; }
    if(k==="g-sync"){ syncNow().then(()=>loadGoogleEvents()).catch(()=>{}); return; }
    if(k==="g-cal"){ a.disabled=true; syncCalendar(true).then(r=>{ toast(r.fail?("Enviadas "+r.n+", "+r.fail+" com erro"):(r.n?r.n+" tarefa(s) no Google Agenda":"Nenhuma tarefa com horário nesta semana")); render(); }).catch(()=>{ toast("Não foi possível falar com o Google Agenda."); render(); }); return; }
    if(k==="g-out"){ try{ google.accounts.oauth2.revoke(G.token,()=>{}); }catch(e){} G.token=null; S.gevents=[]; lsDel("_google"); render(); toast("Google desconectado"); return; }
    if(k==="key-del"){ lsDel("_apikey"); S.sample=null; render(); toast("Chave removida"); return; }
    if(k==="install"){ if(S.installEvt){ S.installEvt.prompt(); S.installEvt=null; } return; }
    if(k==="app-update"){ a.disabled=true; $("#updwrap").innerHTML='<span class="small muted">Buscando a versão nova…</span>'; doUpdate(); return; }
    if(k==="backup"){ if(S.downloads) S.downloads.save({filename:"bussola-backup-"+TODAY()+".json",data:new Blob([JSON.stringify(snapshotLocal())],{type:"application/json"})}).catch(()=>{}); return; }
  }
  const b=e.target.closest("button,[data-task],[data-gev]"); if(!b) return;
  const d=b.dataset;
  if(d.schedule){ const m=wmeta(d.schedule); if(!m) return; const dl=weekDates().map(ymd), today=TODAY(); const ds=S.selDay&&S.selDay>=today?S.selDay:(dl.includes(today)?today:dl[0]); return openTask({id:uid(),title:m.title,date:ds,time:"08:00",dur:90,roleId:m.roleId,goalId:"",metaId:m.id,q:2,kind:"pedra",done:false,subs:[],foco:false},true); }
  if(d.gev){ return adoptGEvent(d.gev); }
  if(d.newtask){ return openTask({id:uid(),title:"",date:d.newtask,time:"",dur:30,roleId:"",goalId:"",metaId:"",q:2,kind:"comum",done:false,subs:[],foco:false},true); }
  if(d.task && !e.target.matches("input")){ const t=S.week.tasks.find(x=>x.id===d.task); if(t) openTask(t,false); return; }
  if(d.sel){ S.selDay=d.sel; render(); return; }
  if(d.delmeta){ e.preventDefault(); S.week.metas=S.week.metas.filter(m=>m.id!==d.delmeta); S.week.tasks.forEach(t=>{ if(t.metaId===d.delmeta) t.metaId=""; }); saveWeek(); render(); return; }
  if(d.year){ S.yearSel=+d.year; render(); return; }
  if(d.month){ S.monthSel=d.month; render(); return; }
  if(d.gdel){ S.plan.goals=S.plan.goals.filter(g=>g.id!==d.gdel); savePlan(); render(); return; }
  if(d.editrole){ return openRole(role(d.editrole)); }
  if(d.editrec){ return openRec((S.plan.recorrentes||[]).find(r=>r.id===d.editrec)); }
  if(d.deltrip){ S.plan.viagens=S.plan.viagens.filter(v=>v.id!==d.deltrip); savePlan(); reapplyWeekForTrips(); render(); toast("Viagem removida e semana reajustada"); return; }
  if(d.suggest){ return suggestGoals(d.suggest); }
  if(d.addsg){ S.week.metas.push({id:uid(),roleId:d.addsg,title:d.text,parentId:$("#gwp-"+d.addsg)?.value||"",done:false}); saveWeek(); b.disabled=true; b.textContent="Adicionada"; return; }
  if("aiOne" in d){ S.week.umaCoisa=S.ai.result.umaCoisa.texto; S.ai.applied.one=true; saveWeek(); render(); return; }
  if(d.aiPr!=null){ applyPedra(+d.aiPr); saveWeek(); render(); toast("Pedra grande agendada"); return; }
  if("aiPrall" in d){ (S.ai.result.agendarPedras||[]).filter(p=>wmeta(String(p.metaId))).forEach((_,i)=>applyPedra(i)); saveWeek(); render(); toast("Pedras grandes na agenda"); return; }
  if(d.aiMv!=null){ applyMove(+d.aiMv); saveWeek(); render(); toast("Tarefa movida"); return; }
  if("aiMvall" in d){ (S.ai.result.mover||[]).forEach((_,i)=>applyMove(i)); saveWeek(); render(); toast("Agenda reorganizada"); return; }
  if(d.aiNv!=null){ const n=S.ai.result.novas[+d.aiNv]; const r=(S.plan.roles||[]).find(x=>x.name.toLowerCase()===String(n.papel||"").toLowerCase()); S.week.tasks.push({id:uid(),title:String(n.titulo||"Nova tarefa"),date:inWeek(n.data)?n.data:S.selDay||TODAY(),time:/^\d{2}:\d{2}$/.test(n.hora||"")?n.hora:"",dur:+n.duracao||30,roleId:r?.id||"",goalId:"",metaId:"",q:2,kind:"comum",done:false,subs:[],foco:false}); S.ai.applied["nv"+d.aiNv]=true; saveWeek(); render(); toast("Tarefa incluída"); return; }
});
V.addEventListener("change",e=>{
  const t=e.target, d=t.dataset;
  if(d.done){ const x=S.week.tasks.find(y=>y.id===d.done); if(x){ x.done=t.checked; saveWeek(); render(); } return; }
  if(d.meta){ const m=S.week.metas.find(y=>y.id===d.meta); if(m){ m.done=t.checked; saveWeek(); render(); } return; }
  if(d.gdone){ const g=goal(d.gdone); if(g){ g.done=t.checked; savePlan(); render(); } return; }
  if(t.id==="autocal"){ lsSet("_autocal",t.checked?"1":"0"); if(t.checked) scheduleCal(); return; }
  if(t.id==="restore"){ const f=t.files&&t.files[0]; t.value=""; if(!f) return; f.text().then(txt=>{ const j=JSON.parse(txt); if(!j||typeof j.items!=="object") throw 0; j.ts=Date.now(); applyRemote(j); markLocalChange(); toast("Backup restaurado"); }).catch(()=>toast("Esse arquivo não é um backup da Bússola.")); return; }
  if(t.id==="weekpick"){ gotoWeek(+t.value||0); return; }
  if(t.id==="umaCoisa"){ S.week.umaCoisa=t.value.trim(); saveWeek(); return; }
  if(t.id==="revisao"){ S.week.revisao=t.value; saveWeek(); return; }
});
V.addEventListener("submit",e=>{
  e.preventDefault(); const f=e.target, d=f.dataset;
  if(d.addmeta){ const inp=f.querySelector("input"); const v=inp.value.trim(); if(!v) return; const ann=(S.plan.goals||[]).find(g=>g.roleId===d.addmeta&&g.level==="mes"&&g.period===monthKey(S.monday))||(S.plan.goals||[]).find(g=>g.roleId===d.addmeta&&g.level==="ano"&&g.period===String(S.monday.getFullYear())); S.week.metas.push({id:uid(),roleId:d.addmeta,title:v,parentId:ann?.id||"",done:false}); saveWeek(); render(); const n=$("#am-"+d.addmeta); n&&n.focus(); return; }
  if(d.addgoal){ const rid=d.role; const isY=d.addgoal==="ano"; const v=$((isY?"#ga-":"#gm-")+rid).value.trim(); if(!v) return; S.plan.goals.push({id:uid(),roleId:rid,title:v,level:d.addgoal,period:isY?String(S.yearSel):S.monthSel,parentId:isY?"":($("#gmp-"+rid)?.value||""),done:false}); savePlan(); render(); return; }
  if(d.addwgoal){ const rid=d.addwgoal; const v=$("#gw-"+rid).value.trim(); if(!v||!S.week) return; S.week.metas.push({id:uid(),roleId:rid,title:v,parentId:$("#gwp-"+rid)?.value||"",done:false}); saveWeek(); render(); return; }
  if(f.id==="keyform"){ const v=$("#apikey").value.trim(); if(!v) return; lsSet("_apikey",v); S.sample=makeApiSample(v); toast("Chave salva neste aparelho"); render(); return; }
  if(f.id==="tripform"){ const s=$("#v-start").value, en=$("#v-end").value; if(!s||!en) return; S.plan.viagens.push({id:uid(),place:$("#v-place").value.trim(),start:s<=en?s:en,end:s<=en?en:s}); savePlan(); reapplyWeekForTrips(); render(); toast("Viagem salva. Rotinas desses dias adaptadas."); return; }
});
async function exportICS(){
  const data=icsWeek(), name="bussola-semana-"+isoWeek(S.monday)+".ics";
  if(S.downloads){ try{ await S.downloads.save({filename:name,data:new Blob([data],{type:"text/calendar"})}); toast("Arquivo salvo. Importe em Google Agenda › Configurações › Importar."); return; }catch(e){ if(e&&e.code==="cancelled") return; } }
  toast("Não foi possível salvar o arquivo aqui. Use o botão Google Agenda de cada tarefa.");
}

/* ---------- início ---------- */
(async function boot(){
  if(STANDALONE){ VIEWS.push(["ajustes","Ajustes"]); setupStandalone(); }
  S.boardCollapsed=lsGet("_ui-board")==="1";
  const h=location.hash.slice(1); if(VIEWS.some(v=>v[0]===h)) S.view=h;
  renderNav();
  $("#view").innerHTML='<div class="panel thinking"><span class="spin"></span>Abrindo seu plano…</div>';
  const C=window.claude;
  let db=null,user=null;
  if(C&&C.use){ try{ [db,user]=await Promise.all([C.use("db"),C.use("user")]); }catch(e){} C.use("sample").then(s=>{S.sample=s; if(S.plan) render();}).catch(()=>{}); C.use("downloads").then(d=>S.downloads=d).catch(()=>{}); C.use("assets").then(x=>S.assets=x).catch(()=>{}); }
  let id=null; if(user){ try{ id=await user.id(); }catch(e){} }
  if(db&&id){ S.db=db; S.uid=id; subscribePlan(); subscribeWeek(); }
  else { S.local=true; setSave("Salvando só neste navegador"); subscribePlan(); subscribeWeek(); }
})();
})();
