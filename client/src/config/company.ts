const env = import.meta.env;

export const company = {
  name: env.VITE_COMPANY_NAME ?? 'КОМПАНИЯ',
  subtitle: env.VITE_COMPANY_SUBTITLE ?? 'супер',
  edoMailUrl: env.VITE_EDO_MAIL_URL ?? '#',
  emailPlaceholder: env.VITE_EMAIL_PLACEHOLDER ?? 'ivanov.ii@example.ru',
  contacts: [
    {
      key: 'mail',
      label: env.VITE_MAIL_LABEL ?? 'Почта',
      title: env.VITE_MAIL_TITLE ?? 'Электронная почта',
      url: env.VITE_MAIL_URL ?? '#',
      icon: 'mdi-email-outline',
    },
    {
      key: 'secondMail',
      label: env.VITE_EDO_MAIL_LABEL ?? 'Почта 2',
      title: env.VITE_EDO_MAIL_TITLE ?? 'Электронная почта 2',
      icon: 'mdi-email-outline',
    },
    {
      key: 'site',
      label: env.VITE_SITE_LABEL ?? 'Сайт',
      title: env.VITE_SITE_TITLE ?? 'Сайт',
      url: env.VITE_SITE_URL ?? '#',
      icon: 'mdi-web',
    },
    {
      key: 'culture',
      label: env.VITE_CULTURE_LABEL ?? 'Сайт 2',
      title: env.VITE_CULTURE_TITLE ?? 'Сайт 2',
      url: env.VITE_CULTURE_URL ?? '#',
      icon: 'mdi-web',
    },
  ],
};
