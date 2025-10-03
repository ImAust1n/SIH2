import { useMemo, useState } from "react";
import { 
  Database, 
  Shield, 
  Download, 
  Search, 
  Filter, 
  BarChart3,
  CheckCircle,
  Lock,
  Share,
  RefreshCw
} from "lucide-react";
import { HeroSection } from "@/components/HeroSection";

export const Data = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [copied, setCopied] = useState(false);

  const dataEntries = [
    {
      id: 1,
      source: "Chennai Basin Well #127",
      region: "Tamil Nadu",
      hmpi: 4.2,
      lastUpdated: "2024-01-15 14:30",
      status: "Verified",
      blockchainHash: "0x1a2b3c4d...",
      contaminants: ["Lead", "Cadmium", "Mercury"]
    },
    {
      id: 2,
      source: "Mumbai Aquifer Point A",
      region: "Maharashtra", 
      hmpi: 2.8,
      lastUpdated: "2024-01-15 13:45",
      status: "Verified",
      blockchainHash: "0x5e6f7g8h...",
      contaminants: ["Arsenic", "Lead"]
    },
    {
      id: 3,
      source: "Delhi Groundwater Site 5",
      region: "Delhi",
      hmpi: 1.9,
      lastUpdated: "2024-01-15 12:15",
      status: "Verified",
      blockchainHash: "0x9i0j1k2l...",
      contaminants: ["Iron", "Fluoride"]
    },
    {
      id: 4,
      source: "Bangalore Urban Wells",
      region: "Karnataka",
      hmpi: 3.7,
      lastUpdated: "2024-01-15 11:20",
      status: "Verified", 
      blockchainHash: "0x3m4n5o6p...",
      contaminants: ["Lead", "Chromium", "Nitrates"]
    }
  ];

  // --- Derived analytics data ---
  const regionAverages = useMemo(() => {
    // Compute average HMPI per region (from the table data)
    const map = new Map<string, { sum: number; n: number }>();
    dataEntries.forEach((e) => {
      const r = e.region;
      const rec = map.get(r) || { sum: 0, n: 0 };
      rec.sum += e.hmpi; rec.n += 1; map.set(r, rec);
    });
    const arr = Array.from(map.entries()).map(([region, { sum, n }]) => ({ region, hmpi: +(sum / n).toFixed(2) }));
    // Sort descending HMPI for readability
    arr.sort((a, b) => b.hmpi - a.hmpi);
    return arr;
  }, [dataEntries]);

  const distributionChart = useMemo(() => {
    // Line chart across regions using their average HMPI
    const width = 640;
    const height = 240;
    const pad = { l: 48, r: 16, t: 16, b: 48 };
    const xs = regionAverages.map((_, i) => i);
    const ys = regionAverages.map((r) => r.hmpi);
    const xMin = 0;
    const xMax = Math.max(1, regionAverages.length - 1);
    const yMin = Math.max(0, Math.min(...ys, 0) - 1);
    const yMax = Math.max(...ys, 5) + 1;
    const xScale = (i: number) => pad.l + (i - xMin) / (xMax - xMin || 1) * (width - pad.l - pad.r);
    const yScale = (v: number) => height - pad.b - (v - yMin) / (yMax - yMin || 1) * (height - pad.t - pad.b);
    const path = regionAverages.map((r, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(r.hmpi)}`).join(' ');
    const ticks: number[] = [];
    const step = 1;
    for (let v = Math.ceil(yMin / step) * step; v <= yMax; v += step) ticks.push(v);
    return { width, height, pad, xScale, yScale, path, ticks };
  }, [regionAverages]);

  const trendsChart = useMemo(() => {
    // Bar chart per region using the same average HMPI as proxy for trend level
    const width = 640;
    const height = 240;
    const pad = { l: 48, r: 16, t: 16, b: 48 };
    const ys = regionAverages.map((r) => r.hmpi);
    const yMin = 0;
    const yMax = Math.max(5, Math.max(...ys)) + 1;
    const xBand = (width - pad.l - pad.r) / Math.max(1, regionAverages.length);
    const barW = Math.max(16, xBand * 0.6);
    const xScale = (i: number) => pad.l + i * xBand + (xBand - barW) / 2;
    const yScale = (v: number) => height - pad.b - (v - yMin) / (yMax - yMin || 1) * (height - pad.t - pad.b);
    const ticks: number[] = [];
    const step = 1;
    for (let v = Math.ceil(yMin / step) * step; v <= yMax; v += step) ticks.push(v);
    return { width, height, pad, xScale, yScale, barW, ticks, yMin, yMax };
  }, [regionAverages]);

  const regions = [
    { value: "all", label: "All Regions" },
    { value: "tamil-nadu", label: "Tamil Nadu" },
    { value: "maharashtra", label: "Maharashtra" },
    { value: "delhi", label: "Delhi" },
    { value: "karnataka", label: "Karnataka" }
  ];

  const exportFormats = [
    { format: "CSV", icon: Download, description: "Comma-separated values" },
    { format: "JSON", icon: Database, description: "JavaScript Object Notation" },
    { format: "API", icon: Share, description: "REST API endpoint access" }
  ];

  const filteredData = dataEntries.filter(entry => 
    entry.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.region.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <HeroSection
        subtitle="Blockchain-Secured Database"
        title="Transparent Data Access"
        description="Immutable, tamper-proof groundwater quality data with blockchain verification, real-time updates, and comprehensive export capabilities."
      />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Blockchain Security Banner */}
          <div className="card-futuristic mb-8 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/30">
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center">
                <Shield className="h-6 w-6 text-background" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground">Blockchain-Secured Dataset</h3>
                <p className="text-muted-foreground">All data is cryptographically signed and stored on an immutable blockchain for maximum transparency and security.</p>
              </div>
              <div className="flex items-center space-x-2 text-green-500">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">Verified</span>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="card-futuristic mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by source or region..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-input border border-border/30 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50"
                />
              </div>
              
              <div className="flex items-center space-x-4">
                <Filter className="h-5 w-5 text-primary" />
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="bg-input border border-border/30 rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {regions.map(region => (
                    <option key={region.value} value={region.value}>{region.label}</option>
                  ))}
                </select>
                
                <button className="btn-ghost">
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="card-futuristic mb-8 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/30">
                    <th className="text-left py-4 px-4 font-semibold text-foreground">Source</th>
                    <th className="text-left py-4 px-4 font-semibold text-foreground">Region</th>
                    <th className="text-left py-4 px-4 font-semibold text-foreground">HMPI</th>
                    <th className="text-left py-4 px-4 font-semibold text-foreground">Status</th>
                    <th className="text-left py-4 px-4 font-semibold text-foreground">Last Updated</th>
                    <th className="text-left py-4 px-4 font-semibold text-foreground">Blockchain</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((entry, index) => (
                    <tr 
                      key={entry.id}
                      className="border-b border-border/10 hover:bg-muted/20 transition-all duration-300 cursor-pointer group"
                    >
                      <td className="py-4 px-4">
                        <div>
                          <div className="font-medium text-foreground group-hover:text-primary transition-colors">
                            {entry.source}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Contaminants: {entry.contaminants.join(", ")}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-muted-foreground">{entry.region}</td>
                      <td className="py-4 px-4">
                        <span className={`font-bold ${
                          entry.hmpi > 3 ? 'text-destructive' :
                          entry.hmpi > 2 ? 'text-yellow-500' : 'text-green-500'
                        }`}>
                          {entry.hmpi}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-green-500 text-sm">{entry.status}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-muted-foreground font-mono text-sm">
                        {entry.lastUpdated}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <Lock className="h-4 w-4 text-primary" />
                          <span className="font-mono text-xs text-muted-foreground">
                            {entry.blockchainHash}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Analytics Charts */
          }
          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            <div className="card-futuristic">
              <h3 className="text-xl font-semibold text-foreground mb-4">HMPI Distribution</h3>
              <div className="overflow-x-auto">
                <svg width={distributionChart.width} height={distributionChart.height} className="w-full rounded-lg border border-primary/20 bg-gradient-to-br from-muted/30 to-background">
                  {/* Y grid and ticks */}
                  {distributionChart.ticks.map((t, idx) => (
                    <g key={`d-grid-${idx}`}>
                      <line x1={distributionChart.pad.l} x2={distributionChart.width - distributionChart.pad.r} y1={distributionChart.yScale(t)} y2={distributionChart.yScale(t)} stroke="#e5e7eb22" />
                      <text x={distributionChart.pad.l - 8} y={distributionChart.yScale(t) + 4} fontSize="10" textAnchor="end" fill="#9ca3af">{t}</text>
                    </g>
                  ))}
                  {/* X labels */}
                  {regionAverages.map((r, i) => (
                    <text key={`d-x-${r.region}`} x={distributionChart.xScale(i)} y={distributionChart.height - distributionChart.pad.b + 28} fontSize="10" textAnchor="middle" fill="#9ca3af">{r.region}</text>
                  ))}
                  {/* Line path */}
                  <path d={distributionChart.path} stroke="#06b6d4" strokeWidth={2} fill="none" />
                  {/* Dots */}
                  {regionAverages.map((r, i) => (
                    <circle key={`d-pt-${r.region}`} cx={distributionChart.xScale(i)} cy={distributionChart.yScale(r.hmpi)} r={3} fill="#06b6d4" />
                  ))}
                </svg>
              </div>
            </div>

            <div className="card-futuristic">
              <h3 className="text-xl font-semibold text-foreground mb-4">Regional Trends</h3>
              <div className="overflow-x-auto">
                <svg width={trendsChart.width} height={trendsChart.height} className="w-full rounded-lg border border-accent/20 bg-gradient-to-br from-muted/30 to-background">
                  {/* Y grid and ticks */}
                  {trendsChart.ticks.map((t, idx) => (
                    <g key={`t-grid-${idx}`}>
                      <line x1={trendsChart.pad.l} x2={trendsChart.width - trendsChart.pad.r} y1={trendsChart.yScale(t)} y2={trendsChart.yScale(t)} stroke="#e5e7eb22" />
                      <text x={trendsChart.pad.l - 8} y={trendsChart.yScale(t) + 4} fontSize="10" textAnchor="end" fill="#9ca3af">{t}</text>
                    </g>
                  ))}
                  {/* Bars */}
                  {regionAverages.map((r, i) => (
                    <g key={`bar-${r.region}`}>
                      <rect x={trendsChart.xScale(i)} y={trendsChart.yScale(r.hmpi)} width={trendsChart.barW} height={(trendsChart.height - trendsChart.pad.b) - trendsChart.yScale(r.hmpi)} fill="#8b5cf6" />
                      <text x={trendsChart.xScale(i) + trendsChart.barW / 2} y={trendsChart.height - trendsChart.pad.b + 28} fontSize="10" textAnchor="middle" fill="#9ca3af">{r.region}</text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          </div>

          {/* Export Options */}
          <div className="card-futuristic">
            <h3 className="text-2xl font-semibold text-gradient mb-6">Export Data</h3>
            
            <div className="grid md:grid-cols-3 gap-6">
              {exportFormats.map((export_option, index) => (
                <div key={export_option.format} className="group cursor-pointer">
                  <div className="p-6 bg-muted/20 rounded-lg border border-border/30 hover:border-primary/50 transition-all duration-300 hover:shadow-lg">
                    <export_option.icon className="h-8 w-8 text-primary mb-3 group-hover:animate-bounce" />
                    <h4 className="font-semibold text-foreground mb-2">{export_option.format}</h4>
                    <p className="text-muted-foreground text-sm mb-4">{export_option.description}</p>
                    <a
                      href="/data/WaterQuality2023_with_HMPI.csv"
                      download
                      className="btn-ghost w-full"
                    >
                      <Download className="h-4 w-4" />
                      Export Data (CSV)
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-border/30 pt-6 mt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-foreground">API Access</h4>
                  <p className="text-sm text-muted-foreground">Real-time data access via REST API</p>
                </div>
                <button
                  className="btn-hero"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText("njcfkw4enfnbwekjfn2jnf23nfnfa");
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    } catch (e) {
                      // no-op if clipboard unavailable
                    }
                  }}
                >
                  <Database className="h-4 w-4" />
                  {copied ? "Copied!" : "Get API Key"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};