const http=require("node:http");
const {URL}=require("node:url");
const PORT=Number(process.env.PORT||3000);
const FRONTEND_ORIGIN=process.env.FRONTEND_ORIGIN||"https://lunararrow89.github.io";
const ALLOWED_HOSTS=new Set(["example.com","httpbin.org"]);
const MAX_BYTES=500000;
const server=http.createServer(async(req,res)=>{
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin",FRONTEND_ORIGIN);res.setHeader("Vary","Origin");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(req.method!=="GET"){res.writeHead(405);return res.end(JSON.stringify({error:"Only GET requests are supported."}));}
  const requestUrl=new URL(req.url,"http://localhost");
  if(requestUrl.pathname!=="/api/fetch"){res.writeHead(404);return res.end(JSON.stringify({error:"Route not found."}));}
  let target;try{target=new URL(requestUrl.searchParams.get("url")||"");}
  catch{res.writeHead(400);return res.end(JSON.stringify({error:"A valid URL is required."}));}
  if(target.protocol!=="https:"||target.username||target.password||!ALLOWED_HOSTS.has(target.hostname)){
    res.writeHead(403);return res.end(JSON.stringify({error:"CRC Proxy only permits HTTPS requests to the approved demo domains example.com and httpbin.org."}));
  }
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
  try{
    const upstream=await fetch(target,{method:"GET",redirect:"manual",signal:controller.signal,headers:{Accept:"text/plain, application/json"}});
    if(upstream.status>=300&&upstream.status<400){res.writeHead(502);return res.end(JSON.stringify({error:"Redirects are disabled in this demonstration."}));}
    const type=upstream.headers.get("content-type")||"";
    if(!type.includes("text/plain")&&!type.includes("application/json")){res.writeHead(415);return res.end(JSON.stringify({error:"This address returned a webpage (HTML). CRC Proxy currently previews text and JSON responses only; it does not render full webpages."}));}
    const reader=upstream.body.getReader(),chunks=[];let total=0;
    while(true){const{done,value}=await reader.read();if(done)break;total+=value.byteLength;
      if(total>MAX_BYTES){await reader.cancel();res.writeHead(413);return res.end(JSON.stringify({error:"The response exceeded the 500 KB demo limit."}));}
      chunks.push(Buffer.from(value));
    }
    res.writeHead(200);res.end(JSON.stringify({upstreamStatus:upstream.status,contentType:type,body:Buffer.concat(chunks).toString("utf8")}));
  }catch(error){res.writeHead(502);res.end(JSON.stringify({error:error.name==="AbortError"?"The upstream request timed out.":"The upstream request failed."}));}
  finally{clearTimeout(timeout);}
});
server.listen(PORT,()=>console.log("Proxy Lab API listening on port "+PORT));