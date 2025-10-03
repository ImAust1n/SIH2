import { useMemo, useState } from "react";
import { 
  Microscope, 
  MapPin, 
  Layers, 
  TrendingUp, 
  Download, 
  Settings,
  Beaker,
  Brain,
  BarChart3,
  Sliders
} from "lucide-react";
import { HeroSection } from "@/components/HeroSection";
import MapComponent from "@/components/MapComponent";

export const Scientists = () => {
  const [selectedLayer, setSelectedLayer] = useState("hmpi");
  const [simulationParams, setSimulationParams] = useState({
    temperature: 25,
    pH: 7.2,
    dissolvedOxygen: 8.5,
    contamination: 3.2
  });
  const [pollutantOpen, setPollutantOpen] = useState(false);
  const [selectedMetal, setSelectedMetal] = useState<string>("Lead");
  const [metalEffect, setMetalEffect] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiMode, setAiMode] = useState<'Predictive Analytics' | 'Pattern Recognition' | 'Risk Assessment'>('Predictive Analytics');
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [saOpen, setSaOpen] = useState(false);
  const [saMode, setSaMode] = useState<'Trend Analysis' | 'Correlation Studies' | 'Hypothesis Testing'>('Trend Analysis');

  // --- Contamination Forecast generator (ups and downs influenced by parameters) ---
  const generateForecast = (params: typeof simulationParams) => {
    const n = 12; // months
    // Base HMPI influenced by contamination and pH deviation
    const pHDev = Math.abs(params.pH - 7);
    const base = 8 + params.contamination * 0.4 + pHDev * 0.6;
    // Drift influenced by contamination and temperature
    const drift = 0.1 + (params.contamination / 20) * 0.5 + (params.temperature - 25) * 0.01;
    // Amplitude influenced by pH deviation and low dissolved oxygen
    const amp = 1.0 + pHDev * 0.6 + Math.max(0, (10 - params.dissolvedOxygen)) * 0.2;
    const rand = (seed: number) => {
      // simple deterministic jitter based on seed
      return Math.sin(seed * 12.9898) * 43758.5453 - Math.floor(Math.sin(seed * 12.9898) * 43758.5453);
    };
    const pts = Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      const fluct = Math.sin(t * Math.PI * 2) * amp + Math.sin(t * Math.PI * 4) * (amp * 0.35);
      const jitter = (rand(i + params.temperature + params.pH) - 0.5) * 0.6;
      const y = base + i * drift + fluct + jitter;
      return { x: i, y: +Math.max(0, y).toFixed(2) };
    });
    return pts;
  };

  const [forecastPoints, setForecastPoints] = useState(() => generateForecast(simulationParams));

  const forecastChart = useMemo(() => {
    const width = 720;
    const height = 256; // align to h-64
    const pad = { l: 48, r: 16, t: 16, b: 44 }; // extra bottom space for labels
    const xs = forecastPoints.map(p => p.x);
    const ys = forecastPoints.map(p => p.y);
    const xMin = Math.min(...xs);
    const xMax = Math.max(...xs);
    const yMin = Math.max(0, Math.floor(Math.min(...ys) - 2));
    const yMax = Math.ceil(Math.max(...ys) + 2);
    const xScale = (x: number) => pad.l + (x - xMin) / (xMax - xMin || 1) * (width - pad.l - pad.r);
    const yScale = (y: number) => height - pad.b - (y - yMin) / (yMax - yMin || 1) * (height - pad.t - pad.b);
    const path = forecastPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.x)} ${yScale(p.y)}`).join(' ');
    const areaPath = `${forecastPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.x)} ${yScale(p.y)}`).join(' ')} L ${xScale(xMax)} ${yScale(yMin)} L ${xScale(xMin)} ${yScale(yMin)} Z`;
    const ticks: number[] = [];
    const step = 5;
    for (let v = Math.ceil(yMin / step) * step; v <= yMax; v += step) ticks.push(v);
    const labels = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
    return { width, height, pad, xScale, yScale, path, areaPath, ticks, labels, yMin };
  }, [forecastPoints]);

  // --- Dynamic Risk Assessment (Likelihood x Impact) ---
  const riskInfo = useMemo(() => {
    // Map contamination and forecast to discrete bins 0..4
    const latest = forecastPoints[forecastPoints.length - 1]?.y ?? 0;
    const avg = forecastPoints.reduce((a, b) => a + b.y, 0) / forecastPoints.length;
    const contamination = simulationParams.contamination; // 0..20 per slider config
    // Likelihood: from contamination slider (normalize 0..20 -> 0..4)
    const likelihood = Math.max(0, Math.min(4, Math.round((contamination / 20) * 4)));
    // Impact: from HMPI (0..40 -> 0..4 roughly)
    const hmpiForImpact = Math.max(latest, avg);
    const impact = Math.max(0, Math.min(4, Math.round((hmpiForImpact / 40) * 4)));
    const score = likelihood + impact; // simple additive
    const label = score >= 6 ? (score >= 8 ? 'High' : 'Medium') : 'Low';
    return { likelihood, impact, score, label, latest, avg };
  }, [forecastPoints, simulationParams.contamination]);

  const analysisTools = [
    {
      icon: Microscope,
      title: "Pollutant Analysis",
      description: "Advanced contaminant identification and quantification",
      features: ["Heavy Metal Detection", "Organic Compound Analysis", "Bacterial Count"]
    },
    {
      icon: Brain,
      title: "AI Modeling", 
      description: "Machine learning-powered contamination prediction",
      features: ["Predictive Analytics", "Pattern Recognition", "Risk Assessment"]
    },
    {
      icon: BarChart3,
      title: "Statistical Analysis",
      description: "Comprehensive data analysis and visualization",
      features: ["Trend Analysis", "Correlation Studies", "Hypothesis Testing"]
    }
  ];

  const mapLayers = [
    { id: "hmpi", name: "HMPI Levels", color: "primary" },
    { id: "lead", name: "Lead Concentration", color: "destructive" },
    { id: "arsenic", name: "Arsenic Levels", color: "yellow" },
    { id: "mercury", name: "Mercury Distribution", color: "purple" },
    { id: "cadmium", name: "Cadmium Hotspots", color: "orange" }
  ];

  const researchPapers = [
    {
      title: "Heavy Metal Contamination Patterns in Urban Groundwater",
      authors: "Dr. Sarah Chen, Dr. Michael Rodriguez",
      date: "2024-01-10",
      citations: 45,
      doi: "10.1016/j.watres.2024.01.001"
    },
    {
      title: "AI-Driven HMPI Prediction Models for Coastal Aquifers",
      authors: "Dr. Priya Sharma, Dr. James Wilson",
      date: "2024-01-05", 
      citations: 23,
      doi: "10.1016/j.scitotenv.2024.01.002"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <HeroSection
        subtitle="Research & Development Hub"
        title="Scientists Portal"
        description="Advanced research tools, simulation environments, and collaborative analysis platforms for groundwater contamination research and predictive modeling."
      />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Analysis Tools */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            {analysisTools.map((tool, index) => (
            <div key={tool.title} className="card-futuristic group interactive-hover">
              <tool.icon className="h-12 w-12 text-primary mb-4 group-hover:animate-bounce" />
              <h3 className="text-xl font-semibold text-foreground mb-3">{tool.title}</h3>
              <p className="text-muted-foreground mb-4">{tool.description}</p>
              <ul className="space-y-2 mb-6">
                {tool.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center space-x-2 text-sm">
                    <div className="h-1.5 w-1.5 bg-primary rounded-full"></div>
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
              {tool.title === 'Pollutant Analysis' ? (
                <div className="space-y-3">
                  <button
                    className="btn-ghost w-full"
                    onClick={() => setPollutantOpen((v) => !v)}
                  >
                    <Beaker className="h-4 w-4" />
                    {pollutantOpen ? 'Hide Tool' : 'Launch Tool'}
                  </button>
                  {pollutantOpen && (
                    <div className="p-4 bg-muted/20 rounded-lg border border-border/30">
                      <label className="block text-sm font-medium text-foreground mb-2">Select Heavy Metal</label>
                      <select
                        value={selectedMetal}
                        onChange={(e) => setSelectedMetal(e.target.value)}
                        className="w-full bg-input border border-border/30 rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 mb-3"
                      >
                        {['Lead','Mercury','Cadmium','Arsenic','Chromium','Nickel','Copper'].map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                      <button
                        className="btn-hero w-full"
                        onClick={(e) => {
                          e.preventDefault();
                          const effects: Record<string, string> = {
                            'Lead': 'Neurological damage (especially in children), anemia, kidney dysfunction, hypertension; bioaccumulates in bones and teeth.',
                            'Mercury': 'Neurotoxicity, tremors, memory issues; methylmercury bioaccumulates in fish; fetal development risks.',
                            'Cadmium': 'Kidney damage, bone demineralization (Itai-itai disease), lung irritation; long biological half-life.',
                            'Arsenic': 'Skin lesions, cardiovascular disease, diabetes, cancer (skin, lung, bladder); acute GI distress at high doses.',
                            'Chromium': 'Hexavalent chromium (Cr VI) is carcinogenic; respiratory and skin effects; ulceration.',
                            'Nickel': 'Dermatitis, respiratory irritation; sensitization and allergic reactions.',
                            'Copper': 'Gastrointestinal upset at high levels; liver/kidney damage in Wilson’s disease; typically essential at low levels.'
                          };
                          setMetalEffect(effects[selectedMetal] || 'No data available.');
                        }}
                      >
                        Analyze
                      </button>
                      {metalEffect && (
                        <div className="mt-3 p-3 rounded-lg bg-accent/10 border border-accent/30 text-sm text-foreground">
                          <div className="font-semibold mb-1">Harmful Effects of {selectedMetal}</div>
                          <p className="text-muted-foreground">{metalEffect}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                tool.title === 'AI Modeling' ? (
                  <div className="space-y-3">
                    <button
                      className="btn-ghost w-full"
                      onClick={() => setAiOpen((v) => !v)}
                    >
                      <Beaker className="h-4 w-4" />
                      {aiOpen ? 'Hide Tool' : 'Launch Tool'}
                    </button>
                    {aiOpen && (
                      <div className="p-4 bg-muted/20 rounded-lg border border-border/30 space-y-3">
                        <div className="flex gap-2 flex-wrap">
                          {["Predictive Analytics","Pattern Recognition","Risk Assessment"].map((m) => (
                            <button
                              key={m}
                              className={`px-3 py-1 rounded border ${aiMode === m ? 'bg-accent/20 text-accent border-accent/40' : 'bg-input border-border/30 text-foreground'}`}
                              onClick={() => setAiMode(m as typeof aiMode)}
                            >{m}</button>
                          ))}
                        </div>
                        <button
                          className="btn-hero w-full"
                          onClick={(e) => {
                            e.preventDefault();
                            if (aiMode === 'Predictive Analytics') {
                              // Simple next-3 prediction from last slope and recent mean
                              const last = forecastPoints[forecastPoints.length - 1]?.y ?? 0;
                              const prev = forecastPoints[forecastPoints.length - 2]?.y ?? last;
                              const slope = last - prev;
                              const mean = forecastPoints.reduce((a, b) => a + b.y, 0) / forecastPoints.length;
                              const p1 = +(last + slope * 0.8).toFixed(2);
                              const p2 = +(p1 + slope * 0.8).toFixed(2);
                              const p3 = +(p2 + slope * 0.8).toFixed(2);
                              setAiResult(`Projected HMPI (next 3): ${p1}, ${p2}, ${p3} • Baseline mean: ${mean.toFixed(2)}`);
                            } else if (aiMode === 'Pattern Recognition') {
                              // Volatility and trend classification
                              const ys = forecastPoints.map(p => p.y);
                              const mean = ys.reduce((a, b) => a + b, 0) / ys.length;
                              const variance = ys.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / ys.length;
                              const sd = Math.sqrt(variance);
                              const trend = forecastPoints[forecastPoints.length - 1].y - forecastPoints[0].y;
                              const trendLabel = trend > 2 ? 'Upward' : trend < -2 ? 'Downward' : 'Flat';
                              const volLabel = sd > 3 ? 'Highly volatile' : sd > 1.5 ? 'Moderately volatile' : 'Stable';
                              setAiResult(`${trendLabel} trend • ${volLabel} (σ=${sd.toFixed(2)})`);
                            } else {
                              // Risk assessment summary using riskInfo
                              const like = riskInfo.likelihood + 1;
                              const imp = riskInfo.impact + 1;
                              const label = riskInfo.label;
                              setAiResult(`Current risk: ${label} (Likelihood ${like}/5, Impact ${imp}/5). Latest HMPI ${riskInfo.latest.toFixed(1)}.`);
                            }
                          }}
                        >
                          Run {aiMode}
                        </button>
                        {aiResult && (
                          <div className="mt-2 p-3 rounded-lg bg-primary/10 border border-primary/30 text-sm text-foreground">
                            <div className="font-semibold mb-1">{aiMode} Result</div>
                            <p className="text-muted-foreground">{aiResult}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  tool.title === 'Statistical Analysis' ? (
                    <div className="space-y-3">
                      <button
                        className="btn-ghost w-full"
                        onClick={() => setSaOpen((v) => !v)}
                      >
                        <Beaker className="h-4 w-4" />
                        {saOpen ? 'Hide Tool' : 'Launch Tool'}
                      </button>
                      {saOpen && (
                        <div className="p-4 bg-muted/20 rounded-lg border border-border/30 space-y-4">
                          {/* Mode Switch */}
                          <div className="flex gap-2 flex-wrap">
                            {['Trend Analysis','Correlation Studies','Hypothesis Testing'].map((m) => (
                              <button
                                key={m}
                                className={`px-3 py-1 rounded border ${saMode === m ? 'bg-primary/20 text-primary border-primary/40' : 'bg-input border-border/30 text-foreground'}`}
                                onClick={() => setSaMode(m as typeof saMode)}
                              >{m}</button>
                            ))}
                          </div>

                          {/* Visualizations */}
                          {saMode === 'Trend Analysis' && (
                            <div className="overflow-x-auto">
                              <svg width={720} height={240} viewBox={`0 0 720 240`} className="w-full rounded-lg border border-primary/30 bg-gradient-to-br from-muted/30 to-background">
                                {(() => {
                                  const pad = { l: 48, r: 16, t: 16, b: 40 };
                                  const xs = forecastPoints.map(p => p.x);
                                  const ys = forecastPoints.map(p => p.y);
                                  const xMin = Math.min(...xs), xMax = Math.max(...xs);
                                  const yMin = Math.max(0, Math.min(...ys) - 2), yMax = Math.max(...ys) + 2;
                                  const xScale = (x: number) => pad.l + (x - xMin) / (xMax - xMin || 1) * (720 - pad.l - pad.r);
                                  const yScale = (y: number) => 240 - pad.b - (y - yMin) / (yMax - yMin || 1) * (240 - pad.t - pad.b);
                                  const path = forecastPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.x)} ${yScale(p.y)}`).join(' ');
                                  const gradientId = 'gradTrend';
                                  return (
                                    <g>
                                      <defs>
                                        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                                          <stop offset="0%" stopColor="#22c55e"/>
                                          <stop offset="50%" stopColor="#3b82f6"/>
                                          <stop offset="100%" stopColor="#ef4444"/>
                                        </linearGradient>
                                      </defs>
                                      {Array.from({length:6}).map((_,i)=>(
                                        <g key={`grid-${i}`}>
                                          <line x1={pad.l} x2={720-pad.r} y1={yScale(yMin + (yMax-yMin)/5*i)} y2={yScale(yMin + (yMax-yMin)/5*i)} stroke="#e5e7eb22"/>
                                        </g>
                                      ))}
                                      <path d={path} stroke={`url(#${gradientId})`} strokeWidth={3} fill="none" />
                                      {forecastPoints.map((p,i)=>(
                                        <circle key={`pt-${i}`} cx={xScale(p.x)} cy={yScale(p.y)} r={3} fill="#3b82f6" />
                                      ))}
                                    </g>
                                  );
                                })()}
                              </svg>
                            </div>
                          )}

                          {saMode === 'Correlation Studies' && (
                            <div className="overflow-x-auto">
                              <svg width={720} height={240} viewBox={`0 0 720 240`} className="w-full rounded-lg border border-accent/30 bg-gradient-to-br from-muted/30 to-background">
                                {(() => {
                                  // Correlate contamination (scaled) vs forecast y
                                  const pad = { l: 48, r: 16, t: 16, b: 40 };
                                  const xs = forecastPoints.map((_, i) => simulationParams.contamination + i * 0.2);
                                  const ys = forecastPoints.map(p => p.y);
                                  const xMin = Math.min(...xs), xMax = Math.max(...xs);
                                  const yMin = Math.max(0, Math.min(...ys) - 2), yMax = Math.max(...ys) + 2;
                                  const xScale = (x: number) => pad.l + (x - xMin) / (xMax - xMin || 1) * (720 - pad.l - pad.r);
                                  const yScale = (y: number) => 240 - pad.b - (y - yMin) / (yMax - yMin || 1) * (240 - pad.t - pad.b);
                                  // Compute regression y = a + b*x
                                  const n = xs.length;
                                  const meanX = xs.reduce((a,b)=>a+b,0)/n;
                                  const meanY = ys.reduce((a,b)=>a+b,0)/n;
                                  const cov = xs.reduce((s, x, i) => s + (x-meanX)*(ys[i]-meanY), 0);
                                  const varX = xs.reduce((s, x) => s + (x-meanX)*(x-meanX), 0);
                                  const b = varX === 0 ? 0 : cov / varX;
                                  const a = meanY - b * meanX;
                                  const lineX1 = xMin, lineX2 = xMax;
                                  const lineY1 = a + b*lineX1, lineY2 = a + b*lineX2;
                                  return (
                                    <g>
                                      {Array.from({length:6}).map((_,i)=>(
                                        <g key={`grid-${i}`}>
                                          <line x1={pad.l} x2={720-pad.r} y1={yScale(yMin + (yMax-yMin)/5*i)} y2={yScale(yMin + (yMax-yMin)/5*i)} stroke="#e5e7eb22"/>
                                        </g>
                                      ))}
                                      {xs.map((x,i)=>(
                                        <circle key={`sc-${i}`} cx={xScale(x)} cy={yScale(ys[i])} r={4} fill="#f59e0b" opacity={0.9} />
                                      ))}
                                      <line x1={xScale(lineX1)} x2={xScale(lineX2)} y1={yScale(lineY1)} y2={yScale(lineY2)} stroke="#ef4444" strokeWidth={2} />
                                    </g>
                                  );
                                })()}
                              </svg>
                            </div>
                          )}

                          {saMode === 'Hypothesis Testing' && (
                            <div className="space-y-2">
                              {(() => {
                                // Test: mean of first 6 vs last 6 periods
                                const first = forecastPoints.slice(0,6).map(p=>p.y);
                                const last = forecastPoints.slice(-6).map(p=>p.y);
                                const mean = (arr:number[]) => arr.reduce((a,b)=>a+b,0)/arr.length;
                                const variance = (arr:number[], m:number) => arr.reduce((s,v)=> s + (v-m)*(v-m), 0) / (arr.length-1);
                                const m1 = mean(first), m2 = mean(last);
                                const v1 = variance(first, m1), v2 = variance(last, m2);
                                const n1 = first.length, n2 = last.length;
                                const t = (m1 - m2) / Math.sqrt(v1/n1 + v2/n2);
                                // No df/p-value calc; we display magnitude and direction visually
                                const diff = +(m2 - m1).toFixed(2);
                                return (
                                  <div className="p-3 rounded-lg border border-yellow-400/40 bg-yellow-400/10 text-sm">
                                    <div className="font-semibold text-foreground mb-1">Two-Sample Comparison</div>
                                    <div className="text-muted-foreground">First half mean: {m1.toFixed(2)} • Second half mean: {m2.toFixed(2)} • Δ = {diff} • t ≈ {t.toFixed(2)}</div>
                                    <div className="mt-2">
                                      <div className="h-2 w-full bg-muted rounded">
                                        <div className={`h-2 rounded ${diff > 0 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${Math.min(100, Math.abs(diff)*8)}%` }}></div>
                                      </div>
                                      <div className="text-xs text-muted-foreground mt-1">{diff > 0 ? 'Increase detected in later period' : diff < 0 ? 'Decrease detected in later period' : 'No change detected'}</div>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <button className="btn-ghost w-full">
                      <Beaker className="h-4 w-4" />
                      Launch Tool
                    </button>
                  )
                )
              )}
            </div>
          ))}
          </div>

          {/* Interactive Heatmap & Overlays */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            <div className="lg:col-span-2 card-futuristic">
              <h3 className="text-2xl font-semibold text-gradient mb-6">Interactive Research Map</h3>
              
              {/* Layer Controls */}
              <div className="flex flex-wrap gap-2 mb-6">
                {mapLayers.map((layer) => (
                  <button
                    key={layer.id}
                    onClick={() => setSelectedLayer(layer.id)}
                    className={`px-3 py-2 rounded-lg text-sm transition-all duration-300 ${
                      selectedLayer === layer.id
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted/30 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Layers className="h-3 w-3 inline-block mr-1" />
                    {layer.name}
                  </button>
                ))}
              </div>

              {/* Map Display */}
              <div className="card-futuristic overflow-hidden">
                <MapComponent height="24rem" />
              </div>
            </div>

            {/* Simulation Sandbox */}
            <div className="card-futuristic">
              <h3 className="text-xl font-semibold text-foreground mb-6">Simulation Sandbox</h3>
              
              <div className="space-y-6">
                {Object.entries(simulationParams).map(([param, value]) => (
                  <div key={param} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-medium text-foreground capitalize">
                        {param.replace(/([A-Z])/g, ' $1').trim()}
                      </label>
                      <span className="text-sm text-primary font-mono">{value}</span>
                    </div>
                    <input
                      type="range"
                      min={param === 'temperature' ? 0 : param === 'pH' ? 0 : 0}
                      max={param === 'temperature' ? 50 : param === 'pH' ? 14 : 20}
                      step={0.1}
                      value={value}
                      onChange={(e) => setSimulationParams(prev => ({
                        ...prev,
                        [param]: parseFloat(e.target.value)
                      }))}
                      className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
                    />
                  </div>
                ))}
                
                <button
                  className="btn-hero w-full mt-6"
                  onClick={() => {
                    const series = generateForecast(simulationParams);
                    setForecastPoints(series);
                  }}
                >
                  <Settings className="h-4 w-4" />
                  Run Simulation
                </button>
              </div>
            </div>
          </div>

          {/* Predictive Analysis */}
          <div className="card-futuristic mb-12">
            <h3 className="text-2xl font-semibold text-gradient mb-6">Predictive Analysis Dashboard</h3>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-foreground">Contamination Forecast</h4>
                <div className="w-full h-64">
                  <svg
                    width={forecastChart.width}
                    height={forecastChart.height}
                    viewBox={`0 0 ${forecastChart.width} ${forecastChart.height}`}
                    preserveAspectRatio="xMidYMid meet"
                    className="w-full h-full rounded-lg border border-accent/20 bg-gradient-to-br from-muted/30 to-background"
                  >
                    {/* Y grid and ticks */}
                    {forecastChart.ticks.map((t, idx) => (
                      <g key={`f-grid-${idx}`}>
                        <line x1={forecastChart.pad.l} x2={forecastChart.width - forecastChart.pad.r} y1={forecastChart.yScale(t)} y2={forecastChart.yScale(t)} stroke="#e5e7eb22" />
                        <text x={forecastChart.pad.l - 8} y={forecastChart.yScale(t) + 4} fontSize="10" textAnchor="end" fill="#9ca3af">{t}</text>
                      </g>
                    ))}
                    {/* X month labels */}
                    {forecastPoints.map((p, i) => (
                      <text key={`f-x-${i}`} x={forecastChart.xScale(p.x)} y={forecastChart.height - forecastChart.pad.b + 16} fontSize="10" textAnchor="middle" fill="#9ca3af">{forecastChart.labels[i]}</text>
                    ))}
                    {/* Area under line for aesthetic */}
                    <path d={forecastChart.areaPath} fill="#3b82f622" stroke="none" />
                    {/* Line path */}
                    <path d={forecastChart.path} stroke="#3b82f6" strokeWidth={2} fill="none" />
                    {/* Points */}
                    {forecastPoints.map((p, i) => (
                      <circle key={`f-pt-${i}`} cx={forecastChart.xScale(p.x)} cy={forecastChart.yScale(p.y)} r={3} fill="#3b82f6" />
                    ))}
                    {/* Threshold guides */}
                    <line x1={forecastChart.pad.l} x2={forecastChart.width - forecastChart.pad.r} y1={forecastChart.yScale(15)} y2={forecastChart.yScale(15)} stroke="#22c55e55" strokeDasharray="4 4" />
                    <line x1={forecastChart.pad.l} x2={forecastChart.width - forecastChart.pad.r} y1={forecastChart.yScale(30)} y2={forecastChart.yScale(30)} stroke="#f59e0b55" strokeDasharray="4 4" />
                  </svg>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-foreground">Risk Assessment Matrix</h4>
                <div className="overflow-x-auto">
                  <svg width={520} height={320} viewBox="0 0 520 320" className="w-full rounded-lg border border-border/30 bg-card">
                    {/* Axes labels */}
                    <text x={260} y={20} textAnchor="middle" fontSize="12" fill="#9ca3af">Impact →</text>
                    <g transform="translate(0,0)">
                      <text x={18} y={160} transform="rotate(-90, 18, 160)" textAnchor="middle" fontSize="12" fill="#9ca3af">Likelihood ↑</text>
                    </g>

                    {/* Matrix 5x5 */}
                    {Array.from({ length: 5 }).map((_, r) => (
                      Array.from({ length: 5 }).map((__, c) => {
                        const x = 60 + c * 80;
                        const y = 40 + (4 - r) * 48; // top row r=4
                        const idx = r + c; // simple gradient
                        const fill = idx <= 3 ? '#22c55e33' : idx <= 6 ? '#f59e0b33' : '#ef444433';
                        const stroke = idx <= 3 ? '#22c55e88' : idx <= 6 ? '#f59e0b88' : '#ef444488';
                        const label = idx <= 3 ? 'Low' : idx <= 6 ? 'Med' : 'High';
                        return (
                          <g key={`cell-${r}-${c}`}> 
                            <rect x={x} y={y} width={72} height={40} rx={6} fill={fill} stroke={stroke} />
                            <text x={x + 36} y={y + 24} textAnchor="middle" fontSize="10" fill={stroke}>{label}</text>
                          </g>
                        );
                      })
                    ))}

                    {/* Grid lines */}
                    {Array.from({ length: 6 }).map((_, i) => (
                      <g key={`grid-h-${i}`}>
                        <line x1={60} x2={60 + 5*80 - 8} y1={40 + i*48} y2={40 + i*48} stroke="#e5e7eb44" />
                      </g>
                    ))}
                    {Array.from({ length: 6 }).map((_, i) => (
                      <g key={`grid-v-${i}`}>
                        <line x1={60 + i*80} x2={60 + i*80} y1={40} y2={40 + 5*48 - 8} stroke="#e5e7eb44" />
                      </g>
                    ))}

                    {/* Axis tick labels */}
                    {['Very Low','Low','Med','High','Very High'].map((t, i) => (
                      <text key={`impact-${i}`} x={60 + i*80 + 36} y={40 + 5*48 + 16} textAnchor="middle" fontSize="10" fill="#9ca3af">{t}</text>
                    ))}
                    {['Very Low','Low','Med','High','Very High'].map((t, i) => (
                      <text key={`like-${i}`} x={60 - 10} y={40 + (4-i)*48 + 24} textAnchor="end" fontSize="10" fill="#9ca3af">{t}</text>
                    ))}

                    {/* Current indicator */}
                    {(() => {
                      const cx = 60 + riskInfo.impact * 80 + 36;
                      const cy = 40 + (4 - riskInfo.likelihood) * 48 + 20;
                      const color = riskInfo.score >= 8 ? '#ef4444' : riskInfo.score >= 6 ? '#f59e0b' : '#22c55e';
                      return (
                        <g>
                          <circle cx={cx} cy={cy} r={8} fill={color} stroke="#fff" strokeWidth={2} />
                          <text x={cx} y={cy - 12} textAnchor="middle" fontSize="10" fill="#6b7280">Now</text>
                        </g>
                      );
                    })()}

                    {/* Legend */}
                    <g>
                      <rect x={60} y={40 + 5*48 + 32} width={10} height={10} fill="#22c55e33" stroke="#22c55e88" />
                      <text x={76} y={40 + 5*48 + 41} fontSize="10" fill="#9ca3af">Low</text>
                      <rect x={120} y={40 + 5*48 + 32} width={10} height={10} fill="#f59e0b33" stroke="#f59e0b88" />
                      <text x={136} y={40 + 5*48 + 41} fontSize="10" fill="#9ca3af">Medium</text>
                      <rect x={200} y={40 + 5*48 + 32} width={10} height={10} fill="#ef444433" stroke="#ef444488" />
                      <text x={216} y={40 + 5*48 + 41} fontSize="10" fill="#9ca3af">High</text>
                    </g>
                  </svg>
                </div>

                {/* Summary */}
                <div className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Current risk:</span> {riskInfo.label} (Likelihood {riskInfo.likelihood+1}/5, Impact {riskInfo.impact+1}/5, Latest HMPI {riskInfo.latest.toFixed(1)})
                </div>
              </div>
            </div>
          </div>

          {/* Research Publications */}
          <div className="card-futuristic">
            <h3 className="text-2xl font-semibold text-gradient mb-6">Recent Publications</h3>
            
            <div className="space-y-4">
              {researchPapers.map((paper, index) => (
                <div key={index} className="p-4 bg-muted/20 rounded-lg border border-border/30 hover:border-primary/30 transition-all duration-300">
                  <h4 className="font-semibold text-foreground mb-2">{paper.title}</h4>
                  <p className="text-sm text-muted-foreground mb-2">{paper.authors}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{paper.date}</span>
                    <span>{paper.citations} citations</span>
                    <span className="font-mono">{paper.doi}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-center mt-6">
              <a
                href="/reports/Recent Research.pdf"
                download
                target="_blank"
                rel="noreferrer"
                className="btn-ghost"
              >
                <Download className="h-4 w-4" />
                Export Research Data
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};