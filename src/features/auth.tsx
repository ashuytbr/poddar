import { queryOptions, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Role } from "@/lib/validation";

export interface Me {
  id: string;
  email: string;
  display_name: string;
  roles: Role[];
  role: Role;
  studioId: string | null;
  studioName: string | null;
  ownsStudio: boolean;
}

export function primaryRole(roles: Role[]): Role {
  if (roles.includes("super_admin")) return "super_admin";
  if (roles.includes("photographer")) return "photographer";
  if (roles.includes("event_manager")) return "event_manager";
  return "guest";
}

export const meQuery = queryOptions({
  queryKey: ["me"],
  queryFn: async (): Promise<Me | null> => {
    const { data } = await supabase.auth.getUser();
    const user = data.user;
    if (!user) return null;
    const [profile, roleRows, studios] = await Promise.all([
      supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
      supabase.from("studios").select("id, owner_id, name"),
    ]);
    const roles = (roleRows.data ?? []).map((r) => r.role as Role);
    const owned = (studios.data ?? []).find((s) => s.owner_id === user.id);
    const member = roles.includes("super_admin") ? undefined : (studios.data ?? [])[0];
    const studio = owned ?? member;
    return {
      id: user.id,
      email: user.email ?? "",
      display_name: profile.data?.display_name ?? "",
      roles,
      role: primaryRole(roles),
      studioId: studio?.id ?? null,
      studioName: studio?.name ?? null,
      ownsStudio: Boolean(owned),
    };
  },
  staleTime: 60_000,
});

export function useAuth() {
  const query = useQuery(meQuery);
  return { user: query.data ?? null, loading: query.isLoading };
}
