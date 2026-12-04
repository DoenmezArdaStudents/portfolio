import { MotionConfig } from 'motion/react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Skills } from './components/Skills'
import { Projects } from './components/Projects'
import { Thesis } from './components/Thesis'
import { WhyMe } from './components/WhyMe'
import { Career } from './components/Career'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { Intro } from './components/Intro'
import { CommandPalette, HackerMode, Toaster } from './components/CommandPalette'
import { Cursor, Marquee, ScrollProgress } from './components/fx'

const marqueeWords = ['Softwareentwicklung', 'TypeScript', 'Vue.js', 'C#', 'Java', 'Python', 'Docker', 'PostgreSQL', 'Scrum', 'Git']

export default function App() {
  return (
    // reducedMotion="user": respektiert die Systemeinstellung "Bewegung reduzieren"
    <MotionConfig reducedMotion="user">
      <Cursor />
      <ScrollProgress />
      <Intro />
      <Header />
      <main id="main">
        <Hero />
        <Marquee words={marqueeWords} />
        <About />
        <Skills />
        <Projects />
        <Thesis />
        <WhyMe />
        <Career />
        <Contact />
      </main>
      <Footer />
      {/* Filmkorn über allem – rein dekorativ, ohne Interaktion */}
      <div aria-hidden="true" className="grain pointer-events-none fixed inset-0 z-[90]" />
      <CommandPalette />
      <Toaster />
      <HackerMode />
    </MotionConfig>
  )
}
