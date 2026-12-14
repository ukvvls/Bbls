import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownLeft, ArrowUpRight, Bell, Bot, ChartNoAxesCombined, CirclePlus, Coins, Home, Menu, Plus, Settings, ShieldCheck, Sparkles, Users, Wallet, X } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { isCloudConfigured, supabase } from "./lib/supabase";
import { currencies, formatMoney, type Currency } from "./lib/money";
import type { Transaction, Kind } from "./types";

const seed: Transaction[] = [
  {id:"1",title:"راتب / دخل",amount:18000,currency:"EGP",kind:"income",category:"دخل",date:new Date().toISOString().slice(0,10),member:"أنا"},
  {id:"2",title:"مشتريات المنزل",amount:1250,currency:"EGP",kind:"expense",category:"المنزل",date:new Date().toISOString().slice(0,10),member:"أنا"},
  {id:"3",title:"مواصلات",amount:180,currency:"EGP",kind:"expense",category:"مواصلات",date:new Date().toISOString().slice(0,10),member:"فرد العائلة"},
];
const categories = ["الطعام","المنزل","مواصلات","التسوق","الصحة","تعليم","ترفيه","فواتير","دخل","أخرى"];
type Tab = "overview"|"transactions"|"budgets"|"analytics"|"family"|"assistant";
export default function App() {
  const [tab,setTab] = useState<Tab>("overview");
  const [transactions,setTransactions] = useState<Transaction[]>(() => {
    try { const v=localStorage.getItem("vault-transactions"); return v ? JSON.parse(v) : seed; } catch { return seed; }
  });
  const [base,setBase] = useState<Currency>(() => (localStorage.getItem("vault-currency") as Currency) || "EGP");
  const [showAdd,setShowAdd] = useState(false);
  const [notice,setNotice] = useState("");
  const [form,setForm] = useState({title:"",amount:"",currency:base,kind:"expense" as Kind,category:"الطعام",member:"أنا",date:new Date().toISOString().slice(0,10)});
  const [budget,setBudget] = useState("10000");
  const [familyName,setFamilyName] = useState("عائلتي");
  const [question,setQuestion] = useState("");
  useEffect(()=>{ localStorage.setItem("vault-transactions",JSON.stringify(transactions)); },[transactions]);
  useEffect(()=>{ localStorage.setItem("vault-currency",base); },[base]);

  const totals = useMemo(()=>{
    const income=transactions.filter(t=>t.kind==="income" && t.currency===base).reduce((s,t)=>s+t.amount,0);
    const expense=transactions.filter(t=>t.kind==="expense" && t.currency===base).reduce((s,t)=>s+t.amount,0);
    return {income,expense,balance:income-expense};
  },[transactions,base]);
  const spent = totals.expense;
  const budgetNum = Math.max(0,Number(budget)||0);
  const percent = budgetNum ? Math.min(100,spent/budgetNum*100) : 0;

  function addTransaction(e:React.FormEvent) {
    e.preventDefault();
    const amount=Number(form.amount);
    if(!form.title.trim() || !Number.isFinite(amount) || amount<=0) { setNotice("أدخل وصفاً ومبلغاً صحيحاً."); return; }
    const item:Transaction={...form,id:crypto.randomUUID(),amount};
    setTransactions(prev=>[item,...prev]);
    setShowAdd(false); setForm({...form,title:"",amount:""}); setNotice("تمت إضافة المعاملة على هذا الجهاز.");
  }
  function removeTransaction(id:string){setTransactions(prev=>prev.filter(t=>t.id!==id));}
  const nav=[
    {id:"overview" as Tab,label:"الرئيسية",icon:Home},{id:"transactions" as Tab,label:"المعاملات",icon:Activity},
    {id:"budgets" as Tab,label:"الميزانيات",icon:Wallet},{id:"analytics" as Tab,label:"التحليلات",icon:ChartNoAxesCombined},
    {id:"family" as Tab,label:"العائلة",icon:Users},{id:"assistant" as Tab,label:"المساعد",icon:Bot}
  ];
  const chartData=[{day:"1",value:0},{day:"5",value:spent*.18},{day:"10",value:spent*.32},{day:"15",value:spent*.48},{day:"20",value:spent*.62},{day:"25",value:spent*.82},{day:"30",value:spent}];
  const title=nav.find(n=>n.id===tab)?.label || "VAULT";

  return <div className="app-shell">
    <aside className="sidebar glass">
      <div className="brand"><div className="brand-mark"><Wallet size={22}/></div><div><b>VAULT</b><small>FINANCE SPACE</small></div></div>
      <div className="workspace"><span className="status-dot"/><span>المساحة المالية</span><span className="workspace-tag">FAMILY</span></div>
      <nav>{nav.map(n=><button key={n.id} className={tab===n.id?"nav-item active":"nav-item"} onClick={()=>setTab(n.id)}><n.icon size={18}/><span>{n.label}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="secure"><ShieldCheck size={17}/><span>بياناتك محمية</span></div><button className="nav-item"><Settings size={18}/>الإعدادات</button></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">مساحتك المالية · {new Date().toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long"})}</div><h1>{tab==="overview"?"نظرة عامة":title}</h1></div>
        <div className="top-actions"><select value={base} onChange={e=>setBase(e.target.value as Currency)} aria-label="العملة الأساسية">{currencies.map(c=><option key={c}>{c}</option>)}</select><button className="icon-btn" onClick={()=>setNotice("لا توجد تنبيهات جديدة.")}><Bell size={19}/></button><div className="avatar">V</div></div>
      </header>
      {!isCloudConfigured && <div className="cloud-warning">وضع تجريبي محلي: اربط Supabase لتفعيل الحسابات والمزامنة السحابية.</div>}
      {notice && <div className="toast" onClick={()=>setNotice("")}>{notice}<X size={14}/></div>}
      {tab==="overview" && <>
        <section className="hero-card glass">
          <div className="hero-glow"/>
          <div className="hero-content"><div className="card-label"><span className="live-dot"/> إجمالي الرصيد التقديري</div><div className="balance">{formatMoney(totals.balance,base)}</div><div className="hero-sub">صافي الدخل ناقص المصروفات المسجلة بعملة {base}</div>
            <div className="hero-actions"><button className="primary-btn" onClick={()=>{setForm(f=>({...f,kind:"expense",currency:base}));setShowAdd(true)}}><Plus size={17}/> إضافة مصروف</button><button className="secondary-btn" onClick={()=>{setForm(f=>({...f,kind:"income",currency:base}));setShowAdd(true)}}><ArrowDownLeft size={17}/> إضافة دخل</button></div>
          </div><div className="hero-orb"><Coins size={42}/></div>
        </section>
        <section className="stat-grid">
          <Stat label="إجمالي الدخل المسجل" value={formatMoney(totals.income,base)} icon={<ArrowDownLeft/>} tone="green" hint="حسب العملة المختارة"/>
          <Stat label="إجمالي المصروفات" value={formatMoney(totals.expense,base)} icon={<ArrowUpRight/>} tone="rose" hint="حسب العملة المختارة"/>
          <Stat label="الميزانية الشهرية" value={formatMoney(budgetNum,base)} icon={<Wallet/>} tone="blue" hint="الحد الذي حددته"/>
        </section>
        <section className="content-grid">
          <div className="panel glass"><div className="panel-head"><div><h2>حركة المصروفات</h2><p>عرض توضيحي للفترة الحالية</p></div><span className="subtle-pill">هذا الشهر</span></div>
            <div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="fillVault" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#65e4c0" stopOpacity={.32}/><stop offset="100%" stopColor="#65e4c0" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#ffffff10" vertical={false}/><XAxis dataKey="day" stroke="#718096" tickLine={false} axisLine={false}/><YAxis hide/><Tooltip contentStyle={{background:"#111b2a",border:"1px solid #ffffff20",borderRadius:12,color:"#fff"}}/><Area type="monotone" dataKey="value" stroke="#65e4c0" strokeWidth={2.5} fill="url(#fillVault)"/></AreaChart></ResponsiveContainer></div>
          </div>
          <div className="panel glass"><div className="panel-head"><div><h2>الميزانية الشهرية</h2><p>متابعة حدود الإنفاق</p></div><Wallet size={18}/></div><div className="budget-number">{formatMoney(spent,base)} <small>/ {formatMoney(budgetNum,base)}</small></div><div className="progress"><span style={{width:`${percent}%`}}/></div><div className="budget-foot"><span>{percent>=100?"تم تجاوز الحد":`استخدمت ${percent.toFixed(0)}%`}</span><span>{formatMoney(Math.max(0,budgetNum-spent),base)} متبقي</span></div>{percent>=80&&<div className="inline-alert">اقتربت من حد الميزانية. راجع مصروفاتك.</div>}<label className="field-label">تعديل حد الميزانية</label><input className="text-input" type="number" min="0" value={budget} onChange={e=>setBudget(e.target.value)}/></div>
        </section>
        <section className="panel glass"><div className="panel-head"><div><h2>أحدث المعاملات</h2><p>آخر ما تم تسجيله</p></div><button className="text-btn" onClick={()=>setTab("transactions")}>عرض الكل</button></div><Transactions rows={transactions.slice(0,4)} onDelete={removeTransaction}/></section>
      </>}
      {tab==="transactions" && <section className="panel glass"><div className="panel-head"><div><h2>كل المعاملات</h2><p>الدخل والمصروفات المسجلة</p></div><button className="primary-btn" onClick={()=>setShowAdd(true)}><CirclePlus size={17}/> معاملة جديدة</button></div><Transactions rows={transactions} onDelete={removeTransaction}/></section>}
      {tab==="budgets" && <section className="panel glass"><div className="panel-head"><div><h2>الميزانيات</h2><p>إدارة حدود الإنفاق</p></div></div><div className="budget-large"><div><span>الميزانية العامة</span><h2>{formatMoney(budgetNum,base)}</h2></div><div className="budget-ring">{percent.toFixed(0)}%</div></div><div className="progress"><span style={{width:`${percent}%`}}/></div><p className="muted">المصروف المسجل: {formatMoney(spent,base)}</p><p className="muted">الإصدار الأول يدعم حداً عاماً؛ الميزانيات حسب الفئات ستضاف في المرحلة التالية.</p></section>}
      {tab==="analytics" && <section className="panel glass"><div className="panel-head"><div><h2>التحليلات</h2><p>ملخص البيانات المتاحة حالياً</p></div></div><div className="stat-grid"><Stat label="عدد المعاملات" value={String(transactions.length)} icon={<Activity/>} tone="blue" hint="كل السجلات"/><Stat label="صافي الرصيد" value={formatMoney(totals.balance,base)} icon={<Coins/>} tone="green" hint="للعملة المختارة"/></div><h3>حسب التصنيف</h3>{categories.map(c=>{const sum=transactions.filter(t=>t.kind==="expense"&&t.category===c&&t.currency===base).reduce((s,t)=>s+t.amount,0);return sum>0?<div className="category-row" key={c}><span>{c}</span><b>{formatMoney(sum,base)}</b></div>:null})}</section>}
      {tab==="family" && <section className="panel glass"><div className="panel-head"><div><h2>المساحة العائلية</h2><p>إعداد أولي لإدارة ميزانية مشتركة</p></div><Users/></div><label className="field-label">اسم المساحة</label><input className="text-input" value={familyName} onChange={e=>setFamilyName(e.target.value)}/><div className="family-card"><div className="avatar">V</div><div><b>أنا</b><p>مالك المساحة · ملف محلي</p></div><span className="subtle-pill">نشط</span></div><div className="inline-alert">دعوات أفراد العائلة والصلاحيات المشتركة تتطلب تفعيل حسابات Supabase في إعداد النشر.</div></section>}
      {tab==="assistant" && <section className="panel glass assistant-panel"><div className="ai-icon"><Sparkles size={24}/></div><h2>مساعد VAULT المالي</h2><p className="muted">اسأل عن ملخص مصروفاتك المسجلة. هذه النسخة تعرض إجابات تحليلية محلية أولية؛ ربط نموذج AI يتطلب Edge Function آمنة.</p><div className="suggestions"><button onClick={()=>setQuestion("لخص وضعي المالي")}>لخص وضعي المالي</button><button onClick={()=>setQuestion("ما إجمالي مصروفاتي؟")}>ما إجمالي مصروفاتي؟</button></div><div className="ask-row"><input className="text-input" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="اكتب سؤالك المالي..."/><button className="primary-btn" onClick={()=>setNotice(`ملخص محلي: الدخل ${formatMoney(totals.income,base)}، المصروفات ${formatMoney(totals.expense,base)}، الصافي ${formatMoney(totals.balance,base)}. لا تعتبر هذه توصية مالية.`)}>اسأل</button></div></section>}
      <footer>VAULT v1.0 · بياناتك المالية تستحق عناية دقيقة</footer>
    </main>
    {showAdd && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowAdd(false)}}><form className="modal glass" onSubmit={addTransaction}><div className="modal-head"><div><h2>إضافة معاملة</h2><p>سجّل حركة مالية جديدة</p></div><button type="button" className="icon-btn" onClick={()=>setShowAdd(false)}><X/></button></div><div className="segmented"><button type="button" className={form.kind==="expense"?"selected":""} onClick={()=>setForm(f=>({...f,kind:"expense"}))}>مصروف</button><button type="button" className={form.kind==="income"?"selected":""} onClick={()=>setForm(f=>({...f,kind:"income"}))}>دخل</button></div><label className="field-label">الوصف</label><input className="text-input" required value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="مثلاً: مشتريات المنزل"/><div className="form-row"><div><label className="field-label">المبلغ</label><input className="text-input" type="number" min="0.01" step="0.01" required value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}/></div><div><label className="field-label">العملة</label><select className="text-input" value={form.currency} onChange={e=>setForm(f=>({...f,currency:e.target.value as Currency}))}>{currencies.map(c=><option key={c}>{c}</option>)}</select></div></div><div className="form-row"><div><label className="field-label">التصنيف</label><select className="text-input" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{categories.map(c=><option key={c}>{c}</option>)}</select></div><div><label className="field-label">الفرد</label><input className="text-input" value={form.member} onChange={e=>setForm(f=>({...f,member:e.target.value}))}/></div></div><label className="field-label">التاريخ</label><input className="text-input" type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/><button className="primary-btn submit-btn" type="submit">حفظ المعاملة</button></form></div>}
  </div>;
}
function Stat({label,value,icon,tone,hint}:{label:string,value:string,icon:React.ReactNode,tone:string,hint:string}){return <div className="stat-card glass"><div className={`stat-icon ${tone}`}>{icon}</div><span className="stat-label">{label}</span><b>{value}</b><small>{hint}</small></div>}
function Transactions({rows,onDelete}:{rows:Transaction[],onDelete:(id:string)=>void}){return <div className="transactions">{rows.length===0?<div className="empty">لا توجد معاملات بعد.</div>:rows.map(t=><div className="transaction" key={t.id}><div className={`transaction-icon ${t.kind}`} >{t.kind==="income"?<ArrowDownLeft/>:<ArrowUpRight/>}</div><div className="transaction-info"><b>{t.title}</b><small>{t.category} · {t.member} · {t.date}</small></div><strong className={t.kind}>{t.kind==="income"?"+":"−"}{formatMoney(t.amount,t.currency)}</strong><button className="delete-btn" title="حذف" onClick={()=>onDelete(t.id)}><X size={15}/></button></div>)}</div>}
