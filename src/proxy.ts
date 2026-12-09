import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Proxy (eski adıyla middleware):
 * - Supabase oturum çerezlerini yeniler.
 * - /admin altında oturum çerezi hiç yoksa giriş sayfasına yönlendirir (hızlı ön kontrol).
 *   ASIL yetki kontrolü her yönetici sayfasında ve işleminde sunucuda requireAdmin() ile yapılır.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let hasSession = request.cookies.has("kirilim_admin_dev");

  if (url && anon) {
    const supabase = createServerClient(url, anon, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    const { data } = await supabase.auth.getUser();
    hasSession = hasSession || !!data.user;
  }

  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/admin") && pathname !== "/admin/giris" && !hasSession) {
    const login = request.nextUrl.clone();
    login.pathname = "/admin/giris";
    login.search = "";
    return NextResponse.redirect(login);
  }
  if (pathname.startsWith("/admin")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "no-store");
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/hesap/:path*", "/hesap", "/auth/:path*", "/api/admin/:path*"],
};
