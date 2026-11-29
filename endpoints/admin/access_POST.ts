import superjson from "superjson";
import { adminAccess } from "../../helpers/adminAccess";
import { schema } from "./access_POST.schema";

export async function handle(request: Request) {
  try {
    const input = schema.parse(superjson.parse(await request.text()));
    if (input.action === "logout") {
      const response = new Response(superjson.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
      adminAccess.clearCookie(response);
      return response;
    }
    if (!(process.env as Record<string, string | undefined>).ADMIN_PASSWORD) {
      return new Response(superjson.stringify({ error: "Admin password has not been configured yet" }), { status: 503 });
    }
    if (!input.password || !adminAccess.passwordIsValid(input.password)) {
      return new Response(superjson.stringify({ error: "Incorrect password. Try again." }), { status: 401 });
    }
    const response = new Response(superjson.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
    adminAccess.setCookie(response, await adminAccess.createToken());
    return response;
  } catch {
    return new Response(superjson.stringify({ error: "Could not verify admin access" }), { status: 400 });
  }
}