import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export default async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const { response, userId } = await updateSession(request);

  // صفحة تسجيل الدخول يجب أن تبقى مفتوحة
  if (pathname === "/admin/login") {
    return response;
  }

  // حماية كل صفحات /admin
  if (pathname.startsWith("/admin") && !userId) {
    const loginUrl = request.nextUrl.clone();

    loginUrl.pathname = "/admin/login";
    loginUrl.searchParams.set("next", pathname);

    const redirectResponse = NextResponse.redirect(loginUrl);

    // الاحتفاظ بالكوكيز التي حدثها Supabase
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });

    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};