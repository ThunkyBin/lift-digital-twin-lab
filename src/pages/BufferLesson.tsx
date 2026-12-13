import { Link } from 'react-router-dom';
import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import BufferLab from '@/components/stel/BufferLab';

export default function BufferLesson() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-6xl px-4 pb-8 pt-20">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link to="/learn" className="text-sm font-medium text-primary hover:underline">
            Öğrenme merkezine dön
          </Link>
          <ModuleCompleteButton moduleId="buffer-lab" />
        </div>
        <BufferLab />
      </main>
    </div>
  );
}
