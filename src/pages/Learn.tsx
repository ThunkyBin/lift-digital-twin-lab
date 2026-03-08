import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { BookOpen, ChevronRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

const scenarios = [
  {
    id: 1,
    title: 'Asansörü Tanı',
    description: 'Bir asansörün temel bileşenlerini, mekanik ve elektriksel parçalarını tanıyın.',
    level: 'Başlangıç',
    duration: '15 dk',
    link: '/simulator',
  },
  {
    id: 2,
    title: 'Kumanda Panosu Elemanlarını Öğren',
    description: 'Kontaktör, röle, sigorta, sürücü ve kumanda kartı gibi pano bileşenlerini keşfedin.',
    level: 'Başlangıç',
    duration: '20 dk',
    link: '/panel',
  },
  {
    id: 3,
    title: 'Emniyet Zincirini Takip Et',
    description: 'Güvenlik kontaklarının seri bağlantısını ve her birinin işlevini anlayın.',
    level: 'Orta',
    duration: '25 dk',
    link: '/simulator',
  },
  {
    id: 4,
    title: 'Kapı Devresi Arızasını Bul',
    description: 'Kapı kilidi, fotosel ve kapı operatörü arızalarını teşhis etmeyi öğrenin.',
    level: 'Orta',
    duration: '30 dk',
    link: '/faults',
  },
  {
    id: 5,
    title: 'Motor Sürücü Mantığını Anla',
    description: 'VVVF sürücü, encoder geri beslemesi ve fren sekansını öğrenin.',
    level: 'İleri',
    duration: '35 dk',
    link: '/simulator',
  },
  {
    id: 6,
    title: 'Periyodik Kontrolde Nelere Bakılır',
    description: 'Denetim kontrol listesi üzerinden pratik yapın.',
    level: 'Orta',
    duration: '20 dk',
    link: '/inspection',
  },
];

const levelColors: Record<string, string> = {
  'Başlangıç': 'bg-safety-green/10 text-safety-green',
  'Orta': 'bg-safety-yellow/10 text-safety-yellow',
  'İleri': 'bg-safety-red/10 text-safety-red',
};

const Learn = () => (
  <div className="min-h-screen bg-background">
    <Header />
    <div className="pt-14 max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-foreground">Öğrenme Merkezi</h1>
          <p className="text-xs text-muted-foreground">Senaryo bazlı öğrenme modülleri</p>
        </div>
      </div>

      <div className="grid gap-3">
        {scenarios.map(s => (
          <Link
            key={s.id}
            to={s.link}
            className="industrial-panel flex items-center gap-4 px-4 py-4 hover:bg-secondary/20 transition-colors group"
          >
            <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0 group-hover:bg-primary/10 transition-colors">
              <Play className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium text-foreground">{s.title}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.description}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`safety-badge ${levelColors[s.level]}`}>{s.level}</span>
              <span className="text-[10px] font-mono text-muted-foreground">{s.duration}</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-6 flex justify-end">
        <ModuleCompleteButton moduleId="learn" />
      </div>
    </div>
  </div>
);

export default Learn;
