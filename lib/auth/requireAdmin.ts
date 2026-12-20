import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type AdminAuthResult =
  | {
      ok: true;
      userId: string;
    }
  | {
      ok: false;
      status: 401 | 403;
      error: string;
    };

export async function requireAdmin(): Promise<AdminAuthResult> {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase.auth.getClaims();

  const userId =
    !error && data?.claims?.sub
      ? String(data.claims.sub)
      : null;

  if (!userId) {
    return {
      ok: false,
      status: 401,
      error: "يجب تسجيل الدخول",
    };
  }

  const admin = createAdminClient();

  const { data: adminUser, error: adminError } = await admin
    .from("admin_users")
    .select("user_id, is_active")
    .eq("user_id", userId)
    .eq("is_active", true)
    .maybeSingle();

  if (adminError || !adminUser) {
    return {
      ok: false,
      status: 403,
      error: "ليس لديك صلاحية لتنفـيذ هذه العملية",
    };
  }

  return {
    ok: true,
    userId,
  };
}