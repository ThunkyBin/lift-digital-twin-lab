import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Wrench, X, AlertTriangle, CheckCircle2, Zap, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';

// ═══════════════════════════════════════
// TYPES & DATA
// ═══════════════════════════════════════
type ToolCategory = 'hand' | 'electrical' | 'measurement' | 'safety' | 'special';

interface Tool {
  id: string;
  name: string;
  nameEn: string;
  category: ToolCategory;
  icon: string;
  description: string;
  usage: string;
  whereUsed: string[];
  tips: string[];
  warnings: string[];
  specs?: string;
}

const categoryLabels: Record<ToolCategory, { name: string; icon: string; color: string }> = {
  hand: { name: 'El Aletleri', icon: '🔧', color: 'hsl(var(--primary))' },
  electrical: { name: 'Elektrik Aletleri', icon: '⚡', color: 'hsl(var(--accent))' },
  measurement: { name: 'Ölçüm Aletleri', icon: '📏', color: 'hsl(var(--safety-blue, 210 70% 50%))' },
  safety: { name: 'Güvenlik Ekipmanları', icon: '🛡️', color: 'hsl(var(--safety-green, 142 60% 45%))' },
  special: { name: 'Özel Aletler', icon: '🔩', color: 'hsl(var(--copper, 25 70% 45%))' },
};

const tools: Tool[] = [
  // Hand tools
  {
    id: 'screwdriver-flat', name: 'Düz Tornavida', nameEn: 'Flat Screwdriver', category: 'hand', icon: '🪛',
    description: 'Düz başlı vidaları sıkmak/sökmek için kullanılır. Klemens bağlantılarında en çok kullanılan alettir.',
    usage: 'Klemens vida kapağını saat yönünde çevirerek sıkın. Kablo ucunu klemense yerleştirdikten sonra vida ile sabitleyin.',
    whereUsed: ['Klemens bağlantıları', 'Sigorta tabanları', 'Röle soketleri', 'DIN ray kilitleri'],
    tips: ['Vida boyutuna uygun tornavida seçin — küçük tornavida büyük vidayı bozar', 'İzoleli tornavida kullanın (VDE onaylı)', 'Klemens vidasını aşırı sıkmayın — kablo kopabilir'],
    warnings: ['Enerji altında çalışırken mutlaka izoleli tornavida kullanın', '1000V izolasyon sınıfı kontrol edin'],
    specs: 'VDE 1000V izoleli, 3-8mm uç',
  },
  {
    id: 'screwdriver-phillips', name: 'Yıldız Tornavida', nameEn: 'Phillips Screwdriver', category: 'hand', icon: '🪛',
    description: 'Yıldız (çarpı) başlı vidalar için. Cihaz montaj vidalarında ve kapak vidalarında kullanılır.',
    usage: 'Vida kafasına düzgün oturtun, basarak çevirin. Yanlış boyut vida kafasını bozar.',
    whereUsed: ['Cihaz kapakları', 'VVVF sürücü montajı', 'PLC montajı', 'Kapı operatörü'],
    tips: ['PH1 ve PH2 boyutlarını mutlaka bulundurun', 'Manyetik uçlu tercih edin — dar alanlarda vida düşmesini önler'],
    warnings: ['Yanlış boyut uç kullanmak vida kafasını yuvarlaklaştırır'],
    specs: 'PH1, PH2 VDE izoleli',
  },
  {
    id: 'pliers', name: 'Karga Burun Pense', nameEn: 'Long Nose Pliers', category: 'hand', icon: '🔧',
    description: 'Kablo bükme, küçük parça tutma ve dar alanlarda çalışma için ideal uzun burunlu pense.',
    usage: 'Kablo ucunu halka şeklinde bükmek veya dar klemens aralıklarında kablo yerleştirmek için kullanılır.',
    whereUsed: ['Kablo ucu bükme', 'Küçük parça tutma', 'Yüksük takma', 'Dar alan çalışması'],
    tips: ['Kablo ucunu saat yönünde halka yapın — vida yönüyle aynı olsun', 'Kablo kesme bölümünü ince teller için kullanın'],
    warnings: ['Enerji altında kullanmayın — izolasyonu pense için yeterli değildir'],
    specs: '160-200mm, izoleli saplar',
  },
  {
    id: 'wire-stripper', name: 'Kablo Soyucu', nameEn: 'Wire Stripper', category: 'hand', icon: '✂️',
    description: 'Kablo izolasyonunu damar kabloya zarar vermeden soymak için özel alet.',
    usage: 'Kablo kesitine uygun deliği seçin, kabloyu yerleştirin, sıkıp çekin. İzolasyon temiz çıkar.',
    whereUsed: ['Tüm kablo bağlantı işleri', 'Pano içi kablolama', 'Motor bağlantısı'],
    tips: ['Kesit ayarını doğru yapın — büyük delik izolasyonu soymaz, küçük delik damarı keser', 'Soyma uzunluğu 8-10mm olmalı'],
    warnings: ['Çok kısa soyarsanız klemens teması olmaz, çok uzun soyarsanız kısa devre riski artar'],
    specs: '0.5-6mm² otomatik',
  },
  {
    id: 'crimper', name: 'Yüksük Pensesi', nameEn: 'Crimping Tool', category: 'hand', icon: '🔧',
    description: 'Kablo ucuna yüksük (ferrule) takmak için özel krimpleme aleti. Güvenli bağlantı için şart.',
    usage: 'Uygun boyut yüksüğü kablo ucuna geçirin, krimpleme pensesiyle sıkın. Yüksük kabloya sıkıca oturmalı.',
    whereUsed: ['Tüm klemens bağlantıları', 'VVVF sürücü terminalleri', 'PLC giriş/çıkış bağlantıları'],
    tips: ['Yüksük rengi = kablo kesiti: Kırmızı=1mm², Mavi=2.5mm², Siyah=1.5mm²', 'Çift girişli yüksükler iki kabloyu tek klemense bağlar'],
    warnings: ['Yüksüksüz bağlantı tehlikelidir — kablo telleri dağılır ve kısa devre riski oluşur'],
    specs: '0.25-10mm² yüksük seti',
  },
  // Electrical
  {
    id: 'voltage-tester', name: 'Gerilim Test Kalemi', nameEn: 'Voltage Tester', category: 'electrical', icon: '🖊️',
    description: 'Bir noktada gerilim olup olmadığını kontrol eden basit alet. Panoda enerji kontrolü için ilk adım.',
    usage: 'Ucunu kabloya veya klemense dokundurarak ışığın yanıp yanmadığını kontrol edin.',
    whereUsed: ['Enerji kontrolü', 'Faz tespiti', 'Klemens gerilim kontrolü'],
    tips: ['Çift kutuplu test cihazı (Duspol) tek kutupludan daha güvenilirdir', 'Her ölçümden önce bilinen gerilimde test edin'],
    warnings: ['Tek kutuplu kalem yanlış okuma verebilir — hayatınızı buna bağlamayın', 'CAT III/IV sınıfı olmalı'],
    specs: 'CAT IV 600V, çift kutuplu',
  },
  {
    id: 'multimeter', name: 'Dijital Multimetre', nameEn: 'Digital Multimeter', category: 'measurement', icon: '📊',
    description: 'Gerilim (V), akım (A), direnç (Ω) ve süreklilik ölçen en önemli ölçüm aleti.',
    usage: 'Kırmızı probu V/Ω girişine, siyah probu COM girişine takın. Ölçüm modunu seçin. Probları ölçüm noktalarına dokundurun.',
    whereUsed: ['Gerilim ölçümü', 'Motor sargı direnci', 'Sigorta kontrolü', 'Kablo sürekliliği', 'Encoder besleme kontrolü'],
    tips: ['AC/DC seçimini doğru yapın', 'Direnç ölçerken devreyi enerjisiz yapın', 'Süreklilik modu kablo kopuğu bulmada en hızlı yöntemdir'],
    warnings: ['Akım ölçümünde probu seri bağlayın — paralel bağlarsanız kısa devre olur!', 'CAT III minimum olmalı'],
    specs: 'CAT III 600V, True RMS',
  },
  {
    id: 'clamp-meter', name: 'Pensampermetre', nameEn: 'Clamp Meter', category: 'measurement', icon: '🔌',
    description: 'Kabloyu kesmeden, üzerine kelepçeyi geçirerek akım ölçen alet. Motor akımı kontrolünde kullanılır.',
    usage: 'Kelepçeyi açın, tek bir iletkenin etrafına geçirin, değeri okuyun. Çok fazlı kabloda toplam 0 okur.',
    whereUsed: ['Motor akımı ölçümü', 'Faz dengesi kontrolü', 'Kaçak akım tespiti', 'Kontaktör akım kontrolü'],
    tips: ['Tek iletken ölçün — çok damarlı kablonun etrafına geçirirseniz 0 okur', '3 fazı tek tek ölçüp karşılaştırın — dengesizlik motor arızası belirtisidir'],
    warnings: ['Yüksek akımlı devrelerde kelepçeyi kapatırken dikkatli olun'],
    specs: 'AC/DC 400A, CAT III',
  },
  {
    id: 'megger', name: 'Megometre (İzolasyon Test)', nameEn: 'Insulation Tester', category: 'measurement', icon: '⚡',
    description: 'Motor ve kablo izolasyon direncini ölçen alet. Sargı-gövde arası kaçak kontrolünde kullanılır.',
    usage: 'Motor bağlantılarını sökün. Bir probu sargıya, diğerini gövdeye bağlayın. 500V DC uygulayarak izolasyon direncini okuyun.',
    whereUsed: ['Motor izolasyon testi', 'Kablo izolasyon kontrolü', 'Periyodik bakım ölçümü'],
    tips: ['Minimum 1MΩ olmalı — altıysa motor sargısı nemli veya bozuk', 'Ölçüm öncesi motorun enerjisiz ve deşarj olduğundan emin olun'],
    warnings: ['500-1000V DC üretir — ölçüm sırasında temastan kaçının!', 'Elektronik cihazları (VVVF, PLC) bağlı bırakmayın — zarar verir'],
    specs: '500V/1000V DC, 0-2000MΩ',
  },
  // Safety
  {
    id: 'helmet', name: 'Baret', nameEn: 'Safety Helmet', category: 'safety', icon: '⛑️',
    description: 'Kuyu içinde ve makine dairesinde baş koruma. Düşen cisim ve çarpma riski olan tüm alanlarda zorunlu.',
    usage: 'İç takımı başa göre ayarlayın. Çene kayışını takın. Çatlak veya hasarlı bareti kullanmayın.',
    whereUsed: ['Asansör kuyusu', 'Makine dairesi', 'Montaj alanı'],
    tips: ['5 yıldan eski bareti değiştirin — UV ışığı plastiği zayıflatır', 'Elektrikçi bareti (Class E) tercih edin'],
    warnings: ['Baretsiz kuyu içine kesinlikle girmeyin'],
    specs: 'EN 397, Class E (20kV)',
  },
  {
    id: 'gloves', name: 'İzoleli Eldiven', nameEn: 'Insulated Gloves', category: 'safety', icon: '🧤',
    description: 'Enerji altında çalışırken el koruması. Gerilim sınıfına göre seçilir.',
    usage: 'Kullanmadan önce şişirme testi yapın — hava kaçırıyorsa kullanmayın. Deri üst eldiven ile birlikte kullanın.',
    whereUsed: ['Pano içi çalışma', 'Sigorta değişimi', 'Enerji altında ölçüm'],
    tips: ['Class 00 = 500V, Class 0 = 1000V — asansör panosu için Class 0 yeterli', 'Her kullanımdan önce görsel kontrol yapın'],
    warnings: ['Delinmiş, çatlak veya süresi dolmuş eldiveni kesinlikle kullanmayın'],
    specs: 'Class 0, 1000V AC',
  },
  {
    id: 'lockout', name: 'LOTO Kilitleme Seti', nameEn: 'Lockout/Tagout Kit', category: 'safety', icon: '🔒',
    description: 'Bakım sırasında enerjiyi keserek kilitleyen güvenlik sistemi. Başkasının açmasını önler.',
    usage: 'Ana şalteri kapatın → kilitleyici aparat takın → kendi kilidinizi takın → etiket asın → enerjisizliği doğrulayın.',
    whereUsed: ['Her bakım çalışması', 'Pano içi müdahale', 'Motor bakımı', 'Kuyu içi çalışma'],
    tips: ['Her teknisyen kendi kilidini takar — sadece kendi kilidi açabilir', 'Etiket üzerine isim, tarih ve neden yazın'],
    warnings: ['LOTO yapmadan panoya müdahale ETMEYİN — ölüm riski!', 'Başkasının kilidini asla açmayın'],
    specs: 'Çoklu kilit aparatı + etiketler',
  },
  // Special
  {
    id: 'level-ruler', name: 'Su Terazisi / Lazer Hizalama', nameEn: 'Level / Laser Alignment', category: 'special', icon: '📐',
    description: 'Ray hizalama, kabin tesviye ve kuyu dikey kontrolünde kullanılan hassas ölçüm aletleri.',
    usage: 'Rayın düşey hattına yaslayın. Hava kabarcığı ortada olmalı. Lazer ile karşı noktayı kontrol edin.',
    whereUsed: ['Ray montajı', 'Kabin tesviyesi', 'Kapı eşiği hizalama'],
    tips: ['Dijital su terazisi 0.1° hassasiyette çalışır', 'Kuyu ölçümlerinde çekül (şakül) ile doğrulayın'],
    warnings: ['Lazer ışını göze zarar verir — doğrudan bakmayın'],
    specs: '0.1° hassasiyet, 30m lazer',
  },
  {
    id: 'torque-wrench', name: 'Tork Anahtarı', nameEn: 'Torque Wrench', category: 'special', icon: '🔩',
    description: 'Cıvataları üretici tarafından belirtilen tork değerinde sıkmak için hassas anahtar.',
    usage: 'İstenilen tork değerini ayarlayın. Cıvatayı sıkarken "klik" sesi gelince durun.',
    whereUsed: ['Motor bağlantı cıvataları', 'Fren mekanizması', 'Ray bağlantıları', 'Makara cıvataları'],
    tips: ['Motor klemens cıvataları 2-4 Nm arası', 'Fren mekanizması cıvataları üretici değerine göre'],
    warnings: ['Tork değerini aşmak cıvatayı koparır, yetersiz tork bağlantının gevşemesine neden olur'],
    specs: '1-25 Nm, ±4% hassasiyet',
  },
];

// ═══════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════
const ToolGuide = () => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<ToolCategory | 'all'>('all');
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);

  const categories = Object.keys(categoryLabels) as ToolCategory[];

  const filtered = useMemo(() => {
    return tools.filter(t => {
      if (activeCategory !== 'all' && t.category !== activeCategory) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return t.name.toLowerCase().includes(q) || t.nameEn.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    });
  }, [search, activeCategory]);

  const grouped = useMemo(() => {
    const g: Record<string, Tool[]> = {};
    filtered.forEach(t => {
      if (!g[t.category]) g[t.category] = [];
      g[t.category].push(t);
    });
    return g;
  }, [filtered]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14">
        {/* Hero */}
        <div className="bg-gradient-to-b from-primary/5 to-background px-6 py-10">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Wrench className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Alet Tanıma Rehberi</h1>
                  <p className="text-sm text-muted-foreground">Asansör teknisyeninin kullanacağı tüm aletler, ne işe yarar, nasıl kullanılır</p>
                </div>
              </div>
              <ModuleCompleteButton moduleId="tools" />
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-6">
              <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Alet ara..." className="pl-10" />
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                    activeCategory === 'all' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                >
                  TÜMÜ ({tools.length})
                </button>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors flex items-center gap-1.5 ${
                      activeCategory === cat ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>{categoryLabels[cat].icon}</span>
                    {categoryLabels[cat].name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="max-w-6xl mx-auto px-6 py-8">
          {Object.entries(grouped).map(([cat, catTools]) => (
            <div key={cat} className="mb-10">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">{categoryLabels[cat as ToolCategory].icon}</span>
                <h2 className="text-lg font-bold text-foreground font-mono">{categoryLabels[cat as ToolCategory].name}</h2>
                <span className="text-xs text-muted-foreground font-mono">({catTools.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {catTools.map(tool => (
                  <motion.div
                    key={tool.id}
                    onClick={() => setSelectedTool(tool)}
                    className="industrial-panel p-4 cursor-pointer hover:border-primary/30 transition-colors group"
                    whileHover={{ y: -2 }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{tool.icon}</span>
                          <h3 className="text-sm font-bold text-foreground">{tool.name}</h3>
                        </div>
                        <p className="text-[10px] font-mono text-muted-foreground ml-8">{tool.nameEn}</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">{tool.description}</p>
                    <div className="flex items-center gap-2">
                      {tool.specs && (
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-secondary text-muted-foreground">{tool.specs}</span>
                      )}
                      {tool.warnings.length > 0 && (
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-destructive/10 text-destructive">
                          ⚠️ {tool.warnings.length} uyarı
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">Aramanızla eşleşen alet bulunamadı</p>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedTool && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedTool(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="bg-card border border-border rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <ToolDetail tool={selectedTool} onClose={() => setSelectedTool(null)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ═══════════════════════════════════════
// DETAIL
// ═══════════════════════════════════════
const ToolDetail = ({ tool, onClose }: { tool: Tool; onClose: () => void }) => {
  const catInfo = categoryLabels[tool.category];
  return (
    <div>
      <div className="sticky top-0 bg-card border-b border-border p-5 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{tool.icon}</span>
          <div>
            <h2 className="text-lg font-bold text-foreground">{tool.name}</h2>
            <p className="text-xs font-mono text-muted-foreground">{tool.nameEn} • {catInfo.icon} {catInfo.name}</p>
          </div>
        </div>
        <button onClick={onClose} className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center hover:bg-destructive/20 transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      <div className="p-5 space-y-5">
        {/* Description */}
        <div>
          <p className="text-sm text-muted-foreground leading-relaxed">{tool.description}</p>
          {tool.specs && (
            <span className="inline-block mt-2 text-[10px] font-mono px-2 py-1 rounded bg-primary/10 text-primary">{tool.specs}</span>
          )}
        </div>

        {/* Usage */}
        <div className="bg-primary/5 rounded-lg p-4">
          <h3 className="text-sm font-bold text-foreground mb-2">🎯 Nasıl Kullanılır?</h3>
          <p className="text-sm text-muted-foreground">{tool.usage}</p>
        </div>

        {/* Where Used */}
        <div className="industrial-panel p-4">
          <h3 className="text-[10px] font-mono font-bold text-muted-foreground mb-2">📍 NERELERDE KULLANILIR</h3>
          <div className="flex flex-wrap gap-1.5">
            {tool.whereUsed.map((w, i) => (
              <span key={i} className="text-[10px] font-mono px-2 py-1 rounded bg-secondary text-foreground">{w}</span>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-bold text-foreground">İpuçları</h3>
          </div>
          <ul className="space-y-1.5">
            {tool.tips.map((tip, i) => (
              <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                <span className="text-primary mt-0.5">💡</span> {tip}
              </li>
            ))}
          </ul>
        </div>

        {/* Warnings */}
        {tool.warnings.length > 0 && (
          <div className="bg-destructive/5 rounded-lg p-4 border border-destructive/10">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <h3 className="text-sm font-bold text-destructive">Uyarılar</h3>
            </div>
            <ul className="space-y-1.5">
              {tool.warnings.map((w, i) => (
                <li key={i} className="text-xs text-foreground flex items-start gap-2">
                  <span className="text-destructive mt-0.5">⚠️</span> {w}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ToolGuide;
