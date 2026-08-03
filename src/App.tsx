import { useCallback, useState } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import {
  getSavedTranslation,
  getUiLang,
  setSavedTranslation,
  setUiLang,
  type UiLang,
} from './lib/storage'
import type { TranslationId } from './lib/translations'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { ReadPage } from './pages/ReadPage'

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
    <HashRouter>
      <div className="app-shell">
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
          <Route path="/about" element={<AboutPage uiLang={uiLang} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </HashRouter>
  )
}
