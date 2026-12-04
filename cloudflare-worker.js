const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Auth-Token, x-apisports-key"
};

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    if (url.pathname === "/" || url.pathname === "") {
      return new Response(
        JSON.stringify({ ok: true, service: "EdgePitch Cloud Proxy" }),
        { status: 200, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
      );
    }

    let targetUrl = null;
    const headers = new Headers();

    if (url.pathname.startsWith("/apifootball/")) {
      const subPath = url.pathname.slice("/apifootball".length);
      targetUrl = `https://v3.football.api-sports.io${subPath}${url.search}`;
      const afKey = request.headers.get("x-apisports-key");
      if (afKey) headers.set("x-apisports-key", afKey);
    } else if (url.pathname.startsWith("/api/")) {
      const subPath = url.pathname.slice(4);
      targetUrl = `https://api.football-data.org/v4${subPath}${url.search}`;
      const authToken = request.headers.get("X-Auth-Token");
      if (authToken) headers.set("X-Auth-Token", authToken);
    } else if (url.pathname.startsWith("/odds/")) {
      const subPath = url.pathname.slice(5);
      targetUrl = `https://api.the-odds-api.com/v4${subPath}${url.search}`;
    } else {
      return new Response(
        JSON.stringify({ error: "Unknown proxy route. Use /apifootball/..., /api/..., or /odds/..." }),
        { status: 404, headers: { "Content-Type": "application/json", ...CORS_HEADERS } }
      );
    }

    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers
    });

    const body = await upstream.text();
    const outHeaders = new Headers(CORS_HEADERS);
    outHeaders.set("Content-Type", upstream.headers.get("content-type") || "application/json");

    return new Response(body, {
      status: upstream.status,
      headers: outHeaders
    });
  }
};
