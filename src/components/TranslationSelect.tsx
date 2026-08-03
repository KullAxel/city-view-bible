import { TRANSLATIONS, type TranslationId } from '../lib/translations'
import { t } from '../lib/i18n'
import type { UiLang } from '../lib/storage'

type Props = {
  value: TranslationId
  uiLang: UiLang
  onChange: (id: TranslationId) => void
}

export function TranslationSelect({ value, uiLang, onChange }: Props) {
  return (
    <label className="select-field">
      <span>{t(uiLang, 'translation')}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as TranslationId)}
      >
        {TRANSLATIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
