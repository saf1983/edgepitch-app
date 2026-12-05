const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-apisports-key"
};

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    if (url.pathname === "/" || url.pathname === "") {
      return new Response(
        JSON.stringify({ ok: true, service: "EdgePitch Cloud Proxy (API-Football + Odds)" }),
        { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    let upstreamUrl = "";
    const headers = new Headers();

    if (url.pathname.startsWith("/apifootball/")) {
      const subPath = url.pathname.replace(/^\/apifootball/, "");
      upstreamUrl = `https://v3.football.api-sports.io${subPath}${url.search}`;
      const apiKey = request.headers.get("x-apisports-key");
      if (apiKey) headers.set("x-apisports-key", apiKey);
    } else if (url.pathname.startsWith("/odds/")) {
      const subPath = url.pathname.replace(/^\/odds/, "");
      upstreamUrl = `https://api.the-odds-api.com/v4${subPath}${url.search}`;
    } else {
      return new Response(
        JSON.stringify({ error: "Unknown route. Use /apifootball/ or /odds/" }),
        { status: 404, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    try {
      const upstreamRes = await fetch(upstreamUrl, { method: "GET", headers });
      const body = await upstreamRes.text();
      return new Response(body, {
        status: upstreamRes.status,
        headers: {
          ...CORS_HEADERS,
          "Content-Type": upstreamRes.headers.get("Content-Type") || "application/json"
        }
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: "Upstream fetch failed", detail: String(err) }),
        { status: 502, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }
  }
};
