const crypto=require('crypto');
const SB=process.env.SUPABASE_URL,SK=process.env.SUPABASE_SERVICE_ROLE_KEY;
const sb=async(path,opt={})=>{const r=await fetch(SB+'/rest/v1'+path,{...opt,headers:{apikey:SK,Authorization:'Bearer '+SK,'Content-Type':'application/json',...(opt.headers||{})}});const t=await r.text();if(!r.ok)throw new Error(t.slice(0,200));try{return JSON.parse(t)}catch(e){return null}};
const tok=id=>crypto.createHmac('sha256',SK).update(String(id)).digest('hex').slice(0,24);
const GW=(process.env.PAY_CO_MZ_BASE_URL||'https://pay.co.mz/api/v1').replace(/\/$/,'');
const WALLET={mpesa:'56114',emola:'53990'};
const gw=(path,method,wallet,body,idem)=>fetch(GW+path,{method,headers:{Authorization:'Bearer '+process.env.PAY_CO_MZ_API_KEY,'X-Merchant-Id':'8013760415','X-Wallet-Id':wallet,'Content-Type':'application/json',...(idem?{'Idempotency-Key':idem}:{})},body:body?JSON.stringify(body):undefined});
module.exports={sb,tok,gw,WALLET,SB,SK};
