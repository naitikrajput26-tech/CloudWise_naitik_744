"use client";
import { useState } from "react";
import Results from "./results.tsx";
const T:Record<string,number[]>={ // users, avg, peak, storage, transfer (sample values)
  "College ERP":[2000,40,250,100,200],"Food Delivery":[5000,120,600,200,800],"E-commerce":[8000,150,700,500,1500],
  "Educational Platform":[3000,80,350,300,1000],"Hospital Management":[800,30,120,400,150],Custom:[100,10,50,20,50]};
const F=["users","avgRps","peakRps","storageGB","transferGB"];
const L=["Users","Average requests/s","Peak requests/s","Storage (GB)","Data out per month (GB)"];
const C=[["osControl","Needs OS-level control"],["onCampus","Data must stay on campus"],["readySoftware","Ready-made software is enough"],["sharedOrgs","Shared by several organisations"]];
export default function Page() {
  const [cat,setCat]=useState("College ERP");
  const [v,setV]=useState<string[]>(T["College ERP"].map(String));
  const [name,setName]=useState(""), [curve,setCurve]=useState(""), [msg,setMsg]=useState(""), [busy,setBusy]=useState(false);
  const [flags,setFlags]=useState<Record<string,boolean>>({});
  const [r,setR]=useState<any>(null);
  async function send(save:boolean) {
    setBusy(true); setMsg("");
    try {
      if (v.some(x=>x.trim()==="")) throw new Error("Fill in every number.");
      const body={name,category:cat,...Object.fromEntries(F.map((k,i)=>[k,Number(v[i])])),...flags,
        ...(curve.trim()&&{curve:curve.split(",").map(x=>x.trim()===""?null:Number(x))})};
      const res=await fetch(save?"/api/scenarios":"/api/estimate",{method:"POST",body:JSON.stringify(body)});
      const d=await res.json();
      if (!res.ok) throw new Error(d.error);
      if (save) setMsg(`Saved. Share link: ${location.origin}/scenario/${d.id}`); else setR(d);
    } catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  }
  return <main className="mx-auto max-w-4xl p-4 space-y-4">
    <header><h1 className="text-3xl font-bold text-blue-900">CloudWise</h1><p>Make Smarter Cloud Decisions. Optimize Every Rupee.</p></header>
    <section className="card grid gap-3 sm:grid-cols-2">
      <label>Application name<input value={name} onChange={e=>setName(e.target.value)}/></label>
      <label>Template<select value={cat} onChange={e=>{setCat(e.target.value);setV(T[e.target.value].map(String));setR(null)}}>{Object.keys(T).map(k=><option key={k}>{k}</option>)}</select></label>
      {L.map((l,i)=><label key={l}>{l}<input type="number" min="0" value={v[i]} onChange={e=>setV(v.map((x,j)=>j===i?e.target.value:x))}/></label>)}
      <label className="sm:col-span-2">Traffic curve: 24 comma-separated values (optional)<input value={curve} onChange={e=>setCurve(e.target.value)}/></label>
      {C.map(([k,l])=><label key={k}><input type="checkbox" className="!w-auto mr-2" onChange={e=>setFlags({...flags,[k]:e.target.checked})}/>{l}</label>)}
      <div className="flex gap-2 sm:col-span-2"><button disabled={busy} onClick={()=>send(false)}>Estimate cost</button><button disabled={busy} onClick={()=>send(true)}>Save scenario</button></div>
      {msg&&<p role="status" className="sm:col-span-2 break-all">{msg}</p>}
    </section>
    {r?<Results r={r}/>:<p>Enter your workload, then select Estimate cost.</p>}
  </main>;
}
