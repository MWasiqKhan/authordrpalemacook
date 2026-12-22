import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: { absolute: "Author Admin | Dr. Palema Cook" },
  robots: { index: false, follow: false },
};

// always rendered per request: every admin page depends on the login cookie
export const dynamic = "force-dynamic";

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return children;
}
