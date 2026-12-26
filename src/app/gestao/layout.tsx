import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Gestão", template: "%s | Gestão" },
  robots: { index: false, follow: false },
};

export default function LayoutGestao({ children }: { children: React.ReactNode }) {
  return children;
}
