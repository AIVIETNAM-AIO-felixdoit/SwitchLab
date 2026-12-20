import tailwind from "@tailwindcss/vite";
import { createHash } from "node:crypto";
export default {
  plugins: [
    tailwind(),
    {
      name: "offline",
      apply: "build",
      generateBundle(_, bundle) {
        const files = [
          "/",
          "/bolt.svg",
          "/manifest.webmanifest",
          ...Object.keys(bundle)
            .filter((x) => x.startsWith("assets/"))
            .map((x) => "/" + x),
        ];
        const version = createHash("sha256")
          .update(JSON.stringify(files))
          .digest("hex")
          .slice(0, 12);
        this.emitFile({
          type: "asset",
          fileName: "sw.js",
          source: `
 const key='switchlab-${version}'
 self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(${JSON.stringify(files)})).then(()=>self.skipWaiting()))
 self.onactivate=e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(x=>x.startsWith('switchlab-')&&x!==key).map(x=>caches.delete(x)))).then(()=>clients.claim()))
 self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(c=>c.match(e.request.mode==='navigate' && new URL(e.request.url).pathname==='/' ? '/' : e.request,{ignoreVary:true})).then(r=>r||fetch(e.request)))}
 `,
        });
      },
    },
  ],
};
