import { defineConfig } from "astro/config";
export default defineConfig({
  output:"static", trailingSlash:"never", build:{format:"directory",inlineStylesheets:"auto"},
  security:{csp:{directives:["default-src 'self'","img-src 'self' data:","font-src 'self'","connect-src 'none'","object-src 'none'","base-uri 'none'","form-action 'none'","frame-ancestors 'none'","upgrade-insecure-requests"]}},
  vite:{build:{sourcemap:false}}
});
