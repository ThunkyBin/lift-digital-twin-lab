import { Printer, Download } from 'lucide-react';
import { useCallback, useRef } from 'react';

interface SchematicPrintExportProps {
  containerRef: React.RefObject<HTMLDivElement>;
  title?: string;
}

const SchematicPrintExport = ({ containerRef, title = 'Asansör Şematik Devresi' }: SchematicPrintExportProps) => {

  const exportSVGAsPNG = useCallback(() => {
    if (!containerRef.current) return;
    const svg = containerRef.current.querySelector('svg');
    if (!svg) return;

    const clone = svg.cloneNode(true) as SVGSVGElement;
    // Remove animations for clean export
    clone.querySelectorAll('animate, animateTransform, animateMotion').forEach(el => el.remove());
    
    const svgData = new XMLSerializer().serializeToString(clone);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = 3; // high-res
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(blob => {
        if (!blob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.png`;
        a.click();
        URL.revokeObjectURL(a.href);
      }, 'image/png');

      URL.revokeObjectURL(url);
    };
    img.src = url;
  }, [containerRef, title]);

  const handlePrint = useCallback(() => {
    if (!containerRef.current) return;
    const svg = containerRef.current.querySelector('svg');
    if (!svg) return;

    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.querySelectorAll('animate, animateTransform, animateMotion').forEach(el => el.remove());
    const svgData = new XMLSerializer().serializeToString(clone);

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${title}</title>
        <style>
          @page { size: landscape; margin: 10mm; }
          body { margin: 0; display: flex; flex-direction: column; align-items: center; font-family: 'JetBrains Mono', monospace; background: white; }
          .header { text-align: center; padding: 10px 0 5px; border-bottom: 1px solid #ccc; width: 100%; }
          .header h1 { font-size: 14px; margin: 0; color: #333; }
          .header p { font-size: 10px; margin: 2px 0 0; color: #666; }
          svg { max-width: 100%; height: auto; margin: 10px auto; }
          .footer { text-align: center; font-size: 8px; color: #999; padding: 5px 0; border-top: 1px solid #ccc; width: 100%; margin-top: auto; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${title}</h1>
          <p>Tarih: ${new Date().toLocaleDateString('tr-TR')} | Yazdırma çıktısı</p>
        </div>
        ${svgData}
        <div class="footer">
          Bu şema bilgi amaçlıdır. Gerçek tesisatta onaylı projeleri kullanın. | Asansör Simülatörü
        </div>
        <script>window.onload = function() { window.print(); window.close(); }<\/script>
      </body>
      </html>
    `);
    printWindow.document.close();
  }, [containerRef, title]);

  const exportSVG = useCallback(() => {
    if (!containerRef.current) return;
    const svg = containerRef.current.querySelector('svg');
    if (!svg) return;

    const clone = svg.cloneNode(true) as SVGSVGElement;
    const svgData = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  }, [containerRef, title]);

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={handlePrint}
        className="w-8 h-8 rounded bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors"
        title="Yazdır"
      >
        <Printer className="w-3.5 h-3.5 text-foreground" />
      </button>
      <button
        onClick={exportSVGAsPNG}
        className="w-8 h-8 rounded bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors"
        title="PNG olarak indir"
      >
        <Download className="w-3.5 h-3.5 text-foreground" />
      </button>
      <button
        onClick={exportSVG}
        className="w-8 h-8 rounded bg-card/90 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-secondary/80 transition-colors text-[7px] font-mono font-bold text-muted-foreground"
        title="SVG olarak indir"
      >
        SVG
      </button>
    </div>
  );
};

export default SchematicPrintExport;
