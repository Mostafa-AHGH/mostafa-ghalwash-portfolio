import superjson from "superjson";
import { adminAccess } from "../../helpers/adminAccess";

export async function handle(request: Request) {
  return new Response(superjson.stringify({ authenticated: await adminAccess.verifyRequest(request) }), {
    headers: { "Content-Type": "application/json" },
  });
}