import type { Metadata } from "next";
import { Saco } from "@/componentes/saco";

export const metadata: Metadata = { title: "O teu saco", robots: { index: false } };

export default function PaginaSaco() {
  return (
    <div className="contentor max-w-3xl pt-7 sm:pt-12"><Saco /></div>
  );
}
