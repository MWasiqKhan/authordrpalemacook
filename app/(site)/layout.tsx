import { Effects } from "@/components/Effects";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Sprite } from "@/components/Sprite";
import "@/components/cms.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Sprite />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <Effects />
    </>
  );
}
