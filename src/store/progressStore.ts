import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Module {
  id: string;
  title: string;
  description: string;
  path: string;
  category: 'simulation' | 'education' | 'reference';
  badge: string;
  badgeIcon: string;
}

export const MODULES: Module[] = [
  { id: 'simulator', title: 'Simülatör', description: '3D asansör modelini keşfet', path: '/simulator', category: 'simulation', badge: 'Dijital İkiz Uzmanı', badgeIcon: '🏗️' },
  { id: 'faults', title: 'Arıza Lab', description: 'Arıza senaryolarını çöz', path: '/faults', category: 'simulation', badge: 'Arıza Avcısı', badgeIcon: '🔍' },
  { id: 'panel', title: 'Pano Lab', description: 'Kumanda panosunu keşfet', path: '/panel', category: 'simulation', badge: 'Pano Ustası', badgeIcon: '🎛️' },
  { id: 'builder', title: 'Pano Kur', description: 'Kumanda panosu oluştur', path: '/builder', category: 'education', badge: 'Montaj Teknisyeni', badgeIcon: '🔧' },
  { id: 'motor', title: 'Motor Bağlantı', description: 'Motor bağlantılarını öğren', path: '/motor', category: 'education', badge: 'Motor Uzmanı', badgeIcon: '⚡' },
  { id: 'electrical', title: 'Temel Elektrik', description: 'Elektrik temellerini öğren', path: '/electrical', category: 'education', badge: 'Elektrik Bilgini', badgeIcon: '💡' },
  { id: 'schematics', title: 'Şema Okuma', description: 'Şema okumayı öğren', path: '/schematics', category: 'education', badge: 'Şema Okuyucu', badgeIcon: '📐' },
  { id: 'tools', title: 'Alet Rehberi', description: 'Aletleri tanı', path: '/tools', category: 'reference', badge: 'Alet Uzmanı', badgeIcon: '🛠️' },
  { id: 'troubleshoot', title: 'Sorun Giderme', description: 'Sorun giderme akışlarını takip et', path: '/troubleshoot', category: 'reference', badge: 'Sorun Çözücü', badgeIcon: '🧩' },
  { id: 'encyclopedia', title: 'Ansiklopedi', description: 'Bileşen ansiklopedisini incele', path: '/encyclopedia', category: 'reference', badge: 'Bilgi Deposu', badgeIcon: '📚' },
  { id: 'inspection', title: 'Denetim', description: 'Periyodik kontrol listesini öğren', path: '/inspection', category: 'reference', badge: 'Denetçi', badgeIcon: '🛡️' },
  { id: 'buffer-lab', title: 'Tampon Laboratuvarı', description: 'Tampon animasyonunda hız ve enerji ilişkisini incele', path: '/learn/buffer', category: 'education', badge: 'Enerji Modellemesi', badgeIcon: '🧮' },
  { id: 'learn', title: 'Öğrenme Merkezi', description: 'Senaryo bazlı eğitim', path: '/learn', category: 'education', badge: 'Öğrenci', badgeIcon: '🎓' },
];

interface ProgressState {
  completedModules: string[];
  completedAt: Record<string, number>;
  certificateIssued: boolean;
  certificateDate: number | null;
  userName: string;
  completeModule: (id: string) => void;
  uncompleteModule: (id: string) => void;
  isCompleted: (id: string) => boolean;
  getProgress: () => number;
  issueCertificate: (name: string) => void;
  resetAll: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      completedModules: [],
      completedAt: {},
      certificateIssued: false,
      certificateDate: null,
      userName: '',
      completeModule: (id) => {
        const state = get();
        if (!state.completedModules.includes(id)) {
          set({
            completedModules: [...state.completedModules, id],
            completedAt: { ...state.completedAt, [id]: Date.now() },
          });
        }
      },
      uncompleteModule: (id) => {
        const state = get();
        set({
          completedModules: state.completedModules.filter(m => m !== id),
        });
      },
      isCompleted: (id) => get().completedModules.includes(id),
      getProgress: () => {
        const { completedModules } = get();
        return Math.round((completedModules.length / MODULES.length) * 100);
      },
      issueCertificate: (name) => set({ certificateIssued: true, certificateDate: Date.now(), userName: name }),
      resetAll: () => set({ completedModules: [], completedAt: {}, certificateIssued: false, certificateDate: null, userName: '' }),
    }),
    { name: 'elevator-progress' }
  )
);
