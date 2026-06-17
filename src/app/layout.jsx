import { Poppins } from "next/font/google";
import "./globals.css";
import NextAuthProvider from "./api/provider/NextAuthProvider";
import Navbar from "@/components/Navbar";
const poppins = Poppins({
  weight: ["200", "400", "500", "600", "700"],
  subsets: ["latin"],
});

const RootLayout = ({ children }) => {
  return (
    <html lang="en" className={poppins.className} suppressHydrationWarning>
      <body className="antialiased">
        <NextAuthProvider>
          <Navbar></Navbar>
          {children}
        </NextAuthProvider>
      </body>
    </html>
  );
};
export default RootLayout;
