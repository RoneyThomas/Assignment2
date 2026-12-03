import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import PrivateRoute from './components/PrivateRoute.jsx'
import Home from './pages/Home.jsx'

// Every page except Home is loaded on demand, so the first visit downloads less JavaScript
const About = lazy(() => import('./pages/About.jsx'))
const Projects = lazy(() => import('./pages/Projects.jsx'))
const Education = lazy(() => import('./pages/Education.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Signup = lazy(() => import('./pages/Signup.jsx'))
const Signin = lazy(() => import('./pages/Signin.jsx'))
const Messages = lazy(() => import('./pages/Messages.jsx'))
const Users = lazy(() => import('./pages/Users.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

const page = (element) => <Suspense fallback={<p className="muted">Loading…</p>}>{element}</Suspense>

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={page(<About />)} />
        <Route path="/projects" element={page(<Projects />)} />
        <Route path="/education" element={page(<Education />)} />
        <Route path="/contact" element={page(<Contact />)} />
        <Route path="/signup" element={page(<Signup />)} />
        <Route path="/signin" element={page(<Signin />)} />
        <Route path="/profile" element={<PrivateRoute>{page(<Profile />)}</PrivateRoute>} />
        <Route path="/messages" element={<PrivateRoute adminOnly>{page(<Messages />)}</PrivateRoute>} />
        <Route path="/users" element={<PrivateRoute adminOnly>{page(<Users />)}</PrivateRoute>} />
        <Route path="*" element={page(<NotFound />)} />
      </Route>
    </Routes>
  )
}
