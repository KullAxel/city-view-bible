export type TranslationId = 'BSB' | 'spa_r09'

export type TranslationOption = {
  id: TranslationId
  label: string
  shortLabel: string
  language: 'en' | 'es'
  englishName: string
  licenseUrl: string
}

export const TRANSLATIONS: TranslationOption[] = [
  {
    id: 'BSB',
    label: 'English · BSB',
    shortLabel: 'EN',
    language: 'en',
    englishName: 'Berean Standard Bible',
    licenseUrl: 'https://berean.bible/',
  },
  {
    id: 'spa_r09',
    label: 'Español · RV1909',
    shortLabel: 'ES',
    language: 'es',
    englishName: 'Reina Valera 1909',
    licenseUrl: 'https://ebible.org/Scriptures/details.php?id=spaRV1909',
  },
]

export const DEFAULT_TRANSLATION: TranslationId = 'BSB'

export function getTranslation(id: string): TranslationOption {
  return TRANSLATIONS.find((t) => t.id === id) ?? TRANSLATIONS[0]
}
