import { useEffect, useMemo, useRef, useState } from "react";
import { 
  FileText, 
  Download, 
  MapPin, 
  TrendingUp, 
  AlertTriangle, 
  Globe, 
  BarChart3,
  Calendar,
  Filter,
  Share
} from "lucide-react";
import { HeroSection } from "@/components/HeroSection";
import MapComponent from "@/components/MapComponent";

export const Reports = () => {
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [selectedTimeframe, setSelectedTimeframe] = useState("month");
  const [projectionYears, setProjectionYears] = useState<5 | 10>(10);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const [chartWidth, setChartWidth] = useState<number>(0);

  useEffect(() => {
    if (!chartContainerRef.current) return;
    const el = chartContainerRef.current;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        setChartWidth(w);
      }
    });
    ro.observe(el);
    // initialize
    setChartWidth(el.offsetWidth);
    return () => ro.disconnect();
  }, []);
  
  // Function to handle opening PDF in new tab with proper path resolution
  const openPdfInNewTab = (url: string) => {
    // Ensure URL is absolute
    const absoluteUrl = url.startsWith('/') ? url : `/${url}`;
    window.open(absoluteUrl, '_blank', 'noopener,noreferrer');
  };

  const reports = [
    {
      id: 1,
      title: "Chennai – Contamination Source Tracing Report",
      date: "2024-01-15",
      type: "Contamination Source Tracing",
      status: "High Priority",
      hmpi: 4.2,
      riskLevel: "High",
      pdfUrl: "/reports/chennai.pdf"
    },
    {
      id: 2,
      title: "Mumbai – WHO Compliance Report",
      date: "2024-01-14", 
      type: "WHO Compliance Report",
      status: "Moderate",
      hmpi: 2.8,
      riskLevel: "Moderate",
      pdfUrl: "/reports/mumbai.pdf"
    },
    {
      id: 3,
      title: "Delhi – 5-Year Risk Analysis (2019–2024)",
      date: "2024-01-13",
      type: "5-Year Risk Analysis",
      status: "Safe",
      hmpi: 1.9,
      riskLevel: "Low",
      pdfUrl: "/reports/delhi.pdf"
    }
  ];

  // --- Risk Projections (simple deterministic projection and uncertainty band) ---
  const currentYear = new Date().getFullYear();
  const projectionData = useMemo(() => {
    // Base HMPI and gentle growth depending on timeframe (illustrative only)
    const baseHMPI = 12.5; // current composite HMPI
    const growthPerYear = 0.6; // baseline drift
    const variance = 2.0; // +/- band
    const years = Array.from({ length: projectionYears + 1 }, (_, i) => currentYear + i);
    const points = years.map((year, i) => ({
      year,
      hmpi: Math.round((baseHMPI + i * growthPerYear) * 100) / 100,
      low: Math.max(0, Math.round((baseHMPI + i * growthPerYear - variance) * 100) / 100),
      high: Math.round((baseHMPI + i * growthPerYear + variance) * 100) / 100,
    }));
    return points;
  }, [projectionYears, currentYear]);

  const chart = useMemo(() => {
    const width = Math.max(360, Math.floor(chartWidth || 720));
    const height = 260;
    const pad = { l: 48, r: 16, t: 16, b: 36 };
    const xs = projectionData.map(p => p.year);
    const ys = [
      ...projectionData.map(p => p.low),
      ...projectionData.map(p => p.high),
      ...projectionData.map(p => p.hmpi),
    ];
    const xMin = Math.min(...xs);
    const xMax = Math.max(...xs);
    const yMin = Math.max(0, Math.min(...ys) - 2);
    const yMax = Math.max(...ys) + 2;
    const xScale = (x: number) => pad.l + (x - xMin) / (xMax - xMin || 1) * (width - pad.l - pad.r);
    const yScale = (y: number) => height - pad.b - (y - yMin) / (yMax - yMin || 1) * (height - pad.t - pad.b);

    const linePath = projectionData.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.year)} ${yScale(p.hmpi)}`).join(' ');
    // Uncertainty band area path (low forward, high backward)
    const bandForward = projectionData.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.year)} ${yScale(p.low)}`).join(' ');
    const bandBackward = projectionData.slice().reverse().map((p) => `L ${xScale(p.year)} ${yScale(p.high)}`).join(' ');
    const bandPath = `${bandForward} ${bandBackward} Z`;

    // Y-axis ticks (every 5 units)
    const tickStep = 5;
    const ticks: number[] = [];
    for (let v = Math.ceil(yMin / tickStep) * tickStep; v <= yMax; v += tickStep) ticks.push(v);

    return { width, height, pad, xScale, yScale, linePath, bandPath, ticks, yMin, yMax };
  }, [projectionData, chartWidth]);

  const languages = [
    { code: "en", name: "English" },
    { code: "hi", name: "Hindi" },
    { code: "ta", name: "Tamil" },
    { code: "te", name: "Telugu" },
    { code: "bn", name: "Bengali" }
  ];

  const timeframes = [
    { value: "week", label: "Last Week" },
    { value: "month", label: "Last Month" },
    { value: "quarter", label: "Last Quarter" },
    { value: "year", label: "Last Year" }
  ];

  const contaminationSources = [
    { source: "Industrial Discharge", percentage: 45, color: "destructive" },
    { source: "Agricultural Runoff", percentage: 30, color: "yellow" },
    { source: "Urban Waste", percentage: 15, color: "blue" },
    { source: "Natural Minerals", percentage: 10, color: "green" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <HeroSection
        subtitle="Automated Analysis"
        title="HMPI Reports"
        description="Comprehensive contamination source tracing, WHO guideline comparisons, and predictive risk analysis with multi-language support and automated PDF generation."
      />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Controls */}
          <div className="card-futuristic mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
              <div className="flex items-center space-x-4">
                <Filter className="h-5 w-5 text-primary" />
                <select 
                  value={selectedTimeframe}
                  onChange={(e) => setSelectedTimeframe(e.target.value)}
                  className="bg-input border border-border/30 rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {timeframes.map(tf => (
                    <option key={tf.value} value={tf.value}>{tf.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-4">
                <Globe className="h-5 w-5 text-accent" />
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="bg-input border border-border/30 rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {languages.map(lang => (
                    <option key={lang.code} value={lang.code}>{lang.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Reports Grid */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            <div className="space-y-6">
              <h3 className="text-2xl font-semibold text-gradient">Recent Reports</h3>
              
              {reports.map((report, index) => (
                <div key={report.id} className="card-futuristic group interactive-hover">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-foreground mb-2">{report.title}</h4>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>{report.date}</span>
                        </div>
                        <span className="px-2 py-1 bg-accent/20 text-accent rounded text-xs">
                          {report.type}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-gradient">{report.hmpi}</div>
                      <div className={`text-xs px-2 py-1 rounded ${
                        report.riskLevel === 'High' ? 'bg-destructive/20 text-destructive' :
                        report.riskLevel === 'Moderate' ? 'bg-yellow-500/20 text-yellow-500' :
                        'bg-green-500/20 text-green-500'
                      }`}>
                        {report.riskLevel}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-border/30">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => openPdfInNewTab(`reports/${report.title.split(' – ')[0].toLowerCase()}.pdf`)} 
                        className="btn-ghost text-xs"
                      >
                        <FileText className="h-3 w-3" />
                        View
                      </button>
                      <a 
                        href={`/reports/${report.title.split(' – ')[0].toLowerCase()}.pdf`}
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="btn-ghost text-xs"
                        download
                      >
                        <Download className="h-3 w-3" />
                        PDF
                      </a>
                      <button className="btn-ghost text-xs">
                        <Share className="h-3 w-3" />
                        Share
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Contamination Source Analysis */}
            <div className="space-y-6">
              <h3 className="text-2xl font-semibold text-gradient">Contamination Sources</h3>
              
              <div className="card-futuristic">
                <div className="space-y-4">
                  {contaminationSources.map((source, index) => (
                    <div key={source.source}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-foreground font-medium">{source.source}</span>
                        <span className="text-muted-foreground">{source.percentage}%</span>
                      </div>
                      <div className="w-full bg-muted/30 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full bg-gradient-to-r ${
                            source.color === 'destructive' ? 'from-destructive to-destructive/80' :
                            source.color === 'yellow' ? 'from-yellow-500 to-yellow-400' :
                            source.color === 'blue' ? 'from-blue-500 to-blue-400' :
                            'from-green-500 to-green-400'
                          } transition-all duration-1000 ease-out`}
                          style={{ width: `${source.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Map */}
              <div className="card-futuristic overflow-hidden">
                <h4 className="text-lg font-semibold text-foreground mb-4 px-4 pt-4">Source Mapping</h4>
                <MapComponent height="16rem" />
              </div>

              
            </div>
          </div>

          {/* WHO Guidelines Comparison */}
          <div className="card-futuristic mb-8">
            <h3 className="text-2xl font-semibold text-gradient mb-6">WHO Guidelines Comparison</h3>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-muted/20 rounded-lg border border-border/30">
                <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
                <div className="text-lg font-semibold text-foreground">12</div>
                <div className="text-sm text-muted-foreground">Above WHO Limits</div>
              </div>
              
              <div className="text-center p-4 bg-muted/20 rounded-lg border border-border/30">
                <TrendingUp className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                <div className="text-lg font-semibold text-foreground">8</div>
                <div className="text-sm text-muted-foreground">Near Threshold</div>
              </div>
              
              <div className="text-center p-4 bg-muted/20 rounded-lg border border-border/30">
                <FileText className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <div className="text-lg font-semibold text-foreground">156</div>
                <div className="text-sm text-muted-foreground">Compliant Sources</div>
              </div>
            </div>
          </div>

          {/* Risk Projections */}
          <div className="card-futuristic">
            <h3 className="text-2xl font-semibold text-gradient mb-6">Risk Projections (5-10 Years)</h3>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-muted-foreground">Projected composite HMPI with uncertainty band</p>
              <div className="flex gap-2">
                <button
                  className={`px-3 py-1 rounded border ${projectionYears === 5 ? 'bg-accent/20 text-accent border-accent/40' : 'bg-input border-border/30 text-foreground'}`}
                  onClick={() => setProjectionYears(5)}
                >5y</button>
                <button
                  className={`px-3 py-1 rounded border ${projectionYears === 10 ? 'bg-accent/20 text-accent border-accent/40' : 'bg-input border-border/30 text-foreground'}`}
                  onClick={() => setProjectionYears(10)}
                >10y</button>
              </div>
            </div>

            <div ref={chartContainerRef} className="w-full">
              <svg
                width={chart.width}
                height={chart.height}
                viewBox={`0 0 ${chart.width} ${chart.height}`}
                className="w-full rounded-lg border border-accent/20 bg-gradient-to-br from-muted/30 to-background"
              >
                {/* Y grid and ticks */}
                {chart.ticks.map((t, idx) => (
                  <g key={`grid-${idx}`}> 
                    <line x1={chart.pad.l} x2={chart.width - chart.pad.r} y1={chart.yScale(t)} y2={chart.yScale(t)} stroke="#e5e7eb22" />
                    <text x={chart.pad.l - 8} y={chart.yScale(t) + 4} fontSize="10" textAnchor="end" fill="#9ca3af">{t}</text>
                  </g>
                ))}
                {/* X axis labels (years) */}
                {projectionData.map((p, i) => (
                  <text key={`x-${p.year}`} x={chart.xScale(p.year)} y={chart.height - chart.pad.b + 16} fontSize="10" textAnchor="middle" fill="#9ca3af">{String(p.year).slice(2)}</text>
                ))}

                {/* Uncertainty band */}
                <path d={chart.bandPath} fill="#60a5fa33" stroke="none" />

                {/* HMPI line */}
                <path d={chart.linePath} stroke="#3b82f6" strokeWidth={2} fill="none" />

                {/* Threshold guides */}
                <line x1={chart.pad.l} x2={chart.width - chart.pad.r} y1={chart.yScale(15)} y2={chart.yScale(15)} stroke="#22c55e55" strokeDasharray="4 4" />
                <line x1={chart.pad.l} x2={chart.width - chart.pad.r} y1={chart.yScale(30)} y2={chart.yScale(30)} stroke="#f59e0b55" strokeDasharray="4 4" />
                <text x={chart.width - chart.pad.r} y={chart.yScale(15) - 4} fontSize="10" textAnchor="end" fill="#22c55e">Safe 15</text>
                <text x={chart.width - chart.pad.r} y={chart.yScale(30) - 4} fontSize="10" textAnchor="end" fill="#f59e0b">Cautionary 30</text>

                {/* Legend */}
                <g>
                  <rect x={chart.pad.l} y={chart.pad.t} width={10} height={10} fill="#60a5fa33" />
                  <text x={chart.pad.l + 16} y={chart.pad.t + 9} fontSize="10" fill="#9ca3af">Uncertainty band</text>
                  <line x1={chart.pad.l} x2={chart.pad.l + 10} y1={chart.pad.t + 22} y2={chart.pad.t + 22} stroke="#3b82f6" strokeWidth={2} />
                  <text x={chart.pad.l + 16} y={chart.pad.t + 25} fontSize="10" fill="#9ca3af">Projected HMPI</text>
                </g>
              </svg>
            </div>
          </div>
        </div>

      </section>
    </div>
  );
};