async function decryptPackage(bytes,password){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
 const aes=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:1000000,salt:bytes.slice(0,16)},key,{name:'AES-GCM',length:256},false,['decrypt']);
 return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(16,28)},aes,bytes.slice(28));
}
const form=document.querySelector('form'), msg=document.querySelector('#status'), link=document.querySelector('#apk');
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(!crypto.subtle){msg.textContent='请用新版浏览器打开此页面。';return}
 const button=form.querySelector('button'), input=form.querySelector('input');
 button.disabled=true;
 msg.textContent='正在读取加密安装包…';
 try{
  const r=await fetch('./Hejia.bin',{cache:'no-store'});
  if(!r.ok)throw Error();
  const bytes=await r.arrayBuffer();
  msg.textContent='正在验证下载密码…';
  const apk=await decryptPackage(bytes,input.value);
  input.value='';
  link.href=URL.createObjectURL(new Blob([apk],{type:'application/vnd.android.package-archive'}));
  link.hidden=false;form.hidden=true;
  msg.textContent='验证成功，请点击下方按钮保存安装包。';
 }catch(err){
  msg.textContent=err.name==='OperationError'?'密码不正确或文件损坏，请重试。':'读取失败，请检查网络或使用系统浏览器。';
  input.focus();input.select();
 }finally{button.disabled=false}
});
