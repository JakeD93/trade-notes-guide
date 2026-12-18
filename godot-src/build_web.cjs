// Run after exporting Web to a folder with index.html and index.wasm.
// Usage: node build_web.cjs path/to/godot-play
const fs=require("fs"),path=require("path"),zlib=require("zlib");
const out=path.resolve(process.argv[2]||"../godot-play");
const compressed=zlib.gzipSync(fs.readFileSync(path.join(out,"index.wasm")),{level:9});
const runtime=path.join(out,"runtime");fs.mkdirSync(runtime,{recursive:true});
const size=Math.ceil(compressed.length/12);
for(let i=0;i<12;i++)fs.writeFileSync(path.join(runtime,"part-"+String(i).padStart(2,"0")+".bin"),compressed.subarray(i*size,(i+1)*size));
fs.copyFileSync(path.join(__dirname,"runtime-loader.js"),path.join(out,"runtime-loader.js"));
const html=path.join(out,"index.html"),source=fs.readFileSync(html,"utf8");
if(!source.includes('src="runtime-loader.js"'))fs.writeFileSync(html,source.replace('<script src="index.js"></script>','<script src="runtime-loader.js"></script>\n<script src="index.js"></script>'));
console.log("Compressed runtime ready. Omit index.wasm when publishing the web folder.");
