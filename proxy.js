// CRC Proxy is a browser-style viewer. Pages load directly in an iframe;
// it does not relay traffic through a server or alter website security rules.
document.addEventListener("DOMContentLoaded",()=>{
  const form=document.getElementById("proxy-form");
  const input=document.getElementById("proxy-url");
  const tabsBar=document.getElementById("crc-tabs");
  const addButton=document.getElementById("crc-add-tab");
  const frame=document.getElementById("crc-frame");
  const welcome=document.getElementById("crc-welcome");
  const status=document.getElementById("proxy-status");
  const back=document.getElementById("crc-back");
  const forward=document.getElementById("crc-forward");
  const refresh=document.getElementById("crc-refresh");
  const home=document.getElementById("crc-home");
  if(!form||!frame)return;
  let nextId=2,activeId=1;
  const tabs=[{id:1,title:"New tab",url:"",history:[],index:-1}];
  function active(){return tabs.find(t=>t.id===activeId)}
  function renderTabs(){
    tabsBar.querySelectorAll(".crc-tab").forEach(el=>el.remove());
    tabs.forEach(tab=>{
      const b=document.createElement("button");b.type="button";b.className="crc-tab"+(tab.id===activeId?" active":"");
      b.setAttribute("role","tab");b.setAttribute("aria-selected",String(tab.id===activeId));b.dataset.tab=tab.id;
      const name=document.createElement("span");name.textContent=tab.title;
      const close=document.createElement("span");close.className="crc-tab-close";close.textContent="×";close.setAttribute("aria-label","Close tab");
      b.append(name,close);tabsBar.insertBefore(b,addButton);
      b.addEventListener("click",e=>{if(e.target===close){closeTab(tab.id);return;}switchTab(tab.id)});
    });
  }
  function switchTab(id){
    activeId=id;const tab=active();frame.src=tab.url||"about:blank";input.value=tab.url;welcome.hidden=!!tab.url;
    status.textContent=tab.url?"Opened "+tab.url:"Ready — enter a website address.";renderTabs();
  }
  function newTab(){
    const tab={id:nextId++,title:"New tab",url:"",history:[],index:-1};tabs.push(tab);switchTab(tab.id);input.focus();
  }
  function closeTab(id){
    if(tabs.length===1){const t=tabs[0];t.title="New tab";t.url="";t.history=[];t.index=-1;switchTab(t.id);return;}
    const i=tabs.findIndex(t=>t.id===id);tabs.splice(i,1);
    if(activeId===id)activeId=tabs[Math.max(0,i-1)].id;
    switchTab(activeId);
  }
  function normalizeAddress(raw){
    let value=raw.trim();if(!value)return "";
    if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)){
      if(value.includes(" ")||!value.includes("."))return "https://www.google.com/search?q="+encodeURIComponent(value);
      value="https://"+value;
    }
    const url=new URL(value);
    if(url.protocol!=="https:"&&url.protocol!=="http:")throw new Error("Please enter an HTTP or HTTPS website address.");
    return url.href;
  }
  function navigate(raw){
    let url;try{url=normalizeAddress(raw);if(!url)return;}catch(e){status.textContent=e.message;return;}
    const tab=active();tab.url=url;tab.title=new URL(url).hostname;tab.history=tab.history.slice(0,tab.index+1);tab.history.push(url);tab.index=tab.history.length-1;
    input.value=url;welcome.hidden=true;frame.src=url;status.textContent="Loading "+url+" …";renderTabs();
  }
  form.addEventListener("submit",e=>{e.preventDefault();navigate(input.value)});
  addButton.addEventListener("click",newTab);
  back.addEventListener("click",()=>{try{frame.contentWindow.history.back();status.textContent="Going back…";}catch(e){status.textContent="This page does not allow in-frame navigation controls."}});
  forward.addEventListener("click",()=>{try{frame.contentWindow.history.forward();status.textContent="Going forward…";}catch(e){status.textContent="This page does not allow in-frame navigation controls."}});
  refresh.addEventListener("click",()=>{try{frame.contentWindow.location.reload();status.textContent="Reloading…";}catch(e){if(active().url)frame.src=active().url;}});
  home.addEventListener("click",()=>{const t=active();t.url="";t.title="New tab";t.history=[];t.index=-1;switchTab(t.id)});
  frame.addEventListener("load",()=>{if(active().url)status.textContent="Page loaded if the website permits embedding. Some sites block in-page viewing.";});
  renderTabs();
});