const {sb,tok,gw,WALLET}=require('../lib/nx');const push=require('../lib/push');
const enc=encodeURIComponent,FAIL=['failed','cancelled','canceled','expired','rejected','declined'];
module.exports=async(req,res)=>{
  try{
    const {order_id,token}=req.query;
    if(!order_id||token!==tok(order_id))return res.status(403).json({status:'failed',message:'Pedido inválido.'});
    const [o]=await sb('/orders?select=*&id=eq.'+enc(order_id));
    if(!o)return res.status(404).json({status:'failed',message:'Pedido não encontrado.'});
    if(o.status==='pending'){
      const r=await gw('/charges/'+enc(o.gateway_id),'GET',WALLET[o.method]);
      const j=await r.json().catch(()=>({})),st=String((j.data&&j.data.status)||j.status||'').toLowerCase();
      if(st==='successful'){
        const upd=await sb('/orders?id=eq.'+enc(order_id)+'&status=eq.pending',{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({status:'paid',paid_at:new Date().toISOString()})});
        o.status='paid';if(upd&&upd.length)await push(o).catch(()=>{});
      }else if(FAIL.includes(st)){
        await sb('/orders?id=eq.'+enc(order_id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({status:'failed'})});
        return res.json({status:'failed',message:'Pagamento não confirmado.'});
      }
    }
    if(o.status==='paid'){
      const [p]=await sb('/products?select=title,settings&id=eq.'+enc(o.product_id)),[v]=await sb('/product_private?select=delivery&product_id=eq.'+enc(o.product_id));
      return res.json({status:'paid',order_id,title:p&&p.title,whatsapp:p&&p.settings&&p.settings.supportWa,access:(v&&v.delivery)||{}});
    }
    res.json({status:o.status==='failed'?'failed':'pending'});
  }catch(e){res.status(500).json({status:'pending'})}
};
