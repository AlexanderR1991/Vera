import { rm } from "node:fs/promises";
import { defineConfig } from "astro/config";
export default defineConfig({
 site:"https://alexanderr1991.github.io",
 base:"/Vera",
 output:"static",
 // The archived reading room remains available to offline tests and research.
 // Only omit its explicitly named static exports from the Pages build.
 integrations:[{
   name:"archive-retired-archaeology",
   hooks:{"astro:build:done":async ({dir})=>{
     const retired=[
       "giza",
       "giza.v1.json",
       "giza-scales.v1.json",
       "giza-stars.v1.json",
       "hancock-giza.v1.json",
       "hancock-ice.v1.json",
       "hancock-maps.v1.json",
       "hancock-world.v1.json",
       "nile-landscape.v1.json",
       "nile-sites.v1.json",
       "nile-temples.v1.json",
       "zawyet"
     ];
     for (const name of retired)
       await rm(new URL("research/"+name,dir),{recursive:true,force:true});
   }}
 }],
 trailingSlash:"always",
 // Explicit development-preview host; static production output is unaffected.
 server:{allowedHosts:["terminal.local"]},
 i18n:{locales:["de","en"],defaultLocale:"de",routing:{prefixDefaultLocale:true,redirectToDefaultLocale:false}}
});
