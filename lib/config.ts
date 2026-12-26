// ABES Cloud rate card (fictional). The only place prices live.
export const RATES = {
  vms: [{name:"Small",price:4,cap:100},{name:"Medium",price:8,cap:200},{name:"Large",price:16,cap:400}],
  reservedDiscount: 0.4, paas: {price:6,cap:150}, saasPerUser: 150,
  onPrem: {capex:240000,months:36,upkeep:3000,cap:400},
  storagePerGB: 2, transferPerGB: 5, hours: 720, days: 30, target: 0.7, minInstances: 1,
};
