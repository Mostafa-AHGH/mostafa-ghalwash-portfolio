import { adminAccess } from "../../helpers/adminAccess";

export const except = ["admin/access_GET", "admin/access_POST"];

export async function before(request: Request) {
  if (!(await adminAccess.verifyRequest(request))) {
    return new Response(JSON.stringify({ error: "Admin password required" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
}