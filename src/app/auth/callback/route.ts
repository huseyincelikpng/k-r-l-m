import { NextResponse } from "next/server";
import { env } from "@/config/env";
import { getUserClient } from "@/lib/supabase/server";

/** Supabase e-posta bağlantısı dönüşü: kodu oturuma çevirir. Yalnızca site içi yönlendirmeye izin verir. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/hesap";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/hesap";
  const client = await getUserClient();
  if (code && client) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${env.siteUrl}${safeNext}`);
  }
  return NextResponse.redirect(`${env.siteUrl}/hesap?hata=1`);
}
