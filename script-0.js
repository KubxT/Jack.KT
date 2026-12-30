const defaultDestination = "jackbox.tv";
const ecastDestination = "https://jackboxgames.com";
const ecastAws = "https://amazonaws.com";
const bundleHost = "bundles.jackbox.tv";
const githubHost = "kubxt.github.io/Jack.KT";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

addEventListener("fetch", (event) => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(request.url);

  if (url.pathname.startsWith("/api")) {
    const newHeaders = Object.fromEntries([...request.headers]);
    delete newHeaders.host;
    delete newHeaders.origin;

    const req = await fetch(`http://${ecastAws}${url.pathname}`, {
      method: request.method,
      headers: {
        ...newHeaders,
        host: ecastDestination,
      },
    });
    let text = await req.text();

    text = text.replaceAll(bundleHost, `${url.hostname}/bundles`);
    text = text.replaceAll(defaultDestination, url.hostname);
    text = text.replaceAll(ecastDestination, url.hostname);

    const response = new Response(text, req);
    Object.entries(corsHeaders).forEach(([k, v]) => response.headers.set(k, v));
    return response;
  } else {
    if (url.pathname.includes("standalone-fakinitxl")) {
      const ghPath = url.pathname.replace("/bundles", "");
      const ghReq = await fetch(`https://${githubHost}${ghPath}`);
      const response = new Response(ghReq.body, ghReq);
      Object.entries(corsHeaders).forEach(([k, v]) => response.headers.set(k, v));
      return response;
    }

    const bundle = url.pathname.startsWith("/bundles");
    const req = await fetch(
      `https://${bundle ? bundleHost : defaultDestination}${url.pathname.slice(bundle ? 8 : 0)}`,
      request
    );

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("javascript") || contentType.includes("text/css")) {
      let text = await req.text();
      text = text.replaceAll(bundleHost, `${url.hostname}/bundles`);
      text = text.replaceAll(defaultDestination, url.hostname);
      text = text.replaceAll(ecastDestination, url.hostname);

      const response = new Response(text, req);
      Object.entries(corsHeaders).forEach(([k, v]) => response.headers.set(k, v));
      return response;
    }

    const response = new Response(req.body, req);
    Object.entries(corsHeaders).forEach(([k, v]) => response.headers.set(k, v));
    return response;
  }
}
