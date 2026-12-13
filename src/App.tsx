import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Simulator from "./pages/Simulator";
import Faults from "./pages/Faults";
import PanelLab from "./pages/PanelLab";
import PanelBuilder from "./pages/PanelBuilder";
import Encyclopedia from "./pages/Encyclopedia";
import Inspection from "./pages/Inspection";
import Learn from "./pages/Learn";
import BufferLesson from "./pages/BufferLesson";
import MotorConnection from "./pages/MotorConnection";
import ToolGuide from "./pages/ToolGuide";
import Troubleshooting from "./pages/Troubleshooting";
import ElectricalBasics from "./pages/ElectricalBasics";
import SchematicReading from "./pages/SchematicReading";
import Progress from "./pages/Progress";
import ReferenceCards from "./pages/ReferenceCards";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/simulator" element={<Simulator />} />
          <Route path="/faults" element={<Faults />} />
          <Route path="/panel" element={<PanelLab />} />
          <Route path="/builder" element={<PanelBuilder />} />
          <Route path="/encyclopedia" element={<Encyclopedia />} />
          <Route path="/inspection" element={<Inspection />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/learn/buffer" element={<BufferLesson />} />
          <Route path="/motor" element={<MotorConnection />} />
          <Route path="/tools" element={<ToolGuide />} />
          <Route path="/troubleshoot" element={<Troubleshooting />} />
          <Route path="/electrical" element={<ElectricalBasics />} />
          <Route path="/schematics" element={<SchematicReading />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/cards" element={<ReferenceCards />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
