import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout.tsx'
import { AboutPage } from './pages/AboutPage.tsx'
import { CollaboratePage } from './pages/CollaboratePage.tsx'
import { DirectoryPage } from './pages/DirectoryPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { OrganizationProfilePage } from './pages/OrganizationProfilePage.tsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/directory" element={<DirectoryPage />} />
        <Route path="/directory/:slug" element={<OrganizationProfilePage />} />
        <Route path="/collaborate" element={<CollaboratePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
