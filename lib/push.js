const webpush=require('web-push');const {sb}=require('./nx');
module.exports=async o=>{
  webpush.setVapidDetails('mailto:afonsinhoolimpio077@gmail.com',process.env.VAPID_PUBLIC_KEY,process.env.VAPID_PRIVATE_KEY);
  const subs=await sb('/push_subs?select=endpoint,sub&user_id=eq.'+o.owner_id);
  const payload=JSON.stringify({title:'Nexora',body:'Venda Realizada! 🎉',url:'./#vendas'});
  for(const s of subs){try{await webpush.sendNotification(s.sub,payload)}catch(e){if(e.statusCode===404||e.statusCode===410)await sb('/push_subs?endpoint=eq.'+encodeURIComponent(s.endpoint),{method:'DELETE'})}}
};
