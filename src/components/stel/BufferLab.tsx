import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { bufferTeachingModel, type BufferFault, type BufferType } from '@/lib/bufferTeachingModel';

const labels: Record<BufferFault, string> = { healthy: 'Arıza eklenmedi', stroke: 'Kullanılabilir strok yetersiz', damping: 'Hidrolik sönümleme kaybı', sensor: 'Geri dönüş sensörü arızası' };
const format = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 2, minimumFractionDigits: 2 });

export default function BufferLab() {
  const [mass, setMass] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [type, setType] = useState<BufferType>('hydraulic');
  const [fault, setFault] = useState<BufferFault>('healthy');
  const [time, setTime] = useState(0);
  const [running, setRunning] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [feedback, setFeedback] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setTime(t => Math.min(1, t + 1 / 120)), 50);
    return () => window.clearInterval(timer);
  }, [running]);
  useEffect(() => { if (time >= 1) setRunning(false); }, [time]);
  const changed = () => { setTime(0); setRunning(false); setFeedback(false); setAnswer(null); };
  const reset = () => { changed(); setMass(1); setSpeed(1); setType('hydraulic'); setFault('healthy'); };
  const model = bufferTeachingModel(mass, speed, type, fault);
  const contact = Math.max(0, Math.min(1, (time - .25) / .3));
  const release = Math.max(0, Math.min(1, (time - .55) / .4));
  const maxCompression = Math.min(1, model.energy / model.capacity);
  const compression = maxCompression * contact * (1 - release);
  const springBounce = type === 'spring' && time > .55 ? Math.sin(release * Math.PI) * 26 * maxCompression : 0;
  const cabinBottom = time < .25 ? 160 + time / .25 * 110 : 270 + compression * 55 - springBounce;
  const stage = time === 0 ? 'Hazır' : time < .25 ? 'Yaklaşma' : time < .55 ? 'Sıkışma / enerji aktarımı' : time < .95 ? (type === 'spring' ? 'Yayın geri vermesi' : 'Kontrollü geri dönüş — çizim') : 'Model tamamlandı';
  const currentTransfer = model.transferred * contact * (type === 'spring' ? 1 - release : 1);
  const sensorReturned = time >= .95 && fault !== 'sensor';
  const result = model.outcome === 'capacity'
    ? 'Model sınırı aşıldı: bu soyut strok / enerji kapasitesi gelen enerjiyi karşılamıyor.'
    : model.outcome === 'sensor'
      ? 'Çizimde mekanik dönüş var, geri dönüş teyidi yok. Tek bir sinyalden mekanik durum çıkarılamaz.'
      : 'Bu kurgu ayarlarda enerji sınırı aşılmadı ve geri dönüş teyidi geldi. Gerçek tesis için uygunluk sonucu değildir.';
  const points = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40; const c = Math.max(0, Math.min(1, (t - .25) / .3)); const r = Math.max(0, Math.min(1, (t - .55) / .4));
    return `${30 + t * 360},${130 - model.transferred * c * (type === 'spring' ? 1 - r : 1) / 4 * 105}`;
  }).join(' ');
  return <section className="space-y-6 text-base leading-relaxed text-slate-800" aria-label="Tampon dinamik laboratuvarı">
    <header><p className="font-semibold uppercase tracking-wider text-emerald-700">Dijital güvenlik laboratuvarı</p><h2 className="text-2xl font-bold">Tampon: hareketten enerjiye</h2><p>Önce kütleyi, sonra hızı değiştir. Kabinin yaklaşmasını, tamponun sıkışmasını ve geri dönüş teyidini birlikte izle.</p></header>
    <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-4"><strong>Yalnızca idealize eğitim modeli.</strong> Kütle, hız, strok ve enerji boyutsuz / normalize değerlerdir; kg, m/s, mm veya joule değildir. Animasyon zamanı gerçek çarpışma süresi değildir. E = ½ m v² yalnız kinetik enerji ilişkisini öğretir; yerçekimi işi, kuvvet–strok eğrisi, ivme ve gerçek tampon hesabı burada çözülmez. EN 81 kabul testi, ürün seçimi veya fiziksel darbe deneyi talimatı değildir.</div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,1fr)]">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xl font-semibold">Kabin ve tampon</h3><span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800" data-testid="buffer-stage">{stage}</span></div>
        <svg viewBox="0 0 420 400" className="mx-auto w-full max-w-lg" role="img" aria-label={`Şematik kabin, ${type === 'spring' ? 'yaylı' : 'hidrolik'} tampon ve geri dönüş göstergesi`}>
          <rect x="55" y="30" width="270" height="330" rx="8" fill="#f1f5f9"/><path d="M75 35V360M305 35V360" stroke="#94a3b8" strokeWidth="5"/><path d="M45 365H340" stroke="#334155" strokeWidth="9"/>
          <g transform={`translate(0 ${cabinBottom - 160})`}><rect x="110" y="50" width="160" height="110" rx="8" fill="#d1fae5" stroke="#047857" strokeWidth="3"/><path d="M190 50V160M120 145H260" stroke="#047857" strokeWidth="2"/><text x="190" y="85" textAnchor="middle" fill="#064e3b" fontSize="17">KABİN</text><text x="190" y="112" textAnchor="middle" fill="#065f46" fontSize="15">m = {format(mass)}</text></g>
          <rect x="153" y="350" width="74" height="12" rx="3" fill="#475569"/>
          {type === 'hydraulic' ? <><rect x="168" y="312" width="44" height="38" rx="4" fill="#fdba74" stroke="#9a3412" strokeWidth="2"/><rect x="183" y={274 + compression * 55} width="14" height={Math.max(2, 48 - compression * 55)} fill="#64748b"/><text x="244" y="338" fontSize="15" fill="#9a3412">yağ / sönüm</text></> : <path d={Array.from({length:11},(_,i) => `${i === 0 ? 'M' : 'L'}${i === 0 || i === 10 ? 190 : i % 2 ? 169 : 211} ${278 + compression * 55 + i * (72 - compression * 55) / 10}`).join(' ')} fill="none" stroke="#b45309" strokeWidth="5"/>}
          <rect x="150" y={270 + compression * 55} width="80" height="8" rx="3" fill="#334155"/>
          <circle cx="344" cy="295" r="9" fill={sensorReturned ? '#059669' : fault === 'sensor' && time >= .95 ? '#dc2626' : '#94a3b8'}/><text x="344" y="325" textAnchor="middle" fontSize="14" fill="#334155">teyit</text>
          <text x="190" y="390" textAnchor="middle" fontSize="15" fill="#475569">Şematik hareket — ölçekli çizim değildir</text>
        </svg>
        <div className="flex flex-wrap gap-3"><button type="button" className="rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-50" disabled={time >= 1} onClick={() => setRunning(v => !v)}>{running ? 'Duraklat' : time > 0 ? 'Devam et' : 'Modeli çalıştır'}</button><button type="button" className="rounded-lg border border-slate-400 px-5 py-3 font-semibold" onClick={reset}>Sıfırla</button></div>
        <label className="mt-4 block font-medium">Animasyon ilerlemesi<progress className="block h-3 w-full accent-emerald-700" value={time} max={1}/></label>
      </div>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-xl font-semibold">Kurgu koşullarını değiştir</h3>
        <label className="block font-semibold">Normalize kütle: {format(mass)}<input className="mt-2 block w-full accent-emerald-700" type="range" aria-label="Normalize kütle" min="0.5" max="2" step="0.1" value={mass} onChange={e => { setMass(Number(e.target.value)); changed(); }}/></label>
        <label className="block font-semibold">Normalize yaklaşma hızı: {format(speed)}<input className="mt-2 block w-full accent-emerald-700" type="range" aria-label="Normalize yaklaşma hızı" min="0.5" max="2" step="0.1" value={speed} onChange={e => { setSpeed(Number(e.target.value)); changed(); }}/></label>
        <label className="block font-semibold">Tampon modeli<select className="mt-2 block w-full rounded-lg border border-slate-300 bg-white p-3" value={type} onChange={e => { setType(e.target.value as BufferType); if (e.target.value === 'spring' && fault === 'damping') setFault('healthy'); changed(); }}><option value="hydraulic">Hidrolik — enerji dağıtma</option><option value="spring">İdeal yay — enerji depolama</option></select></label>
        <label className="block font-semibold">Arıza senaryosu<select className="mt-2 block w-full rounded-lg border border-slate-300 bg-white p-3" value={fault} onChange={e => { setFault(e.target.value as BufferFault); changed(); }}>{Object.entries(labels).map(([value,label]) => <option key={value} value={value} disabled={value === 'damping' && type === 'spring'}>{label}</option>)}</select></label>
        <p className="rounded-lg bg-slate-50 p-3">Yay enerji depolar ve geri verebilir; hidrolik model enerji dağıtımını temsil eder. Gerçek hidrolik ürün ayrıca bir dönüş yayı içerebilir. Bu karşılaştırma yaylı tamponun her hızda kullanılabileceği anlamına gelmez; ürün belgesi ve geçerli standart koşulları belirleyicidir.</p>
        <p className="font-medium">Ayar değişince animasyon başa döner. “Arıza eklenmedi” seçimi, yüksek enerji için yeterli kapasite garantisi değildir.</p>
      </div>
    </div>
    <div className="grid gap-4 sm:grid-cols-3"><div className="rounded-xl bg-slate-900 p-5 text-white"><p>Başlangıç kinetik enerjisi</p><strong className="text-3xl" data-testid="buffer-energy">{format(model.energy)}</strong><p>½ × {format(mass)} × {format(speed)}²</p></div><div className="rounded-xl border border-slate-200 bg-white p-5"><p>Soyut enerji aktarım sınırı</p><strong className="text-3xl">{format(model.capacity)}</strong><p>{fault === 'stroke' ? 'Kurgu kullanılabilir strok azaltıldı.' : fault === 'damping' ? 'Kurgu etkin sönümleme azaltıldı.' : 'Öğretim için seçilmiş sabit sınır.'}</p></div><div className="rounded-xl border border-slate-200 bg-white p-5"><p>Sınır üstünde kalan enerji</p><strong className="text-3xl">{format(model.residual)}</strong><p>Sonuçların tümü normalize öğretim değeridir.</p></div></div>
    <div className="grid gap-6 lg:grid-cols-2"><section className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-xl font-semibold">Enerji aktarımı zaman çizgisi</h3><p>{type === 'spring' ? 'Yayda depolanan enerji' : 'Hidrolikte dağıtılan enerji'}: <strong>{format(currentTransfer)}</strong>. Eğri idealize bir anlatımdır; ölçülmüş bir ürün eğrisi değildir.</p><svg viewBox="0 0 430 170" className="w-full" role="img" aria-label="Normalize enerji aktarım eğrisi"><path d="M30 20V130H395" stroke="#64748b" fill="none"/><path d="M30 104H395M30 78H395M30 52H395M30 26H395" stroke="#e2e8f0"/><polyline points={points} stroke="#059669" fill="none" strokeWidth="4"/><line x1={30+time*360} x2={30+time*360} y1="20" y2="130" stroke="#ea580c" strokeWidth="2"/><text x="10" y="134" fontSize="14">0</text><text x="10" y="30" fontSize="14">4</text><text x="30" y="155" fontSize="14">Yaklaşma</text><text x="153" y="155" fontSize="14">Sıkışma</text><text x="280" y="155" fontSize="14">Geri dönüş</text></svg><p><strong>Karşılaştır:</strong> Aynı kütlede hızı 1 → 2 yapmak enerjiyi 0,50 → 2,00 çıkarır: dört kat. Kütleyi iki kat yapmak enerjiyi iki kat artırır.</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-xl font-semibold">Model ne anlatıyor?</h3><div role="status" className={`mt-3 rounded-xl p-4 ${time >= 1 && model.outcome !== 'nominal' ? 'bg-red-50 text-red-900' : 'bg-slate-50'}`}>{time >= 1 ? result : 'Animasyonu tamamlayınca enerji sınırı ve dönüş teyidini birlikte yorumlayacağız.'}</div><p className="mt-3"><strong>Geri dönüş teyidi:</strong> {time < .95 ? 'Henüz değerlendirilmedi' : sensorReturned ? 'Model sinyali geldi' : 'Model sinyali gelmedi'}</p><p className="mt-3">Yetersiz kapasitede çizim strok sonunda durur; kabin gerçekçi biçimde durdurulmuş sayılmaz. Artık enerjinin gerçek etkisi bu modelin dışında kalır. Sensör arızası enerji hesabını değiştirmez, durum teyidini değiştirir.</p></section></div>
    <section className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="text-xl font-semibold">Yorumunu kontrol et</h3><fieldset className="mt-3 space-y-3"><legend className="mb-3">Kütle sabitken yaklaşma hızı iki katına çıkarsa, bu modelde başlangıç enerjisi nasıl değişir?</legend>{['İki katına çıkar.', 'Dört katına çıkar; mevcut tamponun uygunluğu ayrıca doğrulanmalıdır.', 'Tampon tipi seçildiğinde enerji değişmez.'].map((text,index) => <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3" key={text}><input className="mt-1" type="radio" name="buffer-energy-quiz" checked={answer === index} onChange={() => { setAnswer(index); setFeedback(false); }}/>{text}</label>)}</fieldset><button className="mt-4 rounded-lg bg-slate-800 px-5 py-3 font-semibold text-white disabled:opacity-50" disabled={answer === null} onClick={() => setFeedback(true)}>Yanıtı değerlendir</button>{feedback && <p className="mt-4 rounded-lg bg-emerald-50 p-4" role="status">{answer === 1 ? 'Doğru. ' : 'Tekrar düşün. '}E = ½ m v² olduğundan hızın iki katı, enerjinin dört katıdır. Bu ilişki tek başına güvenli tampon seçimi veya saha kabulü sağlamaz.</p>}</section>
    <footer className="rounded-xl border border-slate-200 bg-white p-5"><h3 className="text-xl font-semibold">Sahaya taşınacak düşünce</h3><p>Önce tampon modeli, etiket/kapsam, bakım kaydı ve üreticinin geri dönüş izleme düzenini belgelerle eşleştir. Fiziksel darbe veya kuyu içi deneyi bu ekrana göre yapma; emniyet sinyalini köprüleme. EN 81-20 / EN 81-50 kapsam ve kabul koşulları için güncel lisanslı metin ve üretici belgesi gerekir.</p><div className="mt-3 flex flex-wrap gap-5"><Link className="font-semibold text-emerald-800 underline" to="/inspection">Denetim eğitim alanına geç →</Link><a className="font-semibold text-emerald-800 underline" href="https://www.oleoelevator.com/principle/" target="_blank" rel="noreferrer">Oleo — hidrolik tamponun çalışma ilkesi ↗</a><a className="font-semibold text-emerald-800 underline" href="https://www.oleoelevator.com/products/" target="_blank" rel="noreferrer">Oleo — ürün ailesi ve belgeler ↗</a></div></footer>
  </section>;
}
