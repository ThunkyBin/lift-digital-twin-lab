import { Link } from 'react-router-dom';
import Header from '@/components/layout/Header';
import { useI18n } from '@/lib/i18n';

export default function NotFound() {
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-lg px-6 pt-32 text-center">
        <h1 className="text-3xl font-bold text-foreground">404</h1>
        <Link className="mt-4 inline-block text-primary underline" to="/">
          {t('nav.home')}
        </Link>
      </main>
    </div>
  );
}
