import "server-only";
import { cookies } from "next/headers";
import { defaultLocale, dictionaries, isLocale, type Locale } from "./dictionaries";

export const LOCALE_COOKIE = "kirilim_locale";

export async function getLocale(): Promise<Locale> {
  const c = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(c) ? c : defaultLocale;
}

export async function getDict() {
  const locale = await getLocale();
  return { locale, t: dictionaries[locale] };
}
