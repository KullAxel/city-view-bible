import { Link } from 'react-router-dom'
import { t } from '../lib/i18n'
import type { UiLang } from '../lib/storage'
import { TRANSLATIONS } from '../lib/translations'

type Props = {
  uiLang: UiLang
}

export function AboutPage({ uiLang }: Props) {
  return (
    <div className="page about-page">
      <header className="read-toolbar">
        <Link to="/" className="btn btn-ghost">
          ← {t(uiLang, 'home')}
        </Link>
      </header>

      <section className="panel">
        <p className="brand-mark">City View Church</p>
        <h1>{t(uiLang, 'aboutTitle')}</h1>
        <p>{t(uiLang, 'aboutBody')}</p>
        <p className="muted">{t(uiLang, 'installHint')}</p>
      </section>

      <section className="panel">
        <h2>{t(uiLang, 'licensesTitle')}</h2>
        <p>{t(uiLang, 'poweredBy')}</p>
        <ul className="license-list">
          {TRANSLATIONS.map((translation) => (
            <li key={translation.id}>
              <strong>{translation.englishName}</strong>
              <span> ({translation.label})</span>
              <br />
              <a href={translation.licenseUrl} target="_blank" rel="noreferrer">
                {translation.licenseUrl}
              </a>
            </li>
          ))}
          <li>
            <strong>HelloAO Free Use Bible API</strong>
            <br />
            <a href="https://bible.helloao.org/" target="_blank" rel="noreferrer">
              https://bible.helloao.org/
            </a>
          </li>
          <li>
            <strong>City View Church</strong>
            <br />
            <a href="https://www.cityviewsd.com" target="_blank" rel="noreferrer">
              https://www.cityviewsd.com
            </a>
          </li>
        </ul>
      </section>
    </div>
  )
}
