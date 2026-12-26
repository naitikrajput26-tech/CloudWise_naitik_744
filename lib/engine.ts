import { RATES as R } from "./config.ts";

export type Input = { name:string; category:string; users:number; avgRps:number; peakRps:number;
  storageGB:number; transferGB:number; osControl:boolean; onCampus:boolean;
  readySoftware:boolean; sharedOrgs:boolean; curve?:number[] };

export function parse(b:any): Input {
  if (!b || typeof b !== "object") throw new Error("Send a JSON object.");
  const num = (k:string) => { const v=b[k]; if (typeof v!=="number"||!Number.isFinite(v)||v<0) throw new Error(`${k} must be a number, 0 or more.`); return v; };
  const bool = (k:string) => { const v=b[k] ?? false; if (typeof v!=="boolean") throw new Error(`${k} must be true or false.`); return v; };
  if (typeof b.name!=="string"||!b.name.trim()) throw new Error("name is required.");
  const i:Input = { name:b.name.trim().slice(0,100), category:String(b.category ?? "Custom"),
    users:num("users"), avgRps:num("avgRps"), peakRps:num("peakRps"), storageGB:num("storageGB"), transferGB:num("transferGB"),
    osControl:bool("osControl"), onCampus:bool("onCampus"), readySoftware:bool("readySoftware"), sharedOrgs:bool("sharedOrgs") };
  if (!Number.isInteger(i.users)) throw new Error("users must be a whole number.");
  if (i.avgRps>i.peakRps) throw new Error("avgRps cannot exceed peakRps.");
  if (b.curve!==undefined) {
    if (!Array.isArray(b.curve)||b.curve.length!==24||b.curve.some((v:any)=>typeof v!=="number"||!Number.isFinite(v)||v<0))
      throw new Error("curve needs exactly 24 numbers, each 0 or more.");
    i.curve=b.curve;
  }
  return i;
}

const need = (rps:number, cap:number) => Math.max(R.minInstances, Math.ceil(rps/(cap*R.target) - 1e-9));

export function simulate(curve:number[], cap:number) {
  const needed = curve.map(r=>need(r,cap));
  // New instances serve from the next hour; scale-down is immediate. The day repeats.
  const available = needed.map((n,h)=>Math.min(n, needed[(h+23)%24]));
  const peak = Math.max(...needed), sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
  return { hours: curve.map((rps,h)=>({hour:h,rps,needed:needed[h],available:available[h],fixed:peak})),
    peak, elasticHours:sum(available), fixedHours:peak*24,
    fixedWastePct: 100*(1-sum(needed)/(peak*24)),
    breachHours: needed.map((n,h)=>available[h]<n?h:-1).filter(h=>h>=0) };
}

export function estimate(i:Input) {
  // Sample shape when no curve is given: peak from 10:00 to 16:59, average otherwise.
  const curve = i.curve ?? Array.from({length:24},(_,h)=>h>=10&&h<17?i.peakRps:i.avgRps);
  const peakRps = Math.max(i.peakRps, ...curve);
  const storage=i.storageGB*R.storagePerGB, transfer=i.transferGB*R.transferPerGB;
  const line=(label:string, compute:number, data=true, detail="")=>{ const s=data?storage:0,t=data?transfer:0, total=compute+s+t;
    return {label,compute,storage:s,transfer:t,total,perUser:i.users?total/i.users:null,detail}; };
  const vms = R.vms.map(v=>{ const sim=simulate(curve,v.cap), n=need(peakRps,v.cap);
    return {v,sim,n,od:sim.elasticHours*v.price*R.days,res:n*v.price*R.hours*(1-R.reservedDiscount)}; });
  const od = vms.reduce((a,b)=>b.od<a.od?b:a), res = vms.reduce((a,b)=>b.res<a.res?b:a);
  const paasSim = simulate(curve,R.paas.cap), units=need(peakRps,R.onPrem.cap);
  const costs = {
    iaas: line("On-demand IaaS", od.od, true, `${od.v.name} VM, up to ${od.sim.peak}`),
    reserved: line("Reserved IaaS", res.res, true, `${res.n} × ${res.v.name} VM`),
    paas: line("PaaS", paasSim.elasticHours*R.paas.price*R.days, true, `up to ${paasSim.peak} instances`),
    saas: line("SaaS", i.users*R.saasPerUser, false, `${i.users} users`),
    onPrem: line("On-premise", units*(R.onPrem.capex/R.onPrem.months+R.onPrem.upkeep), false, `${units} server(s)`),
  };
  const service = i.osControl ? {model:"IaaS",score:90,why:"You need control of the operating system, which only IaaS gives you.",pros:"Full control and customisation",cons:"You patch and manage the OS",alternative:"PaaS if OS control stops mattering"}
    : i.readySoftware ? {model:"SaaS",score:85,why:"Ready-made software meets the need, so there is nothing to build or host.",pros:"No development or operations",cons:"Least customisation; priced per user",alternative:"PaaS if you must build your own features"}
    : {model:"PaaS",score:80,why:"You are building your own app and do not need to manage the operating system.",pros:"Managed platform that scales",cons:"Less control over the environment",alternative:"IaaS for custom infrastructure"};
  const onPremCap = R.onPrem.cap*R.target;
  const deployment = i.onCampus ? (peakRps>onPremCap
      ? {model:"Hybrid",why:`Data stays on campus, but the ${peakRps} req/s peak exceeds one server's ${onPremCap} req/s target load, so the public cloud takes non-restricted overflow.`}
      : {model:"Private",why:"Data must stay on campus and one campus server can carry the peak."})
    : i.sharedOrgs ? {model:"Community",why:"Several organisations share the same requirements."}
    : {model:"Public",why:"No campus restriction or shared-organisation need."};
  const cheapest = Object.values(costs).reduce((a,b)=>b.total<a.total?b:a).label;
  const recommended = deployment.model==="Private" ? costs.onPrem.label
    : service.model==="SaaS" ? costs.saas.label : service.model==="PaaS" ? costs.paas.label
    : (costs.reserved.total<costs.iaas.total?costs.reserved:costs.iaas).label;
  const sim = service.model==="PaaS" ? paasSim : od.sim;
  const instanceName = service.model==="PaaS" ? "PaaS instances" : `IaaS ${od.v.name} VMs`;
  const instancePrice = service.model==="PaaS" ? R.paas.price : od.v.price;
  return { service, deployment, costs, cheapest, recommended,
    elasticity:{...sim, instanceName, monthlySaving:(sim.fixedHours-sim.elasticHours)*instancePrice*R.days} };
}
