import { useMemo } from 'react';
import hebrewTranslations from '@/locales/he.json';

type LanguageCode = 'he' | 'en';

const translations: Record<LanguageCode, any> = {
  he: hebrewTranslations,
  en: hebrewTranslations,
};

export function useTranslation(language: LanguageCode = 'he') {
  const t = useMemo(() => {
    const locale = translations[language];

    const translate = (key: string, variables?: Record<string, any>): string => {
      const keys = key.split('.');
      let value: any = locale;

      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k];
        } else {
          return key;
        }
      }

      if (typeof value !== 'string') return key;

      if (variables) {
        let result = value;
        for (const [varKey, varValue] of Object.entries(variables)) {
          result = result.replace(`{${varKey}}`, String(varValue));
        }
        return result;
      }

      return value;
    };

    return translate;
  }, [language]);

  return t;
}
