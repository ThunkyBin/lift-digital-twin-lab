export type ElevatorTypeId = 'mrl-gearless' | 'machine-room-geared' | 'hydraulic' | 'freight';

export interface ElevatorTypeSpec {
  id: ElevatorTypeId;
  name: string;
  nameEn: string;
  icon: string; // emoji for quick identification
  description: string;
  specs: {
    maxSpeed: string;
    maxCapacity: string;
    maxFloors: string;
    motorType: string;
    driveType: string;
    controlType: string;
    brakeType: string;
    doorType: string;
    safetyDevices: string[];
  };
  panelComponents: PanelComponentDef[];
  uniqueComponents: string[]; // component IDs specific to this type
  excludedComponents: string[]; // component IDs NOT present in this type
  ioOverrides: IOOverride[];
  color: string; // accent color for UI
}

export interface PanelComponentDef {
  id: string;
  name: string;
  nameEn: string;
  category: 'power' | 'control' | 'safety' | 'communication' | 'drive' | 'io';
  brand?: string;
  description: string;
}

export interface IOOverride {
  signalId: string;
  name?: string;
  unit?: string;
  defaultValue?: number | boolean;
}

export const elevatorTypes: ElevatorTypeSpec[] = [
  // ==========================================
  // 1. MAKİNE DAİRESİZ - DİŞLİSİZ (MRL)
  // ==========================================
  {
    id: 'mrl-gearless',
    name: 'Makine Dairesiz (MRL) – Dişlisiz',
    nameEn: 'Machine Room-Less – Gearless',
    icon: '⚡',
    description: 'Modern binalarda en yaygın kullanılan tip. Kompakt PMSM motor kuyu tepesine monte edilir, ayrı makine dairesi gerektirmez. Yüksek verimlilik ve düşük enerji tüketimi.',
    color: 'hsl(200 80% 45%)',
    specs: {
      maxSpeed: '2.5 m/s',
      maxCapacity: '1600 kg (21 kişi)',
      maxFloors: '30+ kat',
      motorType: 'PMSM (Kalıcı Mıknatıslı Senkron Motor)',
      driveType: 'VVVF Frekans Dönüştürücü',
      controlType: 'Mikroişlemci / PLC tabanlı',
      brakeType: 'Çift diskli elektromanyetik fren',
      doorType: 'Otomatik teleskopik / merkezi açılır',
      safetyDevices: [
        'Hız regülatörü', 'Paraşüt tertibatı', 'Tampon',
        'Aşırı yük sensörü', 'Deprem sensörü', 'ARD (Otomatik Kurtarma)',
        'Kabin üstü stop butonu', 'Kuyu dibi stop butonu',
      ],
    },
    panelComponents: [
      { id: 'p-mrl-plc', name: 'PLC Kontrol Kartı', nameEn: 'PLC Controller', category: 'control', brand: 'Schneider / STEP', description: 'Ana kumanda mantığı, kat çağrı yönetimi, grup kontrol' },
      { id: 'p-mrl-vvvf', name: 'VVVF Sürücü', nameEn: 'VVVF Drive', category: 'drive', brand: 'Yaskawa L1000A / ABB ACS355', description: 'Motor hız ve tork kontrolü, enerji geri kazanımı' },
      { id: 'p-mrl-main-contactor', name: 'Ana Kontaktör', nameEn: 'Main Contactor', category: 'power', brand: 'Schneider LC1D', description: 'Ana güç devresi kontaktörü' },
      { id: 'p-mrl-brake-contactor', name: 'Fren Kontaktörü', nameEn: 'Brake Contactor', category: 'safety', brand: 'Schneider LC1D', description: 'Çift fren bobini kontrolü' },
      { id: 'p-mrl-safety-relay', name: 'Emniyet Rölesi', nameEn: 'Safety Relay', category: 'safety', brand: 'Pilz PNOZ', description: 'Emniyet zinciri izleme, çift kanal güvenlik' },
      { id: 'p-mrl-transformer', name: 'Kontrol Trafosu', nameEn: 'Control Transformer', category: 'power', description: '380V → 24V DC / 110V AC dönüşüm' },
      { id: 'p-mrl-ups', name: 'ARD / UPS', nameEn: 'ARD / UPS', category: 'safety', description: 'Elektrik kesintisinde otomatik kurtarma' },
      { id: 'p-mrl-door-ctrl', name: 'Kapı Kontrol Kartı', nameEn: 'Door Controller', category: 'control', brand: 'Wittur Hydra', description: 'Kapı motoru sürücüsü ve konum kontrolü' },
      { id: 'p-mrl-encoder', name: 'Motor Enkoderi', nameEn: 'Motor Encoder', category: 'io', description: 'Pozisyon ve hız geri beslemesi' },
      { id: 'p-mrl-display', name: 'Kat Göstergesi Sürücüsü', nameEn: 'Floor Display Driver', category: 'communication', description: 'CAN/RS485 haberleşme ile kat göstergesi kontrolü' },
    ],
    uniqueComponents: ['traction-machine', 'traction-sheave', 'encoder', 'vvvf-drive'],
    excludedComponents: ['hydraulic-pump', 'hydraulic-cylinder', 'hydraulic-valve', 'gear-reducer'],
    ioOverrides: [],
  },

  // ==========================================
  // 2. MAKİNE DAİRELİ - DİŞLİLİ
  // ==========================================
  {
    id: 'machine-room-geared',
    name: 'Makine Daireli – Dişlili',
    nameEn: 'Machine Room – Geared',
    icon: '⚙️',
    description: 'Klasik asansör sistemi. Ayrı makine dairesinde solucan dişli redüktörlü motor kullanılır. Orta hızlı uygulamalar için uygundur. Bakımı kolay ancak enerji verimliliği düşüktür.',
    color: 'hsl(38 92% 50%)',
    specs: {
      maxSpeed: '1.75 m/s',
      maxCapacity: '2000 kg (26 kişi)',
      maxFloors: '15 kat',
      motorType: 'Asenkron Motor + Solucan Dişli Redüktör',
      driveType: 'VVVF veya 2-hız sistemi',
      controlType: 'PLC veya Röle bazlı',
      brakeType: 'Tek/çift diskli elektromanyetik fren',
      doorType: 'Otomatik merkezi veya teleskopik',
      safetyDevices: [
        'Hız regülatörü', 'Paraşüt tertibatı', 'Tampon',
        'Son kat kesmesi', 'Faz koruma rölesi', 'Aşırı yük sensörü',
        'Kuyu dibi stop', 'Makine dairesi yangın algılama',
      ],
    },
    panelComponents: [
      { id: 'p-geared-plc', name: 'PLC / Röle Kartı', nameEn: 'PLC / Relay Board', category: 'control', brand: 'Arkel / STEP', description: 'Kat mantığı, yön kontrolü ve çağrı yönetimi' },
      { id: 'p-geared-vvvf', name: 'VVVF Sürücü', nameEn: 'VVVF Drive', category: 'drive', brand: 'Yaskawa A1000 / Fuji', description: 'Asenkron motor hız kontrolü' },
      { id: 'p-geared-star-delta', name: 'Yıldız-Üçgen Kontaktörleri', nameEn: 'Star-Delta Contactors', category: 'power', brand: 'Schneider', description: 'Eski tip 2-hız sistemlerde kalkış kontaktörleri' },
      { id: 'p-geared-main-contactor', name: 'Ana Kontaktör', nameEn: 'Main Contactor', category: 'power', brand: 'Siemens 3RT', description: 'Güç devresi ana kontaktörü' },
      { id: 'p-geared-direction', name: 'Yön Kontaktörleri', nameEn: 'Direction Contactors', category: 'power', description: 'Yukarı/aşağı yön kontaktörleri (2-hız sistemde)' },
      { id: 'p-geared-brake', name: 'Fren Kontaktörü', nameEn: 'Brake Contactor', category: 'safety', description: 'Fren bobini kontrolü' },
      { id: 'p-geared-phase-relay', name: 'Faz Koruma Rölesi', nameEn: 'Phase Protection Relay', category: 'safety', brand: 'Selec 900CPR', description: 'Faz sırası, faz kaybı ve düşük gerilim koruması' },
      { id: 'p-geared-transformer', name: 'Güç Trafosu', nameEn: 'Power Transformer', category: 'power', description: '380V → 220V / 110V / 24V dönüşüm' },
      { id: 'p-geared-thermal', name: 'Termik Röle', nameEn: 'Thermal Overload Relay', category: 'safety', brand: 'Schneider LRD', description: 'Motor aşırı akım koruması' },
      { id: 'p-geared-timer', name: 'Zaman Röleleri', nameEn: 'Timer Relays', category: 'control', description: 'Kapı bekleme, park süresi, yeniden seviye zamanlayıcıları' },
    ],
    uniqueComponents: ['traction-machine', 'traction-sheave', 'gear-reducer', 'motor'],
    excludedComponents: ['hydraulic-pump', 'hydraulic-cylinder', 'hydraulic-valve'],
    ioOverrides: [
      { signalId: 'ai-speed', defaultValue: 0, unit: 'm/s' },
      { signalId: 'ao-drive-freq', defaultValue: 0, unit: 'Hz' },
    ],
  },

  // ==========================================
  // 3. HİDROLİK ASANSÖR
  // ==========================================
  {
    id: 'hydraulic',
    name: 'Hidrolik Asansör',
    nameEn: 'Hydraulic Elevator',
    icon: '🛢️',
    description: 'Düşük katlı binalarda (genellikle 6 kata kadar) kullanılır. Hidrolik pompa ve piston sistemiyle çalışır. Makine dairesi zemin veya bodrum katta bulunur. Halat gerektirmez (direkt itme).',
    color: 'hsl(142 70% 45%)',
    specs: {
      maxSpeed: '0.63 m/s',
      maxCapacity: '5000 kg',
      maxFloors: '6 kat',
      motorType: '3 Fazlı Asenkron Motor (Pompa tahrikli)',
      driveType: 'Valf kontrollü / Soft starter',
      controlType: 'PLC veya Röle bazlı',
      brakeType: 'Hidrolik kilit valfi (mekanik fren yok)',
      doorType: 'Otomatik veya yarı otomatik',
      safetyDevices: [
        'Aşırı basınç valfi', 'Patlama valfi (rupture valve)',
        'Manuel iniş valfi', 'Yağ sıcaklık sensörü',
        'Tampon', 'Son kat kesici', 'Aşırı yük sensörü',
      ],
    },
    panelComponents: [
      { id: 'p-hyd-plc', name: 'PLC Kontrol Kartı', nameEn: 'PLC Controller', category: 'control', brand: 'GMV / Bucher', description: 'Kat mantığı, valf kontrolü, hız profili' },
      { id: 'p-hyd-soft-starter', name: 'Yumuşak Yol Verici', nameEn: 'Soft Starter', category: 'drive', brand: 'Siemens 3RW', description: 'Pompa motoru yumuşak kalkış' },
      { id: 'p-hyd-pump-contactor', name: 'Pompa Kontaktörü', nameEn: 'Pump Contactor', category: 'power', brand: 'Schneider LC1D', description: 'Pompa motoru güç kontrolü' },
      { id: 'p-hyd-valve-block', name: 'Valf Bloğu', nameEn: 'Valve Block', category: 'drive', brand: 'Bucher / GMV', description: 'Yukarı/aşağı/durdurma oransal valf kontrolü' },
      { id: 'p-hyd-pressure-sw', name: 'Basınç Şalteri', nameEn: 'Pressure Switch', category: 'safety', description: 'Aşırı/düşük basınç koruması' },
      { id: 'p-hyd-oil-temp', name: 'Yağ Sıcaklık Sensörü', nameEn: 'Oil Temperature Sensor', category: 'io', description: 'Hidrolik yağ sıcaklık izleme' },
      { id: 'p-hyd-level-sensor', name: 'Yağ Seviye Sensörü', nameEn: 'Oil Level Sensor', category: 'io', description: 'Hidrolik tank yağ seviyesi' },
      { id: 'p-hyd-manual-valve', name: 'Manuel İniş Valfi', nameEn: 'Manual Lowering Valve', category: 'safety', description: 'Elektrik kesintisinde manuel iniş' },
      { id: 'p-hyd-thermal', name: 'Termik Röle', nameEn: 'Thermal Overload', category: 'safety', brand: 'Schneider LRD', description: 'Pompa motoru aşırı akım koruması' },
      { id: 'p-hyd-phase-relay', name: 'Faz Koruma Rölesi', nameEn: 'Phase Protection', category: 'safety', description: 'Faz sırası ve faz kaybı koruması' },
    ],
    uniqueComponents: ['hydraulic-pump', 'hydraulic-cylinder', 'hydraulic-valve'],
    excludedComponents: ['traction-machine', 'traction-sheave', 'counterweight', 'ropes', 'encoder', 'gear-reducer'],
    ioOverrides: [
      { signalId: 'ai-motor-current', name: 'Pompa Motor Akımı', unit: 'A', defaultValue: 0 },
      { signalId: 'ai-speed', name: 'Kabin Hızı', unit: 'm/s', defaultValue: 0 },
      { signalId: 'ao-drive-freq', name: 'Pompa Frekansı', unit: 'Hz', defaultValue: 0 },
      { signalId: 'ao-drive-voltage', name: 'Sistem Basıncı', unit: 'bar', defaultValue: 0 },
    ],
  },

  // ==========================================
  // 4. MONŞARJ (YÜK ASANSÖRÜ)
  // ==========================================
  {
    id: 'freight',
    name: 'Monşarj (Yük Asansörü)',
    nameEn: 'Freight / Goods Elevator',
    icon: '📦',
    description: 'Endüstriyel ve ticari binalarda ağır yük taşıma için tasarlanmıştır. Geniş kabin, dayanıklı zemin, çift hızlı veya VVVF tahrikli. Genellikle makine daireli dişlili sistem kullanılır.',
    color: 'hsl(25 85% 55%)',
    specs: {
      maxSpeed: '1.0 m/s',
      maxCapacity: '10.000 kg',
      maxFloors: '10 kat',
      motorType: 'Asenkron Motor + Dişli Redüktör (ağır hizmet)',
      driveType: 'VVVF veya 2-hız kontaktörlü',
      controlType: 'PLC bazlı (basit kumanda)',
      brakeType: 'Çift diskli ağır hizmet freni',
      doorType: 'Dikey kayar (guillotine) veya yatay çift panel',
      safetyDevices: [
        'Hız regülatörü (ağır hizmet)', 'Paraşüt (ani durdurma tipi)',
        'Yağlı tampon', 'Aşırı yük sensörü (platformlu)',
        'Işık perdesi', 'Son kat kesici',
        'Manuel hareket imkanı',
      ],
    },
    panelComponents: [
      { id: 'p-frt-plc', name: 'PLC Kontrol Kartı', nameEn: 'PLC Controller', category: 'control', brand: 'Arkel / STEP', description: 'Basit kat mantığı, yön kontrolü' },
      { id: 'p-frt-vvvf', name: 'VVVF Sürücü', nameEn: 'VVVF Drive', category: 'drive', brand: 'Yaskawa / Fuji', description: 'Ağır hizmet motor kontrolü' },
      { id: 'p-frt-main-contactor', name: 'Ana Kontaktör', nameEn: 'Main Contactor', category: 'power', brand: 'Siemens 3RT (büyük boy)', description: 'Yüksek akım güç kontaktörü' },
      { id: 'p-frt-brake', name: 'Çift Fren Kontaktörü', nameEn: 'Dual Brake Contactor', category: 'safety', description: 'Çift fren bobini bağımsız kontrolü' },
      { id: 'p-frt-overload', name: 'Yük Hücresi / Platform', nameEn: 'Load Cell / Platform', category: 'io', description: 'Hassas yük ölçümü, aşırı yük kesici' },
      { id: 'p-frt-light-curtain', name: 'Işık Perdesi', nameEn: 'Light Curtain', category: 'safety', description: 'Kapı alanı güvenlik taraması' },
      { id: 'p-frt-thermal', name: 'Ağır Hizmet Termik', nameEn: 'Heavy Duty Thermal', category: 'safety', brand: 'Schneider LR9', description: 'Yüksek akımlı motor koruması' },
      { id: 'p-frt-phase-relay', name: 'Faz Koruma', nameEn: 'Phase Protection', category: 'safety', description: 'Faz izleme ve koruma' },
      { id: 'p-frt-door-contactor', name: 'Kapı Motoru Kontaktörü', nameEn: 'Door Motor Contactor', category: 'power', description: 'Ağır kapı motoru kontrolü (dikey kayar kapı)' },
      { id: 'p-frt-manual-drive', name: 'Manuel Hareket Şalteri', nameEn: 'Manual Drive Switch', category: 'control', description: 'Bakım sırasında elle hareket ettirme' },
    ],
    uniqueComponents: ['traction-machine', 'traction-sheave', 'gear-reducer', 'motor'],
    excludedComponents: ['hydraulic-pump', 'hydraulic-cylinder', 'hydraulic-valve'],
    ioOverrides: [
      { signalId: 'ai-load', name: 'Yük', unit: 'kg', defaultValue: 0 },
      { signalId: 'ai-motor-current', name: 'Motor Akımı', unit: 'A', defaultValue: 0 },
    ],
  },
];

export const getElevatorType = (id: ElevatorTypeId): ElevatorTypeSpec => {
  return elevatorTypes.find(t => t.id === id) || elevatorTypes[0];
};
