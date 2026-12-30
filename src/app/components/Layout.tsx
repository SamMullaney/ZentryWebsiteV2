import { Outlet, ScrollRestoration } from "react-router";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { ChatBot } from "./ChatBot";
import { PinArtBackground } from "./PinArtBackground";

export function Layout() {
  return (
    <div className="isolate overflow-x-clip min-h-screen flex flex-col bg-[#f7f5ef]">
      <PinArtBackground />
      <Navigation />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ChatBot />
      <ScrollRestoration />
    </div>
  );
}
