import superjson from "superjson";
export type OutputType = { authenticated: boolean };
export const getAdminAccess = async (init?: RequestInit): Promise<OutputType> => {
  const response = await fetch("/_api/admin/access", { method: "GET", ...init });
  if (!response.ok) throw new Error("Could not check admin access");
  return superjson.parse<OutputType>(await response.text());
};