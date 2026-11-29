import { z } from "zod";
import superjson from "superjson";
export const schema = z.object({ action: z.enum(["login", "logout"]), password: z.string().max(500).optional() });
export type InputType = z.infer<typeof schema>;
export type OutputType = { ok: true };
export const postAdminAccess = async (body: InputType, init?: RequestInit): Promise<OutputType> => {
  const response = await fetch("/_api/admin/access", {
    method: "POST",
    body: superjson.stringify(schema.parse(body)),
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!response.ok) {
    const parsed = superjson.parse<{ error?: string }>(await response.text());
    throw new Error(parsed.error ?? "Could not verify admin password");
  }
  return superjson.parse<OutputType>(await response.text());
};