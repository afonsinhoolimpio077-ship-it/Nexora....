const {sb,tok,gw,WALLET}=require('../lib/nx');
const MIN={mpesa:10,emola:5},RX={mpesa:/^258(84|85)\d{7}$/,emola:/^258(86|87|88)\d{7}$/};
module.exports=async(req,res)=>{
  if(req.method!=='POST')return res.status(405).json({message:'Método inválido'});
  try{
    const b=typeof req.body==='string'?JSON.parse(req.body):(req.body||{});
    const {order_id,product_id,method,name,contact,whatsapp}=b;let email=b.email;
    if(!['mpesa','emola'].includes(method))return res.status(400).json({message:'Escolha M-Pesa ou e-Mola.'});
    if(!order_id||!product_id||!name||!RX[method].test(String(contact)))return res.status(400).json({message:method==='mpesa'?'Número M-Pesa inválido (84 ou 85).':'Número e-Mola inválido (86, 87 ou 88).'});
    const [p]=await sb('/products?select=id,owner_id,title,price_mzn,active&id=eq.'+encodeURIComponent(product_id));
    if(!p||p.active===false)return res.status(404).json({message:'Produto indisponível.'});
    let amount=+(+b.amount||+p.price_mzn).toFixed(2);
    if(!(amount>=+p.price_mzn*0.5))amount=+p.price_mzn; // valor nunca abaixo de 50% do preço real
    if(amount<MIN[method])return res.status(400).json({message:method==='mpesa'?'M-Pesa: valor mínimo 10 MZN.':'e-Mola: valor mínimo 5 MZN.'});
    const old=await sb('/orders?select=id,status&id=eq.'+encodeURIComponent(order_id));
    if(old&&old[0]&&old[0].status!=='failed')return res.status(202).json({order_id,token:tok(order_id),status:'pending'});
    if(!email)email='c'+contact+'@nexora.app';
    const r=await gw('/charges','POST',WALLET[method],{method,amount,customer_name:name,customer_contact:contact,customer_email:email},String(order_id));
    const j=await r.json().catch(()=>({}));
    if(![200,201,202].includes(r.status))return res.status(400).json({message:'O operador recusou o pagamento. Verifique o número e tente novamente.'});
    const gid=j.id||j.charge_id||(j.data&&j.data.id)||'';
    await sb('/orders?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:order_id,product_id,owner_id:p.owner_id,buyer_name:name,buyer_email:email,buyer_phone:contact,buyer_whatsapp:whatsapp||null,amount_mzn:amount,method,gateway_id:String(gid),status:'pending'})});
    res.status(202).json({order_id,token:tok(order_id),status:'pending'});
  }catch(e){res.status(500).json({message:'Erro no servidor de pagamentos. Tente novamente.'})}
};
