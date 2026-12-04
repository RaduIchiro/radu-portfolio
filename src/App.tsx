import { About } from "./components/About";
import { Contact } from "./components/Contact";
import { Education } from "./components/Education";
import { Experience } from "./components/Experience";
import { GlobeBackground } from "./components/GlobeBackground";
import { Hero } from "./components/Hero";
import { Loader } from "./components/Loader";
import { MenuBar } from "./components/MenuBar";
import { Skills } from "./components/Skills";
import { PrefsProvider, usePrefs } from "./hooks/usePrefs";
import { useReveal } from "./hooks/useReveal";
import { useSmoothScroll } from "./hooks/useSmoothScroll";

function Page() {
  const { lang } = usePrefs();
  useReveal(lang);
  return (
    <>
      <GlobeBackground />
      <Loader />
      <MenuBar />
      <main id="top">
        <Hero />
        <About />
        <Experience />
        <Skills />
        <Education />
        <Contact />
      </main>
    </>
  );
}

export function App() {
  useSmoothScroll();
  return (
    <PrefsProvider>
      <Page />
    </PrefsProvider>
  );
}
