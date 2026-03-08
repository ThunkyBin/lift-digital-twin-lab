import Header from '@/components/layout/Header';
import { Printer, FileText, Download } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const ReferenceCards = () => {
  const { t } = useI18n();
  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 max-w-5xl mx-auto px-4 py-8 print:pt-0 print:px-0 print:py-0 print:max-w-none">
        {/* Screen header - hidden on print */}
        <div className="flex items-center justify-between mb-6 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">{t('page.cards.title')}</h1>
              <p className="text-xs text-muted-foreground">{t('page.cards.subtitle')}</p>
            </div>
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Printer className="w-4 h-4" />
            {t('common.print')}
          </button>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2 print:gap-2">

          {/* Card 1: Safety Chain */}
          <div className="ref-card">
            <div className="ref-card-header bg-safety-red">🛡️ EMNİYET ZİNCİRİ KONTROL LİSTESİ</div>
            <div className="ref-card-body">
              <table className="ref-table">
                <thead>
                  <tr><th>Kontak</th><th>Konum</th><th>Kontrol</th></tr>
                </thead>
                <tbody>
                  <tr><td className="font-bold">Faz Koruma</td><td>Pano</td><td>3 faz sırası doğru mu?</td></tr>
                  <tr><td className="font-bold">Ana Kontaktör</td><td>Pano</td><td>Bobini çekiyor mu?</td></tr>
                  <tr><td className="font-bold">Kapı Kilidi (kat)</td><td>Her kat</td><td>Kilitli = kontak kapalı</td></tr>
                  <tr><td className="font-bold">Kapı Kilidi (kabin)</td><td>Kabin</td><td>Kilitli = kontak kapalı</td></tr>
                  <tr><td className="font-bold">Aşırı Hız (Regülatör)</td><td>M. Dairesi</td><td>Halat gergin, kontak kapalı</td></tr>
                  <tr><td className="font-bold">Tampon Svici</td><td>Kuyu dibi</td><td>Normal = kapalı</td></tr>
                  <tr><td className="font-bold">Son Kat Limitleri</td><td>Kuyu</td><td>Normal seferde açık olmamalı</td></tr>
                  <tr><td className="font-bold">Acil Stop</td><td>Kabin üstü</td><td>Basılmamış = kapalı</td></tr>
                  <tr><td className="font-bold">Fren Svici</td><td>M. Dairesi</td><td>Fren açık = sviç kapalı</td></tr>
                  <tr><td className="font-bold">Kuyu Kapağı</td><td>En üst kat</td><td>Kapalı = kontak kapalı</td></tr>
                </tbody>
              </table>
              <div className="ref-tip">💡 Zincir kopuksa: yukarıdan aşağı sırayla kontakları kontrol et</div>
            </div>
          </div>

          {/* Card 2: Wire Color Codes */}
          <div className="ref-card">
            <div className="ref-card-header bg-safety-blue">🔌 KABLO RENK KODLARI (TÜRKİYE)</div>
            <div className="ref-card-body">
              <div className="space-y-1.5">
                {[
                  { color: '#8B4513', label: 'KAHVERENGİ', code: 'L1 (Faz 1)', border: false },
                  { color: '#1a1a1a', label: 'SİYAH', code: 'L2 (Faz 2)', border: true },
                  { color: '#666', label: 'GRİ', code: 'L3 (Faz 3)', border: false },
                  { color: '#2196F3', label: 'MAVİ', code: 'N (Nötr)', border: false },
                  { color: '#FFD600', label: 'YEŞİL-SARI', code: 'PE (Toprak)', border: false },
                ].map(w => (
                  <div key={w.label} className="flex items-center gap-2 text-xs">
                    <div className="w-8 h-3 rounded" style={{ backgroundColor: w.color, border: w.border ? '1px solid #555' : 'none' }} />
                    <span className="font-bold w-24 print:w-20">{w.label}</span>
                    <span className="text-muted-foreground print:text-gray-600">{w.code}</span>
                  </div>
                ))}
              </div>
              <div className="ref-divider" />
              <div className="text-[10px] font-bold mb-1">MOTOR KLEMENS:</div>
              <div className="grid grid-cols-2 gap-1 text-[10px]">
                <div><span className="font-bold">U1-V1-W1:</span> Giriş</div>
                <div><span className="font-bold">U2-V2-W2:</span> Çıkış</div>
                <div><span className="font-bold">Yıldız (Y):</span> U2-V2-W2 köprü</div>
                <div><span className="font-bold">Üçgen (Δ):</span> U1-W2, V1-U2, W1-V2</div>
              </div>
              <div className="ref-tip">⚠️ Yanlış faz sırası = motor ters döner!</div>
            </div>
          </div>

          {/* Card 3: Common Fault Codes */}
          <div className="ref-card">
            <div className="ref-card-header bg-safety-yellow text-black">⚡ SIK KARŞILAŞILAN ARIZALAR</div>
            <div className="ref-card-body">
              <table className="ref-table">
                <thead>
                  <tr><th>Belirti</th><th>Olası Neden</th><th>İlk Kontrol</th></tr>
                </thead>
                <tbody>
                  <tr><td>Hareket yok</td><td>Emniyet zinciri açık</td><td>Zincir kontaklarını kontrol et</td></tr>
                  <tr><td>Kapı açılmıyor</td><td>Operatör arızası</td><td>Operatör kayışı / motor</td></tr>
                  <tr><td>Kapı kapanmıyor</td><td>Fotosel engel</td><td>Fotosel temizliği</td></tr>
                  <tr><td>Seviye hatası</td><td>Encoder / mıknatıs</td><td>Encoder sinyali kontrol</td></tr>
                  <tr><td>Fren açılmıyor</td><td>Fren bobini / sürücü</td><td>Bobin gerilimi ölç</td></tr>
                  <tr><td>Sürücü hata</td><td>Aşırı akım / encoder</td><td>Hata kodunu oku</td></tr>
                  <tr><td>Titreşim / gürültü</td><td>Kılavuz ayar / rulman</td><td>Kılavuz yağla, rulman dinle</td></tr>
                  <tr><td>Kat butonu çalışmıyor</td><td>Buton / kart arızası</td><td>Buton kontağını ölç</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Card 4: Multimeter Quick Reference */}
          <div className="ref-card">
            <div className="ref-card-header bg-primary text-primary-foreground">📊 MULTİMETRE HIZLI REFERANS</div>
            <div className="ref-card-body">
              <table className="ref-table">
                <thead>
                  <tr><th>Ölçüm</th><th>Kademe</th><th>Beklenen Değer</th></tr>
                </thead>
                <tbody>
                  <tr><td>Faz-Nötr</td><td>AC V</td><td>220-230V</td></tr>
                  <tr><td>Faz-Faz</td><td>AC V</td><td>380-400V</td></tr>
                  <tr><td>Kumanda gerilimi</td><td>DC V / AC V</td><td>24V DC veya 110V AC</td></tr>
                  <tr><td>Fren bobini</td><td>DC V</td><td>110-220V DC</td></tr>
                  <tr><td>Motor sargı direnci</td><td>Ω</td><td>0.5-10Ω (simetrik)</td></tr>
                  <tr><td>Toprak kaçağı</td><td>MΩ (megger)</td><td>≥1 MΩ</td></tr>
                  <tr><td>Kontak kontrolü</td><td>Süreklilik</td><td>Bip sesi = iletim var</td></tr>
                  <tr><td>Sigorta kontrolü</td><td>Süreklilik</td><td>Bip = sağlam</td></tr>
                </tbody>
              </table>
              <div className="ref-tip">⚠️ Ölçüm öncesi doğru kademeyi seç! AC/DC karıştırma</div>
            </div>
          </div>

          {/* Card 5: Inspection Quick Checklist */}
          <div className="ref-card">
            <div className="ref-card-header bg-safety-green">✅ PERİYODİK KONTROL ÖZETİ</div>
            <div className="ref-card-body">
              <div className="space-y-0.5 text-[10px]">
                {[
                  ['Makine Dairesi', 'Motor yağı, fren balatası, halat gerginliği, aydınlatma'],
                  ['Kuyu', 'Ray hizası, tamponlar, karşı ağırlık, aydınlatma, merdiven'],
                  ['Kabin Üstü', 'Acil stop, aşırı hız regülatörü, halat bağlantısı'],
                  ['Kabin', 'Butonlar, aydınlatma, fan, acil haberleşme, kapasite plakası'],
                  ['Kapılar', 'Kilit mekanizması, fotosel, eşik aralığı, operatör'],
                  ['Kat Kapıları', 'Kilit kontağı, kapı rayları, yay geri dönüşü'],
                  ['Elektrik', 'Topraklama, sigorta değerleri, kablo izolasyonu'],
                  ['Güvenlik', 'Paraşüt testi, regülatör mührü, tampon testi'],
                ].map(([area, items]) => (
                  <div key={area} className="flex gap-2 py-1 border-b border-border/50 print:border-gray-200">
                    <span className="font-bold w-24 print:w-20 flex-shrink-0">{area}</span>
                    <span className="text-muted-foreground print:text-gray-600">{items}</span>
                  </div>
                ))}
              </div>
              <div className="ref-tip">📋 TS EN 81-20/50 & Asansör Yönetmeliği'ne göre</div>
            </div>
          </div>

          {/* Card 6: Kontaktör/Röle Terminal Numaraları */}
          <div className="ref-card">
            <div className="ref-card-header bg-accent text-accent-foreground">🔢 KLEMENS & KONTAK NUMARALARI</div>
            <div className="ref-card-body">
              <table className="ref-table">
                <thead>
                  <tr><th>Tip</th><th>Numara</th><th>Açıklama</th></tr>
                </thead>
                <tbody>
                  <tr><td className="font-bold">Bobin</td><td>A1 - A2</td><td>Bobin besleme uçları</td></tr>
                  <tr><td className="font-bold">NO (Açık)</td><td>13-14, 23-24, 33-34</td><td>Normalde açık kontak</td></tr>
                  <tr><td className="font-bold">NC (Kapalı)</td><td>11-12, 21-22, 31-32</td><td>Normalde kapalı kontak</td></tr>
                  <tr><td className="font-bold">Güç kontağı</td><td>1-2, 3-4, 5-6</td><td>Ana güç kontakları</td></tr>
                  <tr><td className="font-bold">Termik NC</td><td>95-96</td><td>Trip kontağı (NC)</td></tr>
                  <tr><td className="font-bold">Termik NO</td><td>97-98</td><td>Alarm kontağı (NO)</td></tr>
                  <tr><td className="font-bold">Zamanlayıcı</td><td>15-18 (NO), 15-16 (NC)</td><td>Zaman rölesi kontakları</td></tr>
                </tbody>
              </table>
              <div className="ref-tip">💡 Tek sayı = giriş, çift sayı = çıkış (örn: 13→giriş, 14→çıkış)</div>
            </div>
          </div>
        </div>

        {/* Print footer */}
        <div className="hidden print:block text-center text-[8px] text-gray-400 mt-4 pt-2 border-t border-gray-200">
          Asansör Dijital İkiz — Saha Referans Kartları • {new Date().toLocaleDateString('tr-TR')}
        </div>
      </div>
    </div>
  );
};

export default ReferenceCards;
