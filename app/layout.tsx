import type { Metadata } from "next";
import { Source_Serif_4 } from "next/font/google";
import "./globals.css";
import Grain from "./components/Grain";

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-source-serif',
  display: 'swap',
}) 

export const metadata: Metadata = {
  title: "AMALTHEA | ATTENTAT",
  description: "Leftist bookshop in Malmö, publishing radical literature.",
  icons: { icon: "/amaltheaförlag.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sourceSerif.variable} h-full antialiased`}
    >
      <body className="h-dvh flex flex-col">
        {children}
        <Grain />
        </body>
    </html>
  );
}
