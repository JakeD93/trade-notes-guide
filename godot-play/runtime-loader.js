/* GitHub Pages serves the compressed runtime in small, cacheable pieces.
   Godot still receives a normal application/wasm response. */
(() => {
  const original=window.fetch.bind(window);
  window.fetch=async function(input,options){
    const url=new URL(typeof input==="string"?input:input.url,location.href);
    if(url.origin===location.origin&&url.pathname.endsWith("/index.wasm")){
      if(!("DecompressionStream" in window))throw new Error("Please use a browser with gzip decompression support.");
      const parts=await Promise.all(Array.from({length:12},async(_,i)=>{
        const r=await original("runtime/part-"+String(i).padStart(2,"0")+".bin");
        if(!r.ok)throw new Error("Could not load the game runtime.");
        return r.arrayBuffer();
      }));
      return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream("gzip")),
        {headers:{"Content-Type":"application/wasm"}});
    }
    return original(input,options);
  };
})();
