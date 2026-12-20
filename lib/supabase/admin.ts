import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";

let adminClient: ReturnType<typeof createSupabaseJsClient> | null = null;

/**
 * Supabase Admin Client (Service Role).
 *
 * ⚠️ فخامة الحذر: هذا المفتاح يتجاوز Row Level Security تماماً.
 * ❌ لا تستورده أبداً فـي أي ملف يشغّل على المتصفح (Client Components).
 * ✅ استخدمه فقط فـي Server Actions / Route Handlers / Server Components
 *    التي تحتاج صلاحيات إدارية (مثل: عمليات CRUD لوحة التحكم).
 */
export const createAdminClient = () => {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    throw new Error(
      "[supabase-admin] المتغيرات مطلوبة: NEXT_PUBLIC_SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY — لا تضعهما فـي NEXT_PUBLIC_"
    );
  }

  if (!adminClient) {
    adminClient = createSupabaseJsClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );
  }

  return adminClient;
};
