import { LegalPage, userAgreementSections } from '@/screens/legal';

export const metadata = {
  title: 'Пользовательское соглашение — Доставички',
};

export default function UserAgreementPage() {
  return (
    <LegalPage
      title='Пользовательское соглашение'
      description='Условия использования сервиса «Доставички» и взаимодействия с ним пользователей.'
      sections={userAgreementSections}
    />
  );
}
