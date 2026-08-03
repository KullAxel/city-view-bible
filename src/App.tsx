import { useCallback, useState } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppNav } from './components/AppNav'
import { AuthProvider } from './context/AuthContext'
import {
  getSavedTranslation,
  getUiLang,
  setSavedTranslation,
  setUiLang,
  type UiLang,
} from './lib/storage'
import type { TranslationId } from './lib/translations'
import { AboutPage } from './pages/AboutPage'
import { AccountPage } from './pages/AccountPage'
import { AuthPage } from './pages/AuthPage'
import { CommunityPage } from './pages/CommunityPage'
import { HomePage } from './pages/HomePage'
import { ReadPage } from './pages/ReadPage'
import { StudiesPage } from './pages/StudiesPage'
import { StudyPage } from './pages/StudyPage'

export default function App() {
  const [translationId, setTranslationId] = useState<TranslationId>(() =>
    getSavedTranslation(),
  )
  const [uiLang, setUiLangState] = useState<UiLang>(() => getUiLang())

  const handleTranslationChange = useCallback((id: TranslationId) => {
    setTranslationId(id)
    setSavedTranslation(id)
  }, [])

  const handleUiLangChange = useCallback((lang: UiLang) => {
    setUiLangState(lang)
    setUiLang(lang)
  }, [])

  return (
    <AuthProvider>
      <HashRouter>
        <div className="app-shell">
          <AppNav />
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  translationId={translationId}
                  uiLang={uiLang}
                  onTranslationChange={handleTranslationChange}
                  onUiLangChange={handleUiLangChange}
                />
              }
            />
            <Route
              path="/read/:translationId/:bookId/:chapter/:verse?"
              element={
                <ReadPage
                  translationId={translationId}
                  uiLang={uiLang}
                  onTranslationChange={handleTranslationChange}
                />
              }
            />
            <Route path="/studies" element={<StudiesPage />} />
            <Route path="/study/:studyId" element={<StudyPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/about" element={<AboutPage uiLang={uiLang} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </HashRouter>
    </AuthProvider>
  )
}
