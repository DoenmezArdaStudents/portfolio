import { MotionConfig } from 'motion/react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Skills } from './components/Skills'
import { Projects } from './components/Projects'
import { Thesis } from './components/Thesis'
import { WhyMe } from './components/WhyMe'
import { Education } from './components/Education'
import { Experience } from './components/Experience'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'

export default function App() {
  return (
    // reducedMotion="user": respektiert die Systemeinstellung "Bewegung reduzieren"
    <MotionConfig reducedMotion="user">
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Thesis />
        <WhyMe />
        <Education />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  )
}
