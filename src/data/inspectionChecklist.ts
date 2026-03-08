export interface InspectionItem {
  id: string;
  category: string;
  categoryColor: string; // tag color
  item: string;
  standard: string;
  checked: boolean;
  status: 'ok' | 'fail' | 'unchecked';
}

// Türkiye Asansör Yönetmeliği, TS EN 81-20, TS EN 81-50, TS EN 81-70, TS EN 81-28
// ve ilgili standartlara göre periyodik kontrol maddeleri

export const inspectionChecklist: InspectionItem[] = [
  // === MAKINA DAİRESİ / MAKİNA ALANI (Kırmızı) ===
  { id: 'md-01', category: 'Makina Dairesi', categoryColor: 'hsl(0 70% 50%)', item: 'Makina dairesi kapısı kilitli ve uyarı levhası mevcut', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'md-02', category: 'Makina Dairesi', categoryColor: 'hsl(0 70% 50%)', item: 'Makina dairesi aydınlatması yeterli (200 lüx)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'md-03', category: 'Makina Dairesi', categoryColor: 'hsl(0 70% 50%)', item: 'Makina dairesi havalandırması yeterli (sıcaklık 5-40°C)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'md-04', category: 'Makina Dairesi', categoryColor: 'hsl(0 70% 50%)', item: 'Makina dairesinde başka tesisata ait ekipman yok', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'md-05', category: 'Makina Dairesi', categoryColor: 'hsl(0 70% 50%)', item: 'Makina dairesi zemin kaymaz ve temiz', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'md-06', category: 'Makina Dairesi', categoryColor: 'hsl(0 70% 50%)', item: 'Makina dairesinde yangın söndürücü mevcut', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'md-07', category: 'Makina Dairesi', categoryColor: 'hsl(0 70% 50%)', item: 'Makina dairesi erişim yolu uygun ve güvenli', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'md-08', category: 'Makina Dairesi', categoryColor: 'hsl(0 70% 50%)', item: 'Makina dairesi kapısı dışa açılıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'md-09', category: 'Makina Dairesi', categoryColor: 'hsl(0 70% 50%)', item: 'Makina dairesi yüksekliği yeterli (min 2m)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'md-10', category: 'Makina Dairesi', categoryColor: 'hsl(0 70% 50%)', item: 'Kaldırma kancası/kirişi mevcut ve sağlam', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },

  // === TAHRİK SİSTEMİ (Mavi) ===
  { id: 'ts-01', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Motor genel durumu iyi, anormal ses yok', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-02', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Motor bağlantı cıvataları sıkı', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-03', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Motor sıcaklığı normal sınırlarda', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-04', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Kasnak kanal aşınması uygun sınırlarda', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-05', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Kasnak koruma kapağı mevcut', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-06', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Fren balatası kalınlığı yeterli', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-07', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Fren hava aralığı uygun (0.3-0.5mm)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-08', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Fren tutma testi başarılı (%125 yük)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-09', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Fren manuel açma kolu mevcut ve erişilebilir', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-10', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Enkoder bağlantısı sağlam', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-11', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Yağlama durumu uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ts-12', category: 'Tahrik Sistemi', categoryColor: 'hsl(210 70% 50%)', item: 'Motor titreşimi normal sınırlarda', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },

  // === HALATLAR VE ZİNCİRLER (Turuncu) ===
  { id: 'hz-01', category: 'Halatlar', categoryColor: 'hsl(30 80% 50%)', item: 'Taşıyıcı halatlar görsel olarak uygun', standard: 'TS EN 12385', checked: false, status: 'unchecked' },
  { id: 'hz-02', category: 'Halatlar', categoryColor: 'hsl(30 80% 50%)', item: 'Halat tel kopma sayısı sınırlar içinde', standard: 'TS EN 12385', checked: false, status: 'unchecked' },
  { id: 'hz-03', category: 'Halatlar', categoryColor: 'hsl(30 80% 50%)', item: 'Halat çapı azalması %6\'dan az', standard: 'TS EN 12385', checked: false, status: 'unchecked' },
  { id: 'hz-04', category: 'Halatlar', categoryColor: 'hsl(30 80% 50%)', item: 'Halat gerginliği eşit dağılmış', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'hz-05', category: 'Halatlar', categoryColor: 'hsl(30 80% 50%)', item: 'Halat bağlantı klemensleri sıkı', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'hz-06', category: 'Halatlar', categoryColor: 'hsl(30 80% 50%)', item: 'Halat yağlaması yeterli', standard: 'TS EN 12385', checked: false, status: 'unchecked' },
  { id: 'hz-07', category: 'Halatlar', categoryColor: 'hsl(30 80% 50%)', item: 'Kompanzasyon halatı/zinciri uygun durumda', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'hz-08', category: 'Halatlar', categoryColor: 'hsl(30 80% 50%)', item: 'Regülatör halatı uygun durumda', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'hz-09', category: 'Halatlar', categoryColor: 'hsl(30 80% 50%)', item: 'Halat sapma kasnakları serbest dönüyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },

  // === KUMANDA PANOSU / ELEKTRİK (Sarı) ===
  { id: 'kp-01', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Pano düzeni tertipli ve etiketleme uygun', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'kp-02', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Ana şalter erişilebilir durumda', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kp-03', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Sigorta değerleri uygun ve etiketli', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'kp-04', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Faz gerilimi: L1-N, L2-N, L3-N (220-240V)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kp-05', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Faz arası gerilim: L1-L2, L2-L3, L1-L3 (380-420V)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kp-06', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Topraklama bağlantısı mevcut ve sürekli', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kp-07', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Topraklama direnci < 4Ω', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'kp-08', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Kaçak akım rölesi çalışıyor (test butonu)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kp-09', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Faz sırası rölesi çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kp-10', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Kumanda gerilimi (24V DC) uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kp-11', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Motor izolasyon direnci > 1MΩ', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kp-12', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Kontaktörler çalışıyor ve kontakları iyi', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kp-13', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Parafudr mevcut ve sağlam', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'kp-14', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Kablo bağlantı terminalleri sıkı', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kp-15', category: 'Kumanda Panosu', categoryColor: 'hsl(48 90% 50%)', item: 'Pano kapağı kapalı ve kilitli', standard: 'Yönetmelik', checked: false, status: 'unchecked' },

  // === KAPI GÜVENLİĞİ (Yeşil) ===
  { id: 'kg-01', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kat kapısı kilit kavrama mesafesi min 7mm', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-02', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kapı kilidi elektrik kontağı çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-03', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Fotosel / ışık perdesi fonksiyonu', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-04', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kapı kapanma kuvveti max 150N', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-05', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kapı açılma hızı güvenli', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-06', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kat kapısı panelleri sağlam ve hasarsız', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-07', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kat kapısı alt eşik rayı temiz', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-08', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kabin kapısı kilidi çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-09', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kapı operatörü düzgün çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-10', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kapı bıçağı ve makaraları hizalı', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-11', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kapı askı makaraları sağlam', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-12', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kapı kapanma yayı fonksiyonel', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-13', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kapı camı sağlam (varsa)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-14', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Kapı aralığı uygun (eşik-panel max 6mm)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-15', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Acil kapı açma üçgen kilit mevcut', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kg-16', category: 'Kapı Güvenliği', categoryColor: 'hsl(142 60% 40%)', item: 'Her katta kapı kilidi test edildi', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },

  // === EMNİYET ZİNCİRİ / GÜVENLİK (Kırmızı-turuncu) ===
  { id: 'ez-01', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Tüm emniyet kontakları seri bağlı ve fonksiyonel', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-02', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Regülatör kontağı çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-03', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Regülatör halatı gerginliği uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-04', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Regülatör trip hızı uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-05', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Paraşüt mekanizması uygun durumda', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-06', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Paraşüt kontağı çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-07', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Kuyu dibi stop butonu çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-08', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Kabin üstü stop butonu çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-09', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Kabin üstü revizyon kumandası çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-10', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Üst son kat kesici çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-11', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Alt son kat kesici çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-12', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Üst son kat kesici ile üst tampon arası mesafe uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-13', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Alt son kat kesici ile alt tampon arası mesafe uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-14', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'Emniyet zinciri kısa devre edilmemiş', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ez-15', category: 'Emniyet Zinciri', categoryColor: 'hsl(15 80% 50%)', item: 'UCM (kabin aşırı hız koruma) sistemi çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },

  // === KUYU (Mor) ===
  { id: 'ky-01', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Kuyu aydınlatması çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-02', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Kuyu dibi mesafesi yeterli (min 0.5m)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-03', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Kuyu dibi tampon mesafesi uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-04', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Kabin tamponları sağlam ve fonksiyonel', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-05', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Karşı ağırlık tamponları sağlam', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-06', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Kuyu dibi priz ve aydınlatma anahtarı mevcut', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-07', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Kuyu duvarları düzgün (çıkıntı yok)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-08', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Kılavuz raylar sağlam ve hizalı', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-09', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Ray bağlantı braketleri sıkı', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-10', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Kuyu üst boşluğu yeterli (min 1m)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-11', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Kuyu havalandırması uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-12', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Kuyu içinde su birikmesi yok', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'ky-13', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Karşı ağırlık kılavuz ayakkabıları uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-14', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Karşı ağırlık blokları sağlam ve sabit', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ky-15', category: 'Kuyu', categoryColor: 'hsl(270 50% 55%)', item: 'Karşı ağırlık koruma perdesi mevcut (ilk kat altı)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },

  // === KABİN (Turkuaz) ===
  { id: 'kb-01', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin aydınlatması yeterli (100 lüx)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-02', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin acil aydınlatması çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-03', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin havalandırması yeterli', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-04', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin zemini kaymaz ve sağlam', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-05', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin tavanı sağlam', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-06', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin duvar kaplamaları sağlam', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-07', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin kılavuz ayakkabıları uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-08', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin üstü korkuluk mevcut (h≥70cm)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-09', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin üstü aydınlatma ve priz mevcut', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-10', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin üstü stop butonu çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-11', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin üstü revizyon kumandası fonksiyonel', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-12', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Tavan tahliye kapağı mevcut (varsa)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'kb-13', category: 'Kabin', categoryColor: 'hsl(180 60% 45%)', item: 'Kabin ağırlığı uygun', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },

  // === ALARM VE HABERLEŞME (Pembe) ===
  { id: 'ah-01', category: 'Alarm ve Haberleşme', categoryColor: 'hsl(330 60% 55%)', item: 'Alarm butonu çalışıyor (kabin içi)', standard: 'TS EN 81-28', checked: false, status: 'unchecked' },
  { id: 'ah-02', category: 'Alarm ve Haberleşme', categoryColor: 'hsl(330 60% 55%)', item: 'Çift yönlü haberleşme sistemi fonksiyonel', standard: 'TS EN 81-28', checked: false, status: 'unchecked' },
  { id: 'ah-03', category: 'Alarm ve Haberleşme', categoryColor: 'hsl(330 60% 55%)', item: 'Haberleşme sistemi 72 saat kesintisiz çalışıyor', standard: 'TS EN 81-28', checked: false, status: 'unchecked' },
  { id: 'ah-04', category: 'Alarm ve Haberleşme', categoryColor: 'hsl(330 60% 55%)', item: 'Alarm zili kabin dışından duyuluyor', standard: 'TS EN 81-28', checked: false, status: 'unchecked' },
  { id: 'ah-05', category: 'Alarm ve Haberleşme', categoryColor: 'hsl(330 60% 55%)', item: 'GSM / telefon modülü çalışıyor', standard: 'TS EN 81-28', checked: false, status: 'unchecked' },
  { id: 'ah-06', category: 'Alarm ve Haberleşme', categoryColor: 'hsl(330 60% 55%)', item: 'Otomatik arama fonksiyonu test edildi', standard: 'TS EN 81-28', checked: false, status: 'unchecked' },
  { id: 'ah-07', category: 'Alarm ve Haberleşme', categoryColor: 'hsl(330 60% 55%)', item: 'SIM kart / hat bakiyesi yeterli', standard: 'Yönetmelik', checked: false, status: 'unchecked' },

  // === KUMANDA VE GÖSTERGE (Lacivert) ===
  { id: 'go-01', category: 'Kumanda ve Gösterge', categoryColor: 'hsl(220 60% 40%)', item: 'Kabin içi butonlar çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'go-02', category: 'Kumanda ve Gösterge', categoryColor: 'hsl(220 60% 40%)', item: 'Kat çağrı butonları çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'go-03', category: 'Kumanda ve Gösterge', categoryColor: 'hsl(220 60% 40%)', item: 'Kat göstergesi doğru çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'go-04', category: 'Kumanda ve Gösterge', categoryColor: 'hsl(220 60% 40%)', item: 'Yön okları doğru çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'go-05', category: 'Kumanda ve Gösterge', categoryColor: 'hsl(220 60% 40%)', item: 'Kapı açma/kapama butonları çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'go-06', category: 'Kumanda ve Gösterge', categoryColor: 'hsl(220 60% 40%)', item: 'Aşırı yük göstergesi/sesi çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'go-07', category: 'Kumanda ve Gösterge', categoryColor: 'hsl(220 60% 40%)', item: 'Sesli kat anonsu çalışıyor (varsa)', standard: 'TS EN 81-70', checked: false, status: 'unchecked' },
  { id: 'go-08', category: 'Kumanda ve Gösterge', categoryColor: 'hsl(220 60% 40%)', item: 'Yangın ihbar butonu/sistemi çalışıyor', standard: 'Yönetmelik', checked: false, status: 'unchecked' },

  // === ÇALIŞMA TESTLERİ (Koyu yeşil) ===
  { id: 'ct-01', category: 'Çalışma Testleri', categoryColor: 'hsl(150 60% 35%)', item: 'Seviyeleme doğruluğu uygun (±10mm)', standard: 'TS EN 81-70', checked: false, status: 'unchecked' },
  { id: 'ct-02', category: 'Çalışma Testleri', categoryColor: 'hsl(150 60% 35%)', item: 'Hız ölçümü: Nominal hız ±%5', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ct-03', category: 'Çalışma Testleri', categoryColor: 'hsl(150 60% 35%)', item: 'Kabin titreşimi kabul edilebilir seviyede', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ct-04', category: 'Çalışma Testleri', categoryColor: 'hsl(150 60% 35%)', item: 'Gürültü seviyesi kabul edilebilir (<60 dBA)', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ct-05', category: 'Çalışma Testleri', categoryColor: 'hsl(150 60% 35%)', item: 'Tüm katlar arası çalışma testi yapıldı', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ct-06', category: 'Çalışma Testleri', categoryColor: 'hsl(150 60% 35%)', item: 'Kapı açık hareket engelleme testi', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ct-07', category: 'Çalışma Testleri', categoryColor: 'hsl(150 60% 35%)', item: 'Revizyon çalışması testi', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ct-08', category: 'Çalışma Testleri', categoryColor: 'hsl(150 60% 35%)', item: 'Kurtarıcı (ARD) testi yapıldı', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ct-09', category: 'Çalışma Testleri', categoryColor: 'hsl(150 60% 35%)', item: 'Tam yük ile çalışma testi', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'ct-10', category: 'Çalışma Testleri', categoryColor: 'hsl(150 60% 35%)', item: 'Deprem sensörü testi', standard: 'Yönetmelik', checked: false, status: 'unchecked' },

  // === ETİKET VE BELGELER (Gri) ===
  { id: 'eb-01', category: 'Etiket ve Belgeler', categoryColor: 'hsl(220 10% 50%)', item: 'Kapasite etiketi mevcut ve doğru', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'eb-02', category: 'Etiket ve Belgeler', categoryColor: 'hsl(220 10% 50%)', item: 'Üretici firmanın adı ve CE işareti', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'eb-03', category: 'Etiket ve Belgeler', categoryColor: 'hsl(220 10% 50%)', item: 'Periyodik kontrol etiketi mevcut', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'eb-04', category: 'Etiket ve Belgeler', categoryColor: 'hsl(220 10% 50%)', item: 'Bakım firması bilgileri görünür', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'eb-05', category: 'Etiket ve Belgeler', categoryColor: 'hsl(220 10% 50%)', item: 'Kat kapılarında "Asansör" yazısı mevcut', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'eb-06', category: 'Etiket ve Belgeler', categoryColor: 'hsl(220 10% 50%)', item: 'Makina dairesinde elektrik şeması mevcut', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'eb-07', category: 'Etiket ve Belgeler', categoryColor: 'hsl(220 10% 50%)', item: 'Bakım defteri güncel', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'eb-08', category: 'Etiket ve Belgeler', categoryColor: 'hsl(220 10% 50%)', item: 'Sigorta değer etiketleri yapıştırılmış', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'eb-09', category: 'Etiket ve Belgeler', categoryColor: 'hsl(220 10% 50%)', item: 'Acil kurtarma talimatı makina dairesinde asılı', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'eb-10', category: 'Etiket ve Belgeler', categoryColor: 'hsl(220 10% 50%)', item: 'Engelli kullanımı için Braille etiketler mevcut', standard: 'TS EN 81-70', checked: false, status: 'unchecked' },

  // === ENGELLİ ERİŞİMİ (Açık mavi) ===
  { id: 'ee-01', category: 'Engelli Erişimi', categoryColor: 'hsl(195 70% 50%)', item: 'Kabin ölçüleri engelli standardına uygun', standard: 'TS EN 81-70', checked: false, status: 'unchecked' },
  { id: 'ee-02', category: 'Engelli Erişimi', categoryColor: 'hsl(195 70% 50%)', item: 'Kabin içi ayna mevcut', standard: 'TS EN 81-70', checked: false, status: 'unchecked' },
  { id: 'ee-03', category: 'Engelli Erişimi', categoryColor: 'hsl(195 70% 50%)', item: 'Kabin içi tutunma barı mevcut', standard: 'TS EN 81-70', checked: false, status: 'unchecked' },
  { id: 'ee-04', category: 'Engelli Erişimi', categoryColor: 'hsl(195 70% 50%)', item: 'Buton yüksekliği engelli erişimine uygun (0.9-1.2m)', standard: 'TS EN 81-70', checked: false, status: 'unchecked' },
  { id: 'ee-05', category: 'Engelli Erişimi', categoryColor: 'hsl(195 70% 50%)', item: 'Sesli kat anonsu var', standard: 'TS EN 81-70', checked: false, status: 'unchecked' },
  { id: 'ee-06', category: 'Engelli Erişimi', categoryColor: 'hsl(195 70% 50%)', item: 'Kapı açık kalma süresi yeterli (>5sn)', standard: 'TS EN 81-70', checked: false, status: 'unchecked' },
  { id: 'ee-07', category: 'Engelli Erişimi', categoryColor: 'hsl(195 70% 50%)', item: 'Giriş eşik seviyesi düzgün', standard: 'TS EN 81-70', checked: false, status: 'unchecked' },

  // === YANGIN GÜVENLİĞİ (Koyu kırmızı) ===
  { id: 'yg-01', category: 'Yangın Güvenliği', categoryColor: 'hsl(0 80% 40%)', item: 'Yangın ihbar bağlantısı çalışıyor', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'yg-02', category: 'Yangın Güvenliği', categoryColor: 'hsl(0 80% 40%)', item: 'Yangın modu testi yapıldı (tahliye katına dönüş)', standard: 'TS EN 81-73', checked: false, status: 'unchecked' },
  { id: 'yg-03', category: 'Yangın Güvenliği', categoryColor: 'hsl(0 80% 40%)', item: 'Yangın durumunda kapılar açık kalıyor', standard: 'TS EN 81-73', checked: false, status: 'unchecked' },
  { id: 'yg-04', category: 'Yangın Güvenliği', categoryColor: 'hsl(0 80% 40%)', item: 'Kabin malzemesi yanmaz sınıfta', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'yg-05', category: 'Yangın Güvenliği', categoryColor: 'hsl(0 80% 40%)', item: 'Kuyu yangın dayanımı uygun', standard: 'Yönetmelik', checked: false, status: 'unchecked' },

  // === SÜRÜCÜ (VFD) (İndigo) ===
  { id: 'vf-01', category: 'Sürücü (VFD)', categoryColor: 'hsl(240 50% 50%)', item: 'Sürücü hata log\'u kontrol edildi', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'vf-02', category: 'Sürücü (VFD)', categoryColor: 'hsl(240 50% 50%)', item: 'Sürücü fan çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'vf-03', category: 'Sürücü (VFD)', categoryColor: 'hsl(240 50% 50%)', item: 'Sürücü parametreleri yedeklenmiş', standard: 'Yönetmelik', checked: false, status: 'unchecked' },
  { id: 'vf-04', category: 'Sürücü (VFD)', categoryColor: 'hsl(240 50% 50%)', item: 'Frenleme direnci çalışıyor', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
  { id: 'vf-05', category: 'Sürücü (VFD)', categoryColor: 'hsl(240 50% 50%)', item: 'Sürücü EMC filtresi mevcut', standard: 'TS EN 81-20', checked: false, status: 'unchecked' },
];
