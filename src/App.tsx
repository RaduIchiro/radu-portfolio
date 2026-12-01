import { About } from "./components/About";
import { ChipPiles } from "./components/ChipPiles";
import { DecoDivider } from "./components/DecoDivider";
import { Contact } from "./components/Contact";
import { Education } from "./components/Education";
import { Footer } from "./components/Footer";
import { GoldDust } from "./components/GoldDust";
import { Hand } from "./components/Hand";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { PrefsProvider } from "./hooks/usePrefs";

export function App() {
  return (
    <PrefsProvider>
      <GoldDust />
      <Header />
      <main id="top">
        <Hero />
        <About />
        <DecoDivider />
        <Hand />
        <DecoDivider />
        <ChipPiles />
        <DecoDivider />
        <Education />
        <DecoDivider />
        <Contact />
      </main>
      <Footer />
    </PrefsProvider>
  );
}
