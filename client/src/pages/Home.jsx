import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <section className="hero">
      <p className="eyebrow">Hi, I'm</p>
      <h1>Roney Thomas</h1>
      <p className="lead">
        Software Engineering Technology student building full-stack web applications with React, Node.js, Express and MongoDB.
      </p>
      <ul className="tags" aria-label="How this site is built">
        <li>Tested with Vitest &amp; Cypress</li>
        <li>Deployed automatically with GitHub Actions</li>
      </ul>
      <div className="actions">
        <Link to="/projects" className="button primary">View my projects</Link>
        <Link to="/contact" className="button">Get in touch</Link>
      </div>
    </section>
  )
}
