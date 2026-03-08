import Header from '@/components/layout/Header';
import ElevatorScene from '@/components/simulator/ElevatorScene';
import ComponentTree from '@/components/simulator/ComponentTree';
import InfoPanel from '@/components/simulator/InfoPanel';
import SafetyChainPanel from '@/components/simulator/SafetyChainPanel';
import StatusBar from '@/components/simulator/StatusBar';
import { useElevatorStore } from '@/store/elevatorStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Simulator = () => {
  const { infoPanelOpen } = useElevatorStore();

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
            </TabsList>
            <TabsContent value="tree" className="flex-1 overflow-hidden mt-0">
              <ComponentTree />
            </TabsContent>
            <TabsContent value="safety" className="flex-1 overflow-y-auto mt-0 p-2">
              <SafetyChainPanel />
            </TabsContent>
          </Tabs>
        </div>

        {/* Center - 3D View */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 relative">
            <ElevatorScene />
            {/* View mode indicator */}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="text-[10px] font-mono text-muted-foreground bg-card/80 backdrop-blur-sm px-2 py-1 rounded border border-border">
                3D FİZİKSEL GÖRÜNÜM
              </span>
            </div>
            <div className="absolute bottom-3 right-3 text-[10px] font-mono text-muted-foreground bg-card/80 backdrop-blur-sm px-2 py-1 rounded border border-border">
              Fare: Döndür • Scroll: Yakınlaştır • Sağ tık: Kaydır
            </div>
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
