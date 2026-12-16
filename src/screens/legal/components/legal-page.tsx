import { ROUTES } from '@/shared/config';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui';
import { FileTextIcon } from 'lucide-react';
import Link from 'next/link';
import { LEGAL_UPDATED_AT } from '../legal-content';
import type { LegalSection } from '../types';

type LegalPageProps = {
  title: string;
  description: string;
  sections: LegalSection[];
};

const documentLinks = [
  { href: ROUTES.PRIVACY_POLICY, label: 'Политика конфиденциальности' },
  { href: ROUTES.USER_AGREEMENT, label: 'Пользовательское соглашение' },
];

export const LegalPage = ({ title, description, sections }: LegalPageProps) => {
  return (
    <div className='container mx-auto flex max-w-5xl flex-col gap-6 px-2'>
      <Card>
        <CardHeader className='border-b'>
          <div className='flex items-center gap-2 text-xs font-medium text-muted-foreground'>
            <FileTextIcon className='size-4 text-primary' />
            Документы сервиса · редакция от {LEGAL_UPDATED_AT}
          </div>
          <CardTitle className='mt-2 text-2xl'>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className='flex flex-col gap-8'>
          <nav className='flex flex-wrap gap-x-5 gap-y-2 text-sm'>
            <Link href={ROUTES.STORE} className='text-primary underline underline-offset-4'>
              На главную
            </Link>
            {documentLinks.map(link => (
              <Link key={link.href} href={link.href} className='text-primary underline underline-offset-4'>
                {link.label}
              </Link>
            ))}
          </nav>

          {sections.map(section => (
            <section key={section.title} className='flex flex-col gap-3'>
              <h2 className='text-lg font-semibold'>{section.title}</h2>
              {section.paragraphs.map(paragraph => (
                <p key={paragraph} className='text-sm leading-relaxed text-muted-foreground'>
                  {paragraph}
                </p>
              ))}
              {section.items && (
                <ul className='flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-muted-foreground'>
                  {section.items.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {section.paragraphsTail?.map(paragraph => (
                <p key={paragraph} className='text-sm leading-relaxed text-muted-foreground'>
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
