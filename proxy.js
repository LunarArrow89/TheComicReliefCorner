// Replace this with the deployed Node.js backend URL, without a trailing slash.
const PROXY_API_BASE = "https://thecomicreliefcorner.onrender.com";
document.addEventListener("DOMContentLoaded", () => {
  const form=document.getElementById("proxy-form"), input=document.getElementById("proxy-url");
  const button=document.getElementById("proxy-go"), status=document.getElementById("proxy-status");
  const output=document.getElementById("proxy-response"), code=document.getElementById("proxy-response-code");
  const log=document.getElementById("proxy-log");
  const results=document.querySelector(".proxy-results");
  if(!form)return;
  function addLog(url,result){
    const empty=log.querySelector(".proxy-log-empty");if(empty)empty.remove();
    const item=document.createElement("li");
    item.textContent=new Date().toLocaleTimeString()+" — "+url+" — "+result;
    log.prepend(item);while(log.children.length>12)log.lastElementChild.remove();
  }
  form.addEventListener("submit",async event=>{
    event.preventDefault();let target;
    try{target=new URL(input.value.trim());if(target.protocol!=="https:")throw new Error("Use an HTTPS address.");}
    catch(error){status.textContent=error.message||"Enter a valid HTTPS URL.";return;}
    if(PROXY_API_BASE.includes("YOUR-BACKEND-HOST")){
      status.textContent="The interface is ready. Deploy the Node.js server, then add its URL to proxy.js.";return;
    }
    button.disabled=true;button.textContent="Searching…";status.textContent="Contacting your project server…";
    results?.classList.add("has-response");
    output.textContent="Waiting for response…";code.textContent="Loading";
    try{
      const endpoint=new URL("/api/fetch",PROXY_API_BASE);endpoint.searchParams.set("url",target.href);
      const result=await fetch(endpoint);const data=await result.json();code.textContent="HTTP "+(data.upstreamStatus??result.status);
      if(!result.ok)throw new Error(data.error||"The server rejected this request.");
      output.textContent=data.body||"(The approved server returned an empty response.)";
      status.textContent="Request completed.";addLog(target.href,"HTTP "+data.upstreamStatus);
    }catch(error){output.textContent=error.message||"The request failed.";code.textContent="Error";status.textContent="Could not complete the request.";addLog(target.href,"Failed");}
    finally{button.disabled=false;button.textContent="Search";}
  });
});