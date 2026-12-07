import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LocaleProvider } from "./i18n";
import "./styles.css";
export const metadata: Metadata = { title: "Stelloc | Purpose-bound treasury", description: "Finance workflows for purpose-bound Stellar treasury allocations." };
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body><LocaleProvider>{children}</LocaleProvider></body></html>;
}
