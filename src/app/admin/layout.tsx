import "@/styles/admin.css";

export const metadata = { title: { default: "Yönetim", template: "%s — Yönetim" }, robots: { index: false, follow: false } };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
