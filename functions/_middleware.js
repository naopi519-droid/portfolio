export async function onRequest(context) {

  // Basic認証が未設定・OFFの場合は通常公開
  const enabled = context.env.BASIC_AUTH_ENABLED;
  if (enabled === undefined || enabled === "false") {
    return context.next();
  }

  const user = context.env.BASIC_AUTH_USER;
  const password = context.env.BASIC_AUTH_PASSWORD;

  // 認証情報が未設定の場合はアクセスを拒否
  if (!user || !password) {
    return new Response("Authentication not configured", {
      status: 503,
      headers: { "Cache-Control": "no-store" }
    });
  }

  const authorization =
    context.request.headers.get("Authorization");
  const expected = "Basic " + btoa(user + ":" + password);

  // 認証成功
  if (authorization === expected) {
    const response = await context.next();
    const result = new Response(response.body, response);
    result.headers.set("Cache-Control", "private, no-store");
    return result;
  }

  // 認証失敗
  return new Response("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Portfolio"',
      "Cache-Control": "no-store"
    }
  });
}
