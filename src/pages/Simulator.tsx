import Header from '@/components/layout/Header';
import ModuleCompleteButton from '@/components/progress/ModuleCompleteButton';
import { useI18n } from '@/lib/i18n';
import ComponentTree from '@/components/simulator/ComponentTree';
import InfoPanel from '@/components/simulator/InfoPanel';
import SafetyChainPanel from '@/components/simulator/SafetyChainPanel';
import StatusBar from '@/components/simulator/StatusBar';
import CircuitSchematicView from '@/components/simulator/CircuitSchematicView';
import LogicalFlowView from '@/components/simulator/LogicalFlowView';
import IOStatusPanel from '@/components/simulator/IOStatusPanel';
import AnimationControls from '@/components/simulator/AnimationControls';
import MultimeterPanel from '@/components/simulator/MultimeterPanel';
import ElevatorTypeSelector from '@/components/simulator/ElevatorTypeSelector';
import OscilloscopePanel from '@/components/simulator/OscilloscopePanel';
import { useElevatorStore } from '@/store/elevatorStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { lazy, Suspense, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/soundEngine';

const ElevatorScene = lazy(() => import('@/components/simulator/ElevatorScene'));
const ElevatorJourneyAnimation = lazy(() => import('@/components/simulator/ElevatorJourneyAnimation'));

const Simulator = () => {
  const { infoPanelOpen, viewMode, setViewMode, tickAnimation } = useElevatorStore();
  const [showOscilloscope, setShowOscilloscope] = useState(false);
  const [showJourney, setShowJourney] = useState(false);
  const { t } = useI18n();

  // Animation loop
  useEffect(() => {
    const interval = setInterval(() => {
      tickAnimation();
    }, 1000 / 30);
    return () => clearInterval(interval);
  }, [tickAnimation]);

  // Start ambient sound when entering simulator
  useEffect(() => {
    soundEngine.startAmbient();
    return () => soundEngine.stopAmbient();
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      <div className="flex flex-1 pt-14 overflow-hidden">
        {/* Left Panel */}
        <div className="w-64 border-r border-border bg-card flex flex-col flex-shrink-0">
          <Tabs defaultValue="tree" className="flex flex-col h-full">
            <TabsList className="mx-2 mt-2 bg-secondary h-8">
              <TabsTrigger value="tree" className="text-[11px] h-6">Bileşenler</TabsTrigger>
              <TabsTrigger value="safety" className="text-[11px] h-6">Emniyet</TabsTrigger>
              <TabsTrigger value="io" className="text-[11px] h-6">I/O</TabsTrigger>
            </TabsList>
            <TabsContent value="tree" className="flex-1 overflow-hidden mt-0">
              <ComponentTree />
            </TabsContent>
            <TabsContent value="safety" className="flex-1 overflow-y-auto mt-0 p-2">
              <SafetyChainPanel />
            </TabsContent>
            <TabsContent value="io" className="flex-1 overflow-hidden mt-0">
              <IOStatusPanel />
            </TabsContent>
          </Tabs>
        </div>

        {/* Center - View area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* View mode selector */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-card/50 border-b border-border">
            <ElevatorTypeSelector />
            <div className="w-px h-5 bg-border mx-1" />
            <span className="text-[10px] font-mono text-muted-foreground mr-2">{t('view.label')}</span>
            {([
              { key: 'physical' as const, labelKey: 'view.physical' },
              { key: 'schematic' as const, labelKey: 'view.schematic' },
              { key: 'logical' as const, labelKey: 'view.logical' },
            ]).map(v => (
              <button
                key={v.key}
                onClick={() => {
                  setShowJourney(false);
                  setViewMode(v.key);
                }}
                className={`px-2.5 py-1 rounded text-[10px] font-mono font-medium transition-colors ${
                  !showJourney && viewMode === v.key
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                }`}
              >
                {t(v.labelKey)}
              </button>
            ))}
            <div className="w-px h-5 bg-border mx-1" />
            <button
              type="button"
              aria-pressed={showJourney}
              onClick={() => setShowJourney((value) => !value)}
              className={`px-2.5 py-1 rounded text-[10px] font-mono font-medium transition-colors ${
                showJourney ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              Yolculuk animasyonu
            </button>
            <button
              disabled={showJourney}
              aria-pressed={showOscilloscope && !showJourney}
              onClick={() => setShowOscilloscope((value) => !value)}
              className={`px-2.5 py-1 rounded text-[10px] font-mono font-medium transition-colors disabled:opacity-50 ${
                showOscilloscope && !showJourney
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              📊 OSİLOSKOP
            </button>
            <div className="ml-auto">
              <ModuleCompleteButton moduleId="simulator" />
            </div>
          </div>

          <div className="flex-1 flex flex-col relative overflow-hidden">
            {showJourney ? (
              <div className="flex-1 overflow-y-auto p-4">
                <Suspense fallback={<p role="status">Yolculuk animasyonu yükleniyor…</p>}>
                  <ElevatorJourneyAnimation />
                </Suspense>
              </div>
            ) : (
              <>
                <div className={`${showOscilloscope ? 'flex-1 min-h-0' : 'flex-1'} relative`}>
                  {viewMode === 'physical' && (
                    <>
                      <Suspense fallback={<p className="p-4" role="status">3B sahne yükleniyor…</p>}>
                        <ElevatorScene />
                      </Suspense>
                      <AnimationControls />
                      <MultimeterPanel />
                      <div className="absolute bottom-3 left-3 text-[10px] font-mono text-muted-foreground bg-card/80 backdrop-blur-sm px-2 py-1 rounded border border-border">
                        Fare: Döndür • Scroll: Yakınlaştır • Sağ tık: Kaydır
                      </div>
                    </>
                  )}
                  {viewMode === 'schematic' && <CircuitSchematicView />}
                  {viewMode === 'logical' && <LogicalFlowView />}
                </div>
                {showOscilloscope && (
                  <div className="h-[250px] border-t border-border flex-shrink-0">
                    <OscilloscopePanel />
                  </div>
                )}
              </>
            )}
          </div>
          <StatusBar />
        </div>

        {/* Right Panel - Info */}
        {infoPanelOpen && (
          <div className="w-80 border-l border-border bg-card flex-shrink-0 overflow-hidden">
            <InfoPanel />
          </div>
        )}
      </div>
    </div>
  );
};

export default Simulator;
