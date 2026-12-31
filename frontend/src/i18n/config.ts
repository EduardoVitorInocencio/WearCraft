import i18next, {
  type InitOptions,
  type PostProcessorModule,
  type Resource,
  type i18n as I18nInstance,
} from 'i18next';
import { initReactI18next } from 'react-i18next';

import enAccount from './locales/en/account.json' with { type: 'json' };
import enAi from './locales/en/ai.json' with { type: 'json' };
import enCommon from './locales/en/common.json' with { type: 'json' };
import enDesigns from './locales/en/designs.json' with { type: 'json' };
import enErrors from './locales/en/errors.json' with { type: 'json' };
import enExport from './locales/en/export.json' with { type: 'json' };
import enStudio from './locales/en/studio.json' with { type: 'json' };

import ptBrAccount from './locales/pt-BR/account.json' with { type: 'json' };
import ptBrAi from './locales/pt-BR/ai.json' with { type: 'json' };
import ptBrCommon from './locales/pt-BR/common.json' with { type: 'json' };
import ptBrDesigns from './locales/pt-BR/designs.json' with { type: 'json' };
import ptBrErrors from './locales/pt-BR/errors.json' with { type: 'json' };
import ptBrExport from './locales/pt-BR/export.json' with { type: 'json' };
import ptBrStudio from './locales/pt-BR/studio.json' with { type: 'json' };

export const SUPPORTED_LOCALES = ['en', 'pt-BR'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const FALLBACK_LOCALE: SupportedLocale = 'en';

export const I18N_NAMESPACES = [
  'common',
  'studio',
  'ai',
  'designs',
  'export',
  'account',
  'errors',
] as const;

export type I18nNamespace = (typeof I18N_NAMESPACES)[number];

export const DEFAULT_I18N_NAMESPACE: I18nNamespace = 'common';

export interface MissingTranslationEvent {
  readonly locale: string;
  readonly namespace: string;
  readonly key: string;
  readonly fellBackToEnglish: boolean;
}

export type MissingTranslationLogger = (event: MissingTranslationEvent) => void;

export const defaultLocaleResources: Resource = {
  en: {
    common: enCommon,
    studio: enStudio,
    ai: enAi,
    designs: enDesigns,
    export: enExport,
    account: enAccount,
    errors: enErrors,
  },
  'pt-BR': {
    common: ptBrCommon,
    studio: ptBrStudio,
    ai: ptBrAi,
    designs: ptBrDesigns,
    export: ptBrExport,
    account: ptBrAccount,
    errors: ptBrErrors,
  },
};

export function normalizeLocale(rawLocale?: string | null): SupportedLocale {
  if (!rawLocale) return FALLBACK_LOCALE;
  const trimmed = rawLocale.trim().toLowerCase();
  if (trimmed === 'pt-br' || trimmed === 'pt' || trimmed.startsWith('pt-')) {
    return 'pt-BR';
  }
  return 'en';
}

export function defaultMissingTranslationLogger(
  event: MissingTranslationEvent,
): void {
  const suffix = event.fellBackToEnglish
    ? ` (fell back to "${FALLBACK_LOCALE}")`
    : ' (no English fallback found)';
  console.warn(
    `[i18n] Missing translation key "${event.namespace}:${event.key}" for locale "${event.locale}"${suffix}.`,
  );
}

export interface CreateI18nOptions {
  initialLocale?: string;
  resources?: Resource;
  onMissingTranslation?: MissingTranslationLogger;
}

const FALLBACK_LOGGER_PROCESSOR = 'wearcraftMissingFallbackLogger' as const;

export function createWearCraftI18nSync(
  options: CreateI18nOptions = {},
): I18nInstance {
  const instance = i18next.createInstance();
  const logger = options.onMissingTranslation ?? defaultMissingTranslationLogger;
  const initialLocale = normalizeLocale(options.initialLocale);

  const fallbackPostProcessor: PostProcessorModule = {
    type: 'postProcessor',
    name: FALLBACK_LOGGER_PROCESSOR,
    process(value, key, opts) {
      const activeLocale = normalizeLocale(
        typeof opts?.lng === 'string' ? opts.lng : instance.language,
      );
      if (activeLocale === FALLBACK_LOCALE) {
        return value;
      }

      const rawKey = Array.isArray(key) ? key[0] : key;
      if (typeof rawKey !== 'string' || rawKey.length === 0) {
        return value;
      }

      let namespace: string =
        typeof opts?.ns === 'string'
          ? opts.ns
          : Array.isArray(opts?.ns) && typeof opts.ns[0] === 'string'
            ? opts.ns[0]
            : DEFAULT_I18N_NAMESPACE;
      let cleanKey = rawKey;

      const sepIndex = rawKey.indexOf(':');
      if (sepIndex > 0) {
        namespace = rawKey.slice(0, sepIndex);
        cleanKey = rawKey.slice(sepIndex + 1);
      }

      const existsInActive = instance.exists(cleanKey, {
        lng: activeLocale,
        ns: namespace,
        fallbackLng: false,
      });

      if (!existsInActive) {
        const existsInFallback = instance.exists(cleanKey, {
          lng: FALLBACK_LOCALE,
          ns: namespace,
          fallbackLng: false,
        });
        if (existsInFallback) {
          logger({
            locale: activeLocale,
            namespace,
            key: cleanKey,
            fellBackToEnglish: true,
          });
        }
      }

      return value;
    },
  };

  const initOptions: InitOptions = {
    lng: initialLocale,
    fallbackLng: FALLBACK_LOCALE,
    supportedLngs: [...SUPPORTED_LOCALES],
    ns: [...I18N_NAMESPACES],
    defaultNS: DEFAULT_I18N_NAMESPACE,
    resources: options.resources ?? defaultLocaleResources,
    initAsync: false,
    returnEmptyString: false,
    interpolation: {
      escapeValue: false,
    },
    saveMissing: true,
    saveMissingTo: 'current',
    postProcess: [FALLBACK_LOGGER_PROCESSOR],
    missingKeyHandler(lngs, ns, key) {
      const locale =
        Array.isArray(lngs) && typeof lngs[0] === 'string'
          ? lngs[0]
          : normalizeLocale(instance.language);
      logger({
        locale,
        namespace: ns,
        key,
        fellBackToEnglish: false,
      });
    },
  };

  void instance
    .use(initReactI18next)
    .use(fallbackPostProcessor)
    .init(initOptions);

  return instance;
}

export async function createWearCraftI18n(
  options: CreateI18nOptions = {},
): Promise<I18nInstance> {
  return createWearCraftI18nSync(options);
}

export const i18n: I18nInstance = createWearCraftI18nSync({
  initialLocale: FALLBACK_LOCALE,
});
