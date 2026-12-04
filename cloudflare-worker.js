export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Allow-Headers": "X-Auth-Token, Content-Type"
        }
      });
    }

    let targetUrl = null;
    const headers = new Headers();

    if (url.pathname.startsWith("/api/")) {
      targetUrl = "https://api.football-data.org/v4/" + url.pathname.slice(5) + url.search;
      const token = request.headers.get("X-Auth-Token");
      if (token) headers.set("X-Auth-Token", token);
    } else if (url.pathname.startsWith("/odds/")) {
      targetUrl = "https://api.the-odds-api.com/v4/" + url.pathname.slice(6) + url.search;
    } else {
      return new Response(JSON.stringify({ ok: true, service: "EdgePitch Cloud Proxy" }), {
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
      });
    }

    const upstream = await fetch(targetUrl, { method: "GET", headers });
    const body = await upstream.text();

    return new Response(body, {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });
  }
};
