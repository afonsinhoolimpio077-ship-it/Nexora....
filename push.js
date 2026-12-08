const {sb,SB,SK}=require('../lib/nx');
module.exports=async(req,res)=>{
  try{
    const t=(req.headers.authorization||'').replace('Bearer ','');
    const r=await fetch(SB+'/auth/v1/user',{headers:{apikey:SK,Authorization:'Bearer '+t}});
    if(!r.ok)return res.status(401).json({});
    const u=await r.json(),s=typeof req.body==='string'?JSON.parse(req.body):req.body;
    await sb('/push_subs?on_conflict=endpoint',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({endpoint:s.endpoint,user_id:u.id,sub:s})});
    res.json({ok:true});
  }catch(e){res.status(500).json({})}
};
