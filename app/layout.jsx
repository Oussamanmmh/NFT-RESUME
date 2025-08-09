import './globals.css';
import { Space_Grotesk, Plus_Jakarta_Sans } from 'next/font/google';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Providers } from '../components/Providers';
import Script from 'next/script';

const spaceGrotesk = Space_Grotesk({ 
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({ 
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata = {
  title: 'Web3 Resume NFT',
  description: 'Own Your Resume on the Blockchain',
};

export default function RootLayout({ children }) {
  return (
    <html suppressHydrationWarning lang="en" className={`scroll-smooth ${spaceGrotesk.variable} ${plusJakarta.variable}`}>
      <body className="font-sans bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-500">
        {/* Initialize theme before React hydration to ensure correct mode and avoid flashes */}
        <Script id="theme-init" strategy="beforeInteractive">{`(function(){try{var t=localStorage.getItem('theme');var m=window.matchMedia('(prefers-color-scheme: dark)').matches;var d=t? t==='dark' : m;var root=document.documentElement;var body=document.body;root.classList.toggle('dark', d);if(body) body.classList.toggle('dark', d);root.style.colorScheme=d?'dark':'light';}catch(e){}})();`}</Script>
        <Providers>
          <Navbar />
          <main className="flex flex-col items-center justify-center min-h-[90vh] px-4">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
