"use client";
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { estimate } from "../lib/engine.ts";
const inr=(n:number)=>"₹"+n.toLocaleString("en-IN",{maximumFractionDigits:2});
export default function Results({r}:{r:ReturnType<typeof estimate>}) {
  const e=r.elasticity, s=r.service;
  return <div className="space-y-4">
    <section className="card"><h2>Use {s.model} on a {r.deployment.model.toLowerCase()} cloud</h2>
      <p>{s.why} Score {s.score}/100.</p><p>{r.deployment.why}</p>
      <p>Advantages: {s.pros}. Limits: {s.cons}. Alternative: {s.alternative}.</p></section>
    <section className="card overflow-x-auto"><h2>Monthly cost</h2>
      <table className="w-full text-sm text-right"><thead><tr>{["Option","Compute","Storage","Transfer","Total","Per user"].map(x=><th key={x} className="p-1">{x}</th>)}</tr></thead>
      <tbody>{Object.values(r.costs).map(c=><tr key={c.label} className={c.label===r.recommended?"bg-blue-100":""}>
        <td className="p-1 text-left">{c.label}<br/><small>{c.detail}{c.label===r.cheapest&&", cheapest"}{c.label===r.recommended&&", recommended"}</small></td>
        {[c.compute,c.storage,c.transfer,c.total].map((v,k)=><td key={k} className="p-1">{inr(v)}</td>)}
        <td>{c.perUser===null?"n/a":inr(c.perUser)}</td></tr>)}</tbody></table></section>
    <section className="card"><h2>24-hour elasticity, {e.instanceName}</h2>
      <p>Fixed: {e.fixedHours} instance-hours a day. Elastic: {e.elasticHours}. Saving {inr(e.monthlySaving)} a month. Fixed waste {e.fixedWastePct.toFixed(1)}%.</p>
      <p>SLA breach hours: {e.breachHours.length?e.breachHours.map(h=>h+":00").join(", "):"none"}</p>
      <div className="h-64"><ResponsiveContainer><LineChart data={e.hours}><XAxis dataKey="hour"/><YAxis allowDecimals={false}/><Tooltip/><Legend/>
        <Line dataKey="needed" stroke="#d97706"/><Line dataKey="available" stroke="#1d4ed8"/><Line dataKey="fixed" stroke="#64748b"/></LineChart></ResponsiveContainer></div>
      <p className="text-sm">Needed = ceil(requests/s ÷ (capacity × 0.7)), at least 1. Available = the smaller of this hour’s and last hour’s need.</p></section>
  </div>;
}
