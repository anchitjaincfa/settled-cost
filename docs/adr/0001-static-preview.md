# ADR 0001: static simulated preview

Status: accepted.

The first public artifact is a fully static Astro 7.4.5 export. It has no server functions, middleware, authentication, secrets, forms, uploads, cookies, analytics, or third-party scripts. All financial and settlement values are precomputed from deterministic fictional inputs.

This makes the preview incapable by design of accepting customer data and sharply limits its attack surface. Hosting request logs remain outside the application and must be acknowledged in privacy copy.

Future live infrastructure is a separate deployment, origin, schema loader, and threat model. It is not unlocked through a feature flag in the preview.
