"use client";

import { createBrowserClient } from "@supabase/ssr";

let browserClient: ReturnType<typeof createBrowserClient> | null = null;

/**
 * Supabase Client — للاستخدام فـي المكونات على مستوى المتصفح
 * (Client Components, hooks, event handlers).
 *
 * ⚠️ يستخدم المفتاح العام (anon key) فقط.
 * قم بتفعيل Row Level Security (RLS) على كل الجداول قبل النشر.
 */
export const createClient = () => {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    throw new Error(
      "[supabase-browser] المتغيرات مطلوبة: NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY — أضفها إلى .env.local"
    );
  }

  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
  }
  return browserClient;
};
