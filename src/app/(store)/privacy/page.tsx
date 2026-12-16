import { LegalPage, privacyPolicySections } from '@/screens/legal';

export const metadata = {
  title: 'Политика конфиденциальности — Доставички',
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title='Политика конфиденциальности'
      description='Порядок обработки и защиты персональных данных пользователей сервиса «Доставички».'
      sections={privacyPolicySections}
    />
  );
}
