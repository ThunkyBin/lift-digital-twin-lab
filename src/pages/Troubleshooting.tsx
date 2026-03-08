import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, RotateCcw, CheckCircle2, AlertTriangle, HelpCircle, ArrowRight, ArrowDown } from 'lucide-react';

// ═══════════════════════════════════════
// TYPES
// ═══════════════════════════════════════
interface FlowNode {
  id: string;
  type: 'start' | 'decision' | 'action' | 'result';
  text: string;
  detail?: string;
  yes?: string; // node id
  no?: string;  // node id
  next?: string; // for action/result
}

interface FlowChart {
  id: string;
  title: string;
  icon: string;
  description: string;
  symptom: string;
  nodes: FlowNode[];
}

// ═══════════════════════════════════════
// FLOWCHART DATA
// ═══════════════════════════════════════
const flowcharts: FlowChart[] = [
  {
    id: 'no-move',
    title: 'Asansör Hareket Etmiyor',
    icon: '🚫',
    description: 'Kabin hiçbir çağrıya cevap vermiyor, yerinde duruyor',
    symptom: 'Kabin hareket etmiyor, kat çağrıları yanıp sönüyor veya yanmıyor',
    nodes: [
      { id: 'start', type: 'start', text: 'Asansör hareket etmiyor', next: 'q1' },
      { id: 'q1', type: 'decision', text: 'Pano içinde enerji var mı?', detail: 'Ana şalterin konumunu kontrol edin. Pano içindeki sinyal lambası yanıyor mu?', yes: 'q2', no: 'a1' },
      { id: 'a1', type: 'action', text: 'Ana şalter ve bina şalterini kontrol et', detail: 'Bina elektrik panosundan asansör hattını kontrol edin. Sigorta atmış olabilir.', next: 'r1' },
      { id: 'r1', type: 'result', text: '✅ Enerji geldi → Sigorta veya şalter problemi', detail: 'Neden attığını araştırın — kısa devre veya aşırı yük olabilir.' },
      { id: 'q2', type: 'decision', text: 'Emniyet zinciri düşmüş mü?', detail: 'PLC üzerindeki emniyet zinciri LED\'ini kontrol edin. Kapalı = emniyet tamam, Açık = zincir kopuk.', yes: 'q3', no: 'q5' },
      { id: 'q3', type: 'decision', text: 'Kapı kontağı mı?', detail: 'Kat kapısı ve kabin kapısı kontaklarını tek tek kontrol edin. Kapı tam kapanıyor mu?', yes: 'r2', no: 'q4' },
      { id: 'r2', type: 'result', text: '✅ Kapı kontağı arızası', detail: 'Kapı mekanizmasını temizleyin, kontak ayarını yapın. Kapı makaralarını kontrol edin.' },
      { id: 'q4', type: 'decision', text: 'Regülatör veya tampon switchi mi?', detail: 'Kuyu dibi tampon switch ve regülatör kontağını kontrol edin.', yes: 'r3', no: 'r4' },
      { id: 'r3', type: 'result', text: '✅ Regülatör/tampon switch açık', detail: 'Regülatör çelik halatını kontrol edin. Tampon switchin fiziksel konumunu kontrol edin.' },
      { id: 'r4', type: 'result', text: '✅ Diğer emniyet elemanlarını tek tek kontrol et', detail: 'Acil stop butonları, final limit switchler, kabin üstü güvenlik switchlerini sırayla kontrol edin.' },
      { id: 'q5', type: 'decision', text: 'VVVF sürücüde hata kodu var mı?', detail: 'Sürücü ekranında "E-xxx" veya "Err" gibi hata kodunu okuyun.', yes: 'r5', no: 'q6' },
      { id: 'r5', type: 'result', text: '✅ Sürücü hata kodu → Kılavuza bak', detail: 'Hata kodunu sürücü kılavuzundan bulun. En yaygınlar: aşırı akım (OC), aşırı gerilim (OV), encoder hatası (PG).' },
      { id: 'q6', type: 'decision', text: 'Kontaktör çekiyor mu?', detail: 'KM1 ana kontaktöre kulak verin — "tık" sesi geliyorsa bobini çalışıyor demektir.', yes: 'r6', no: 'r7' },
      { id: 'r6', type: 'result', text: '✅ Kontaktör çekiyor ama motor dönmüyor → Motor veya mekanik sorun', detail: 'Motor sargı direncini ölçün. Fren mekanizmasını kontrol edin — fren açılmıyor olabilir.' },
      { id: 'r7', type: 'result', text: '✅ Kontaktör çekmiyor → PLC çıkışı veya kontaktör bobini arızalı', detail: 'PLC\'nin kontaktör çıkışında 24V olup olmadığını ölçün. Varsa kontaktör bobini yanmış. Yoksa PLC problemi.' },
    ],
  },
  {
    id: 'door-issue',
    title: 'Kapılar Açılmıyor/Kapanmıyor',
    icon: '🚪',
    description: 'Kapı motoru çalışmıyor veya kapı tam kapanmıyor',
    symptom: 'Kapılar açılmıyor, kapanmıyor veya yarıda kalıyor',
    nodes: [
      { id: 'start', type: 'start', text: 'Kapı problemi', next: 'q1' },
      { id: 'q1', type: 'decision', text: 'Kapı motoru çalışıyor mu?', detail: 'Kapı operatöründen ses geliyor mu? Motor dönüyor ama kapı hareket etmiyor mu?', yes: 'q2', no: 'q4' },
      { id: 'q2', type: 'decision', text: 'Kapı raylarında engel var mı?', detail: 'Alt eşikte taş, çöp veya bozuk makara olabilir. Kayış/dişli mekanizmasını kontrol edin.', yes: 'r1', no: 'q3' },
      { id: 'r1', type: 'result', text: '✅ Mekanik engel → Temizle/onar', detail: 'Alt eşiği temizleyin. Makaraları kontrol edin. Yağlama yapın.' },
      { id: 'q3', type: 'decision', text: 'Kayış/dişli sağlam mı?', detail: 'Kapı operatörü kayışının kopuk veya gevşek olup olmadığını kontrol edin.', yes: 'r2', no: 'r3' },
      { id: 'r2', type: 'result', text: '✅ Motor dönüyor ama aktaramıyor → Kapı mekanizması ayarı', detail: 'Kapı bıçağı ile kat kapısı makaraları arasındaki boşluğu ayarlayın.' },
      { id: 'r3', type: 'result', text: '✅ Kayış kopuk veya gevşek → Değiştir/ger', detail: 'Kayışı değiştirin veya gergi ayarını yapın.' },
      { id: 'q4', type: 'decision', text: 'Kapı kartında hata LED\'i var mı?', detail: 'Kapı operatörü kartının üzerindeki LED\'leri kontrol edin.', yes: 'r4', no: 'q5' },
      { id: 'r4', type: 'result', text: '✅ Kapı kartı arızası', detail: 'Hata LED kodunu kılavuzdan okuyun. Kartı resetleyin veya değiştirin.' },
      { id: 'q5', type: 'decision', text: 'PLC\'den kapı aç/kapa komutu geliyor mu?', detail: 'PLC çıkışlarından kapı kartına giden sinyali multimetre ile ölçün.', yes: 'r5', no: 'r6' },
      { id: 'r5', type: 'result', text: '✅ Sinyal var ama motor çalışmıyor → Kapı motoru veya sürücüsü arızalı', detail: 'Motor sargı direncini ölçün. Kapı sürücü kartından motor çıkışını kontrol edin.' },
      { id: 'r6', type: 'result', text: '✅ PLC kapı komutu vermiyor → PLC programı veya giriş problemi', detail: 'PLC\'nin neden komut vermediğini kontrol edin — tesviye sensörü, kapı zamanlayıcı veya yazılım hatası olabilir.' },
    ],
  },
  {
    id: 'leveling',
    title: 'Kabin Kata Tam Yanaşmıyor',
    icon: '📏',
    description: 'Kabin kat seviyesinin üstünde veya altında duruyor',
    symptom: 'Kabin ile kat arasında seviye farkı var (±20mm üzeri)',
    nodes: [
      { id: 'start', type: 'start', text: 'Tesviye problemi', next: 'q1' },
      { id: 'q1', type: 'decision', text: 'Her katta mı yoksa tek katta mı?', detail: 'Tüm katlarda mı tesviye bozuk, yoksa sadece belli katlarda mı?', yes: 'q2', no: 'q4' },
      { id: 'q2', type: 'decision', text: 'Encoder sinyali sağlıklı mı?', detail: 'VVVF sürücüden encoder geri bildirimini kontrol edin. Puls sayısı doğru mu?', yes: 'q3', no: 'r1' },
      { id: 'r1', type: 'result', text: '✅ Encoder arızalı veya bağlantısı gevşek', detail: 'Encoder konnektörünü çıkarıp takın. Encoder kablosu hasar görmüş olabilir. A/B/Z sinyallerini osiloskop ile kontrol edin.' },
      { id: 'q3', type: 'decision', text: 'Fren anında tutuyor mu?', detail: 'Motor durduğunda fren hemen kapanıyor mu? Kayma var mı?', yes: 'r2', no: 'r3' },
      { id: 'r2', type: 'result', text: '✅ Sürücü parametresi veya yük dengeleme ayarı bozuk', detail: 'VVVF sürücünün deceleration ramp ve DC brake parametrelerini kontrol edin. Counterweight dengelemesini gözden geçirin.' },
      { id: 'r3', type: 'result', text: '✅ Fren balataları aşınmış veya fren bobini zayıf', detail: 'Fren hava boşluğunu kontrol edin (0.2-0.5mm). Balata kalınlığını ölçün. Fren bobini akımını kontrol edin.' },
      { id: 'q4', type: 'decision', text: 'Kat mıknatısı/sensör yerinde mi?', detail: 'O kattaki tesviye mıknatısının veya sensörünün fiziksel konumunu kontrol edin.', yes: 'r4', no: 'r5' },
      { id: 'r4', type: 'result', text: '✅ Kat öğrenme (self-learning) gerekli', detail: 'PLC\'de kat öğrenme prosedürünü çalıştırın. Bazı sistemlerde otomatik, bazılarında manuel kat yüksekliği girilir.' },
      { id: 'r5', type: 'result', text: '✅ Mıknatıs/sensör kayma veya hasar', detail: 'Mıknatısı doğru konuma sabitleyin. Sensör kablosunu ve bağlantısını kontrol edin.' },
    ],
  },
  {
    id: 'noise',
    title: 'Anormal Ses / Titreşim',
    icon: '🔊',
    description: 'Motor, fren veya ray kaynaklı anormal ses veya titreşim',
    symptom: 'Çalışma sırasında gürültü, vuruntu veya titreşim',
    nodes: [
      { id: 'start', type: 'start', text: 'Ses/titreşim problemi', next: 'q1' },
      { id: 'q1', type: 'decision', text: 'Ses hareket sırasında mı duruşta mı?', detail: 'Ses sadece asansör hareket ederken mi geliyor, yoksa duruyorken de mi?', yes: 'q2', no: 'q5' },
      { id: 'q2', type: 'decision', text: 'Ses motordan mı geliyor?', detail: 'Makine dairesinde motorun yanında durarak sesi dinleyin.', yes: 'q3', no: 'q4' },
      { id: 'q3', type: 'decision', text: 'Rulman sesi mi? (Hırıltı/vınlama)', detail: 'Düzenli "hırr" sesi rulman aşınmasını gösterir. Yüksek frekanslı vınlama VVVF kaynaklı olabilir.', yes: 'r1', no: 'r2' },
      { id: 'r1', type: 'result', text: '✅ Motor rulmanı aşınmış → Değiştir', detail: 'Rulman değişimi yapın. Aynı tip ve boyutta rulman kullanın. Montajda uygun tork uygulayın.' },
      { id: 'r2', type: 'result', text: '✅ VVVF sürücü switching frekansı veya motor rezonansı', detail: 'Sürücü carrier frequency parametresini değiştirin (2kHz → 4kHz). Motor montaj cıvatalarını kontrol edin.' },
      { id: 'q4', type: 'decision', text: 'Ray kaynaklı mı? (Kat geçişlerinde vuruntu)', detail: 'Belirli katlarda mı oluyor? Ray ek yerlerinde boşluk olabilir.', yes: 'r3', no: 'r4' },
      { id: 'r3', type: 'result', text: '✅ Ray ek yeri boşluğu veya ray eğriliği', detail: 'Ray ek yerlerini kontrol edin — 0.05mm\'den fazla basamak olmamalı. Ray braketlerini sıkın.' },
      { id: 'r4', type: 'result', text: '✅ Kılavuz ayakkabı (pabuç) aşınmış veya ayarsız', detail: 'Kılavuz pabuçlarını kontrol edin. Aşınmışsa değiştirin. Ray-pabuç boşluğunu ayarlayın.' },
      { id: 'q5', type: 'decision', text: 'Fren sesi mi? (Duruşta "tık" veya "vız")', detail: 'Motor durduğunda fren kapanma sesi normal olabilir ama sürekli ses anormal.', yes: 'r5', no: 'r6' },
      { id: 'r5', type: 'result', text: '✅ Fren ayarı veya balata problemi', detail: 'Fren hava boşluğunu ayarlayın. Balata yüzeyini temizleyin. Balatanın düzgün oturduğunu kontrol edin.' },
      { id: 'r6', type: 'result', text: '✅ Kontaktör vibrasyonu veya trafo uğultusu', detail: 'Kontaktör kontaklarını temizleyin. Trafo montaj cıvatalarını sıkın. Kontaktör bobinini kontrol edin.' },
    ],
  },
];

// ═══════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════
const Troubleshooting = () => {
  const [activeChart, setActiveChart] = useState<FlowChart>(flowcharts[0]);
  const [currentNodeId, setCurrentNodeId] = useState('start');
  const [history, setHistory] = useState<string[]>(['start']);

  const currentNode = activeChart.nodes.find(n => n.id === currentNodeId)!;

  const handleAnswer = (nextId: string | undefined) => {
    if (!nextId) return;
    setCurrentNodeId(nextId);
    setHistory(prev => [...prev, nextId]);
  };

  const handleBack = () => {
    if (history.length <= 1) return;
    const newHistory = history.slice(0, -1);
    setHistory(newHistory);
    setCurrentNodeId(newHistory[newHistory.length - 1]);
  };

  const handleReset = () => {
    setCurrentNodeId('start');
    setHistory(['start']);
  };

  const handleSelectChart = (chart: FlowChart) => {
    setActiveChart(chart);
    setCurrentNodeId('start');
    setHistory(['start']);
  };

  // Build visited path for visualization
  const visitedNodes = new Set(history);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-14 px-6 py-8 max-w-6xl mx-auto">
        {/* Title */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <HelpCircle className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Sorun Giderme Akış Şemaları</h1>
              <p className="text-sm text-muted-foreground">Adım adım karar ağaçları ile arıza teşhisi yap</p>
            </div>
          </div>
          <ModuleCompleteButton moduleId="troubleshoot" />
        </div>

        {/* Scenario selector */}
        <div className="flex items-center gap-3 flex-wrap mb-6">
          {flowcharts.map(chart => (
            <button
              key={chart.id}
              onClick={() => handleSelectChart(chart)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-mono transition-colors ${
                activeChart.id === chart.id
                  ? 'bg-primary text-primary-foreground font-bold'
                  : 'bg-secondary text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{chart.icon}</span>
              <span>{chart.title}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Flow map */}
          <div className="lg:col-span-1">
            <div className="industrial-panel p-4 sticky top-20">
              <h2 className="text-xs font-bold text-foreground font-mono mb-3">🗺️ AKIŞ HARİTASI</h2>
              <div className="space-y-1">
                {activeChart.nodes.map(node => {
                  const isVisited = visitedNodes.has(node.id);
                  const isCurrent = node.id === currentNodeId;

                  return (
                    <div
                      key={node.id}
                      className={`flex items-center gap-2 px-2 py-1.5 rounded text-[10px] font-mono transition-colors ${
                        isCurrent ? 'bg-primary/20 text-primary font-bold' :
                        isVisited ? 'bg-primary/5 text-foreground' :
                        'text-muted-foreground/40'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        node.type === 'start' ? 'bg-primary' :
                        node.type === 'decision' ? 'bg-accent' :
                        node.type === 'action' ? 'bg-muted-foreground' :
                        'bg-primary'
                      } ${!isVisited ? 'opacity-30' : ''}`} />
                      <span className="truncate">{node.text}</span>
                      {isCurrent && <span className="ml-auto">◀</span>}
                    </div>
                  );
                })}
              </div>

              {/* Progress */}
              <div className="mt-4 pt-3 border-t border-border">
                <div className="text-[10px] font-mono text-muted-foreground">
                  Adım: {history.length} / {activeChart.nodes.length} düğüm
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive flow */}
          <div className="lg:col-span-2">
            <div className="industrial-panel p-6">
              {/* Scenario info */}
              <div className="bg-primary/5 rounded-lg p-4 mb-6 border border-primary/10">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xl">{activeChart.icon}</span>
                  <h2 className="text-sm font-bold text-foreground">{activeChart.title}</h2>
                </div>
                <p className="text-xs text-muted-foreground">Belirti: {activeChart.symptom}</p>
              </div>

              {/* Breadcrumb path */}
              <div className="flex items-center gap-1 flex-wrap mb-6">
                {history.map((nodeId, i) => {
                  const node = activeChart.nodes.find(n => n.id === nodeId);
                  if (!node) return null;
                  return (
                    <span key={i} className="flex items-center gap-1">
                      {i > 0 && <ArrowRight className="w-3 h-3 text-muted-foreground" />}
                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                        i === history.length - 1 ? 'bg-primary/20 text-primary font-bold' : 'bg-secondary text-muted-foreground'
                      }`}>
                        {node.text.substring(0, 25)}{node.text.length > 25 ? '...' : ''}
                      </span>
                    </span>
                  );
                })}
              </div>

              {/* Current node */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentNodeId}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className={`rounded-xl border-2 p-6 ${
                    currentNode.type === 'start' ? 'border-primary bg-primary/5' :
                    currentNode.type === 'decision' ? 'border-accent bg-accent/5' :
                    currentNode.type === 'action' ? 'border-muted-foreground/30 bg-muted/20' :
                    'border-primary bg-primary/5'
                  }`}>
                    {/* Node type badge */}
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-bold ${
                        currentNode.type === 'start' ? 'bg-primary/20 text-primary' :
                        currentNode.type === 'decision' ? 'bg-accent/20 text-accent-foreground' :
                        currentNode.type === 'action' ? 'bg-secondary text-muted-foreground' :
                        'bg-primary text-primary-foreground'
                      }`}>
                        {currentNode.type === 'start' ? '🏁 BAŞLANGIÇ' :
                         currentNode.type === 'decision' ? '❓ KARAR' :
                         currentNode.type === 'action' ? '🔧 EYLEM' :
                         '✅ SONUÇ'}
                      </span>
                    </div>

                    {/* Question/Text */}
                    <h3 className="text-lg font-bold text-foreground mb-2">{currentNode.text}</h3>
                    {currentNode.detail && (
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">{currentNode.detail}</p>
                    )}

                    {/* Action buttons */}
                    {currentNode.type === 'decision' && (
                      <div className="flex items-center gap-3 mt-4">
                        <button
                          onClick={() => handleAnswer(currentNode.yes)}
                          className="flex-1 px-4 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity"
                        >
                          ✅ EVET
                        </button>
                        <button
                          onClick={() => handleAnswer(currentNode.no)}
                          className="flex-1 px-4 py-3 rounded-lg bg-secondary text-foreground font-bold text-sm hover:bg-secondary/80 transition-colors border border-border"
                        >
                          ❌ HAYIR
                        </button>
                      </div>
                    )}

                    {currentNode.type === 'start' && currentNode.next && (
                      <button
                        onClick={() => handleAnswer(currentNode.next)}
                        className="mt-4 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-sm"
                      >
                        Teşhise Başla <ChevronRight className="w-4 h-4 inline" />
                      </button>
                    )}

                    {currentNode.type === 'action' && currentNode.next && (
                      <button
                        onClick={() => handleAnswer(currentNode.next)}
                        className="mt-4 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-bold text-sm"
                      >
                        Devam <ArrowDown className="w-4 h-4 inline" />
                      </button>
                    )}

                    {currentNode.type === 'result' && (
                      <div className="mt-4 flex items-center gap-3">
                        <button
                          onClick={handleReset}
                          className="px-4 py-2 rounded-lg bg-secondary text-foreground text-sm font-bold flex items-center gap-2"
                        >
                          <RotateCcw className="w-3 h-3" /> Başa Dön
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-4">
                <button
                  onClick={handleBack}
                  disabled={history.length <= 1}
                  className="text-xs text-muted-foreground hover:text-foreground disabled:opacity-30 flex items-center gap-1"
                >
                  ← Önceki adım
                </button>
                <button
                  onClick={handleReset}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Sıfırla
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Troubleshooting;
