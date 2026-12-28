const $ = (id) => document.getElementById(id);
const promptBox = $("prompt"), messagesEl = $("messages"), welcome = $("welcome");
let chats = JSON.parse(localStorage.getItem("wasay-ai-chats") || "[]");
let activeId = null, busy = false;

function save(){ localStorage.setItem("wasay-ai-chats", JSON.stringify(chats)); renderHistory(); }
function current(){ return chats.find(c => c.id === activeId); }
function newChat(){ activeId = null; messagesEl.innerHTML = ""; messagesEl.style.display = "none"; welcome.style.display = "block"; document.querySelector(".breadcrumb strong").textContent = "New chat"; promptBox.focus(); renderHistory(); }
function renderHistory(){
  const host = $("history"); host.innerHTML = "";
  if(!chats.length){ host.innerHTML = '<div class="empty-history">Your conversations will appear here.</div>'; return; }
  [...chats].reverse().forEach(c => { const el=document.createElement("div"); el.className="history-item"+(c.id===activeId?" active":""); el.textContent=c.title; el.title=c.title; el.onclick=()=>openChat(c.id); host.appendChild(el); });
}
function openChat(id){ const c=chats.find(x=>x.id===id); if(!c)return; activeId=id; welcome.style.display="none"; messagesEl.style.display="block"; messagesEl.innerHTML=""; document.querySelector(".breadcrumb strong").textContent=c.title; c.messages.forEach(m=>addMessage(m.role,m.content)); renderHistory(); $("sidebar").classList.remove("open"); }
function addMessage(role, content, typing=false){
  const row=document.createElement("div"); row.className="message "+role;
  const av=document.createElement("div"); av.className="message-avatar"; av.textContent=role==="user"?"W":"✦";
  const body=document.createElement("div"); body.className="message-content";
  if(typing){ body.innerHTML='<div class="typing"><i></i><i></i><i></i></div>'; row.dataset.typing="1"; }
  else body.textContent=content;
  row.append(av,body); messagesEl.appendChild(row); messagesEl.scrollTop=messagesEl.scrollHeight; return body;
}
function toast(msg){ const t=$("toast"); t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3000); }
async function send(text){
  text=(text||promptBox.value).trim(); if(!text||busy)return;
  promptBox.value=""; promptBox.style.height="auto"; welcome.style.display="none"; messagesEl.style.display="block";
  if(!activeId){ activeId=crypto.randomUUID(); chats.push({id:activeId,title:text.slice(0,34)+(text.length>34?"…":""),messages:[]}); document.querySelector(".breadcrumb strong").textContent=chats[chats.length-1].title; }
  const chat=current(); chat.messages.push({role:"user",content:text}); addMessage("user",text); save();
  const loading=addMessage("assistant","",true); busy=true; $("sendButton").disabled=true;
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:chat.messages,model:$("modelSelect").value})});
    const data=await response.json();
    if(!response.ok) throw new Error(data.error||"The AI request failed.");
    const answer=data.reply||"I couldn't generate a response. Please try again.";
    loading.textContent=answer; chat.messages.push({role:"assistant",content:answer}); save();
  }catch(err){ loading.textContent="Couldn't reach the AI service. "+err.message+"\n\nCheck that your HF_TOKEN is configured and that your Hugging Face account has inference access."; }
  finally{ const typing=messagesEl.querySelector('[data-typing="1"]'); if(typing)typing.remove(); busy=false; $("sendButton").disabled=false; messagesEl.scrollTop=messagesEl.scrollHeight; promptBox.focus(); }
}
$("sendButton").addEventListener("click",()=>send());
promptBox.addEventListener("input",()=>{promptBox.style.height="auto";promptBox.style.height=Math.min(promptBox.scrollHeight,160)+"px";});
promptBox.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}});
$("newChat").onclick=newChat;
$("themeToggle").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("wasay-ai-theme",document.body.classList.contains("light")?"light":"dark");};
if(localStorage.getItem("wasay-ai-theme")==="light")document.body.classList.add("light");
$("mobileMenu").onclick=()=>$("sidebar").classList.toggle("open");
$("clearHistory").onclick=()=>{if(confirm("Delete all saved conversations from this browser?")){chats=[];save();newChat();}};
document.querySelectorAll(".suggestion").forEach(b=>b.onclick=()=>send(b.dataset.prompt));
renderHistory();