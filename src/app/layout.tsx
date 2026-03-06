import type { Metadata } from 'next';
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from '@insforge/nextjs';
import { InsforgeProvider } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Smart Queue Management',
  description: 'Join the queue online',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-black text-gray-100 min-h-screen selection:bg-indigo-500/30">
        <InsforgeProvider>
          {/* Ambient background glow */}
          <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/20 blur-[120px]" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/20 blur-[120px]" />
          </div>

          <nav className="sticky top-0 z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl supports-[backdrop-filter]:bg-black/20">
            <div className="max-w-7xl mx-auto h-20 px-4 md:px-8 flex items-center justify-between">
              <div className="flex items-center gap-3 group cursor-pointer">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                </div>
                <div className="font-extrabold text-xl tracking-tight text-white">
                  Nexus<span className="text-gray-500 font-light">Queue</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <SignedOut>
                  <SignInButton className="px-5 py-2.5 text-sm font-semibold text-gray-300 hover:text-white transition-colors" />
                  <SignUpButton className="px-5 py-2.5 text-sm font-semibold bg-white text-black rounded-full shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.2)] hover:scale-105 transition-all active:scale-95" />
                </SignedOut>

                <SignedIn>
                  <UserButton />
                </SignedIn>
              </div>
            </div>
          </nav>
          <main className="max-w-7xl mx-auto p-4 md:p-8 relative z-10">
            {children}
          </main>
        </InsforgeProvider>
      </body>
    </html>
  );
}
