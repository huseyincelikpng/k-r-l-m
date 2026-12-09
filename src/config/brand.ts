/**
 * Merkezi marka yapılandırması.
 * Marka adı, sloganlar ve logo metinleri yalnızca buradan yönetilir.
 * İsim değişirse: bu dosyayı güncelleyin ve `npm run brand:assets` ile statik logo dosyalarını yeniden üretin.
 */
export const brand = {
  name: "KIRILIM",
  suffix: "STUDIO",
  fullName: "KIRILIM STUDIO",
  slogan: { en: "Objects beyond the ordinary.", tr: "Sıradanlığın ötesinde objeler." },
  location: "Antalya, Türkiye",
  description:
    "KIRILIM STUDIO, malzeme ile form arasındaki ilişkiyi araştıran bağımsız bir tasarım stüdyosudur. Işığın dönüşümü, geometrinin ritmi ve yüzeylerin etkileşimi, objelerimizin tasarım dilini oluşturur.",
  /** Sipariş numarası öneki — örn. KRL-2026-000123 */
  orderPrefix: "KRL",
  productionPrefix: "URT",
  colors: {
    ivory: "#F0EEE8",
    carbon: "#20211F",
    mineral: "#B7B3AA",
    amber: "#713E29",
    cobalt: "#293E68",
    white: "#FFFFFF",
  },
} as const;

export type Brand = typeof brand;
