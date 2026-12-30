// Serve the prebuilt local-only export without dependencies.
import {createServer} from "node:http";
import {createReadStream, existsSync, statSync} from "node:fs";
import {resolve, extname, sep} from "node:path";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../out/",import.meta.url));
const port=Number(process.env.PORT||3000);
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".txt":"text/plain; charset=utf-8",".woff":"font/woff",".woff2":"font/woff2",".png":"image/png",".webp":"image/webp",".svg":"image/svg+xml",".ico":"image/x-icon"};
if(!existsSync(resolve(root,"index.html"))){console.error("Build output missing. Run npm ci and npm run build.");process.exit(1)}
createServer((req,res)=>{
 try{
  const url=new URL(req.url||"/","http://localhost");
  let file=resolve(root,"."+decodeURIComponent(url.pathname));
  if(file!==resolve(root)&&!file.startsWith(resolve(root)+sep)){res.writeHead(403);res.end("Forbidden");return}
  if(existsSync(file)&&statSync(file).isDirectory())file=resolve(file,"index.html");
  if(!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end("Not found");return}
  res.setHeader("Content-Type",mime[extname(file)]||"application/octet-stream");
  res.setHeader("Cache-Control","no-store");
  createReadStream(file).pipe(res);
 }catch{res.writeHead(400);res.end("Bad request")}
}).listen(port,"127.0.0.1",()=>console.log("SYZOTA Archive: http://localhost:"+port+" (Ctrl+C to stop)"));
