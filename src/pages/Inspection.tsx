import Header from '@/components/layout/Header';
import { Shield, CheckCircle, Circle, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

interface CheckItem {
  id: string;
  category: string;
  item: string;
  standard: string;
  checked: boolean;
  status: 'ok' | 'fail' | 'unchecked';
}

const initialChecklist: CheckItem[] = [
  { id: '1', category: 'Kapı Güvenliği', item: 'Kat kapısı kilit kavrama mesafesi (min 7mm)', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '2', category: 'Kapı Güvenliği', item: 'Kapı kilidi elektrik kontağı çalışıyor', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '3', category: 'Kapı Güvenliği', item: 'Fotosel/ışık perdesi fonksiyonu', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '4', category: 'Kapı Güvenliği', item: 'Kapı kapanma kuvveti (max 150N)', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '5', category: 'Emniyet Zinciri', item: 'Tüm emniyet kontakları seri bağlı ve fonksiyonel', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '6', category: 'Emniyet Zinciri', item: 'Regülatör kontağı çalışıyor', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '7', category: 'Emniyet Zinciri', item: 'Kuyu dibi stop butonu çalışıyor', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '8', category: 'Emniyet Zinciri', item: 'Kabin üstü stop ve revizyon çalışıyor', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '9', category: 'Alarm ve Haberleşme', item: 'Alarm butonu çalışıyor', standard: 'EN 81-28', checked: false, status: 'unchecked' },
  { id: '10', category: 'Alarm ve Haberleşme', item: 'Çift yönlü haberleşme sistemi fonksiyonel', standard: 'EN 81-28', checked: false, status: 'unchecked' },
  { id: '11', category: 'Mekanik', item: 'Tampon mesafesi uygun', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '12', category: 'Mekanik', item: 'Fren tutma testi başarılı', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '13', category: 'Mekanik', item: 'Halat durumu uygun (tel kopma yok)', standard: 'EN 12385', checked: false, status: 'unchecked' },
  { id: '14', category: 'Mekanik', item: 'Seviyeleme doğruluğu (±10mm)', standard: 'EN 81-70', checked: false, status: 'unchecked' },
  { id: '15', category: 'Elektrik', item: 'Pano düzeni ve etiketleme uygun', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: '16', category: 'Elektrik', item: 'Topraklama sürekliliği', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '17', category: 'Elektrik', item: 'Kaçak akım koruma çalışıyor', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '18', category: 'Genel', item: 'Kapasite etiketi mevcut ve doğru', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: '19', category: 'Genel', item: 'Acil aydınlatma çalışıyor', standard: 'EN 81-20', checked: false, status: 'unchecked' },
  { id: '20', category: 'Genel', item: 'Kurtarıcı (ARD) test edildi', standard: 'EN 81-20', checked: false, status: 'unchecked' },
];

const Inspection = () => {
  const [checklist, setChecklist] = useState(initialChecklist);

  const toggleStatus = (id: string) => {
    setChecklist(prev => prev.map(item => {
      if (item.id !== id) return item;
      const next = item.status === 'unchecked' ? 'ok' : item.status === 'ok' ? 'fail' : 'unchecked';
      return { ...item, status: next, checked: next !== 'unchecked' };
    }));
  };

  const categories = [...new Set(checklist.map(c => c.category))];
  const total = checklist.length;
  const checked = checklist.filter(c => c.checked).length;
  const passed = checklist.filter(c => c.status === 'ok').length;
  const failed = checklist.filter(c => c.status === 'fail').length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-safety-blue/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-safety-blue" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">Denetim Eğitimi</h1>
            <p className="text-xs text-muted-foreground">Periyodik kontrol kontrol listesi</p>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <div className="industrial-panel p-3 text-center">
            <div className="text-xl font-bold text-foreground">{total}</div>
            <div className="text-[10px] text-muted-foreground">Toplam</div>
          </div>
          <div className="industrial-panel p-3 text-center">
            <div className="text-xl font-bold text-primary">{checked}</div>
            <div className="text-[10px] text-muted-foreground">Kontrol Edildi</div>
          </div>
          <div className="industrial-panel p-3 text-center">
            <div className="text-xl font-bold text-safety-green">{passed}</div>
            <div className="text-[10px] text-muted-foreground">Uygun</div>
          </div>
          <div className="industrial-panel p-3 text-center">
            <div className="text-xl font-bold text-safety-red">{failed}</div>
            <div className="text-[10px] text-muted-foreground">Uygun Değil</div>
          </div>
        </div>

        {/* Checklist */}
        {categories.map(cat => (
          <div key={cat} className="mb-4">
            <h3 className="text-xs font-bold text-foreground mb-2 px-1">{cat}</h3>
            <div className="industrial-panel divide-y divide-border/50">
              {checklist.filter(c => c.category === cat).map(item => (
                <button
                  key={item.id}
                  onClick={() => toggleStatus(item.id)}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-left hover:bg-secondary/20 transition-colors"
                >
                  {item.status === 'ok' ? (
                    <CheckCircle className="w-4 h-4 text-safety-green flex-shrink-0" />
                  ) : item.status === 'fail' ? (
                    <AlertTriangle className="w-4 h-4 text-safety-red flex-shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <span className={`text-xs flex-1 ${item.status === 'fail' ? 'text-safety-red' : 'text-foreground'}`}>
                    {item.item}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground">{item.standard}</span>
                </button>
              ))}
            </div>
          </div>
        ))}

        <p className="text-[10px] text-muted-foreground mt-4 italic">
          Tıklayarak durumu değiştirebilirsiniz: Kontrol edilmedi → Uygun → Uygun Değil
        </p>
      </div>
    </div>
  );
};

export default Inspection;
