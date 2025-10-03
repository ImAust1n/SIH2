import { useMemo, useState } from "react";
import { 
  Shield, 
  MapPin, 
  TrendingDown, 
  AlertTriangle, 
  FileText, 
  Download,
  Bell,
  Users,
  Target,
  Calendar
} from "lucide-react";
import { HeroSection } from "@/components/HeroSection";
import MapComponent from "@/components/MapComponent";

export const Policymakers = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState("5-year");

  // Predictive Impact Analysis data (colorful visualization)
  const impactChart = useMemo(() => {
    const now = new Date().getFullYear();
    const years = selectedTimeframe === '10-year' ? 10 : selectedTimeframe === '15-year' ? 15 : 5;
    const width = 720;
    const height = 220;
    const pad = { l: 48, r: 16, t: 16, b: 40 };
    // Synthetic policy impact series: decreasing trend with mild oscillation
    const base = 28; // starting HMPI composite
    const improvementPerYear = selectedTimeframe === '15-year' ? 1.1 : selectedTimeframe === '10-year' ? 1.0 : 0.9;
    const amp = selectedTimeframe === '5-year' ? 1.0 : 1.4;
    const points = Array.from({ length: years + 1 }, (_, i) => {
      const yr = now + i;
      const trend = base - i * improvementPerYear;
      const fluct = Math.sin((i / years) * Math.PI * 2) * amp + Math.cos((i / years) * Math.PI) * amp * 0.3;
      const value = Math.max(0, +(trend + fluct).toFixed(2));
      return { year: yr, value };
    });
    const xs = points.map(p => p.year);
    const ys = points.map(p => p.value);
    const xMin = Math.min(...xs);
    const xMax = Math.max(...xs);
    const yMin = Math.max(0, Math.floor(Math.min(...ys, 0)));
    const yMax = Math.ceil(Math.max(...ys, 30));
    const xScale = (x: number) => pad.l + (x - xMin) / (xMax - xMin || 1) * (width - pad.l - pad.r);
    const yScale = (y: number) => height - pad.b - (y - yMin) / (yMax - yMin || 1) * (height - pad.t - pad.b);
    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.year)} ${yScale(p.value)}`).join(' ');
    const areaPath = `${points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.year)} ${yScale(p.value)}`).join(' ')} L ${xScale(xMax)} ${yScale(yMin)} L ${xScale(xMin)} ${yScale(yMin)} Z`;
    const ticks: number[] = [];
    for (let v = Math.ceil(yMin / 5) * 5; v <= yMax; v += 5) ticks.push(v);
    return { width, height, pad, points, xScale, yScale, linePath, areaPath, ticks, xMin, xMax };
  }, [selectedTimeframe]);

  const policyRecommendations = [
    {
      priority: "High",
      title: "Immediate Action Required for Chennai Basin",
      description: "HMPI levels exceeding WHO guidelines by 300%. Urgent intervention needed.",
      affectedPopulation: "2.4M",
      estimatedCost: "$45M",
      timeline: "3-6 months",
      actions: ["Water treatment facility", "Alternative source development", "Public health monitoring"]
    },
    {
      priority: "Medium",
      title: "Preventive Measures for Mumbai Aquifers",
      description: "Rising contamination trends require proactive policy intervention.",
      affectedPopulation: "1.8M",
      estimatedCost: "$22M", 
      timeline: "6-12 months",
      actions: ["Industrial regulation", "Monitoring enhancement", "Community education"]
    },
    {
      priority: "Low",
      title: "Long-term Strategy for Delhi Region",
      description: "Sustainable groundwater management policy framework needed.",
      affectedPopulation: "800K",
      estimatedCost: "$12M",
      timeline: "1-2 years",
      actions: ["Policy framework", "Stakeholder engagement", "Infrastructure planning"]
    }
  ];

  const riskZones = [
    { region: "Chennai Basin", risk: "Critical", population: "2.4M", hmpi: 4.8 },
    { region: "Mumbai Coastal", risk: "High", population: "1.8M", hmpi: 3.9 },
    { region: "Delhi Urban", risk: "Medium", population: "800K", hmpi: 2.7 },
    { region: "Bangalore Tech", risk: "Medium", population: "1.2M", hmpi: 3.1 },
    { region: "Hyderabad Metro", risk: "Low", population: "600K", hmpi: 1.9 }
  ];

  const budgetAllocation = [
    { category: "Emergency Response", amount: 45, color: "destructive" },
    { category: "Infrastructure", amount: 35, color: "primary" },
    { category: "Monitoring Systems", amount: 15, color: "accent" },
    { category: "Research & Development", amount: 5, color: "yellow" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <HeroSection
        subtitle="Evidence-Based Policy Platform"
        title="Smart Policy Recommendations"
        description="Data-driven insights for effective groundwater policy formulation, risk assessment, and resource allocation with predictive analysis and impact modeling."
      />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Priority Alerts */}
          <div className="card-futuristic mb-12 bg-gradient-to-r from-destructive/10 to-primary/10 border-destructive/30">
            <div className="flex items-center space-x-4 mb-6">
              <AlertTriangle className="h-8 w-8 text-destructive animate-pulse" />
              <div>
                <h3 className="text-xl font-semibold text-foreground">Urgent Policy Action Required</h3>
                <p className="text-muted-foreground">3 critical zones requiring immediate intervention</p>
              </div>
            </div>
            <a
              href="/reports/EmergenyResponse.pdf"
              target="_blank"
              rel="noreferrer"
              className="btn-hero"
            >
              <Bell className="h-4 w-4" />
              View Emergency Response Plan
            </a>
          </div>

          {/* Risk Zone Map */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            <div className="lg:col-span-2 card-futuristic">
              <h3 className="text-2xl font-semibold text-gradient mb-6">Risk Zone Mapping</h3>
              
              <div className="card-futuristic overflow-hidden mb-6">
                <MapComponent height="24rem" />
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-destructive/10 rounded-lg">
                  <div className="text-lg font-bold text-destructive">3</div>
                  <div className="text-xs text-muted-foreground">Critical Zones</div>
                </div>
                <div className="text-center p-3 bg-yellow-500/10 rounded-lg">
                  <div className="text-lg font-bold text-yellow-500">2</div>
                  <div className="text-xs text-muted-foreground">High Risk</div>
                </div>
                <div className="text-center p-3 bg-green-500/10 rounded-lg">
                  <div className="text-lg font-bold text-green-500">5</div>
                  <div className="text-xs text-muted-foreground">Monitored</div>
                </div>
              </div>
            </div>

            {/* Risk Zones List */}
            <div className="card-futuristic">
              <h3 className="text-xl font-semibold text-foreground mb-6">Risk Assessment</h3>
              
              <div className="space-y-3">
                {riskZones.map((zone, index) => (
                  <div key={zone.region} className="p-3 bg-muted/20 rounded-lg border border-border/30">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-medium text-foreground">{zone.region}</div>
                      <div className={`px-2 py-1 rounded text-xs ${
                        zone.risk === 'Critical' ? 'bg-destructive/20 text-destructive' :
                        zone.risk === 'High' ? 'bg-red-500/20 text-red-500' :
                        zone.risk === 'Medium' ? 'bg-yellow-500/20 text-yellow-500' :
                        'bg-green-500/20 text-green-500'
                      }`}>
                        {zone.risk}
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <div>Population: {zone.population}</div>
                      <div>HMPI: {zone.hmpi}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Policy Recommendations */}
          <div className="space-y-6 mb-12">
            <h3 className="text-2xl font-semibold text-gradient">Policy Recommendations</h3>
            
            {policyRecommendations.map((rec, index) => (
              <div key={index} className="card-futuristic">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        rec.priority === 'High' ? 'bg-destructive/20 text-destructive' :
                        rec.priority === 'Medium' ? 'bg-yellow-500/20 text-yellow-500' :
                        'bg-green-500/20 text-green-500'
                      }`}>
                        {rec.priority} Priority
                      </div>
                      <div className="text-sm text-muted-foreground">{rec.timeline}</div>
                    </div>
                    <h4 className="text-lg font-semibold text-foreground mb-2">{rec.title}</h4>
                    <p className="text-muted-foreground mb-4">{rec.description}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-3 bg-muted/20 rounded-lg">
                    <Users className="h-5 w-5 text-primary mx-auto mb-1" />
                    <div className="font-semibold text-foreground">{rec.affectedPopulation}</div>
                    <div className="text-xs text-muted-foreground">Affected Population</div>
                  </div>
                  <div className="text-center p-3 bg-muted/20 rounded-lg">
                    <Target className="h-5 w-5 text-accent mx-auto mb-1" />
                    <div className="font-semibold text-foreground">{rec.estimatedCost}</div>
                    <div className="text-xs text-muted-foreground">Estimated Cost</div>
                  </div>
                  <div className="text-center p-3 bg-muted/20 rounded-lg">
                    <Calendar className="h-5 w-5 text-yellow-500 mx-auto mb-1" />
                    <div className="font-semibold text-foreground">{rec.timeline}</div>
                    <div className="text-xs text-muted-foreground">Implementation</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h5 className="font-medium text-foreground">Recommended Actions:</h5>
                  <ul className="grid md:grid-cols-3 gap-2">
                    {rec.actions.map((action, idx) => (
                      <li key={idx} className="flex items-center space-x-2 text-sm">
                        <div className="h-1.5 w-1.5 bg-primary rounded-full"></div>
                        <span className="text-muted-foreground">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex space-x-3 mt-6 pt-4 border-t border-border/30">
                  <a
                    href="/reports/EmergenyResponse.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="btn-hero"
                  >
                    <FileText className="h-4 w-4" />
                    Download Policy Brief
                  </a>
                  <button className="btn-ghost">
                    <Users className="h-4 w-4" />
                    Stakeholder Impact
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Predictive Analysis */}
          <div className="grid lg:grid-cols-2 gap-8 mb-12">
            <div className="card-futuristic">
              <h3 className="text-xl font-semibold text-foreground mb-6">Budget Allocation Model</h3>
              
              <div className="space-y-4">
                {budgetAllocation.map((item, index) => (
                  <div key={item.category}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-foreground font-medium">{item.category}</span>
                      <span className="text-muted-foreground">{item.amount}%</span>
                    </div>
                    <div className="w-full bg-muted/30 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full bg-gradient-to-r transition-all duration-1000 ease-out ${
                          item.color === 'destructive' ? 'from-destructive to-destructive/80' :
                          item.color === 'primary' ? 'from-primary to-primary/80' :
                          item.color === 'accent' ? 'from-accent to-accent/80' :
                          'from-yellow-500 to-yellow-400'
                        }`}
                        style={{ width: `${item.amount}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-futuristic">
              <h3 className="text-xl font-semibold text-foreground mb-6">Predictive Impact Analysis</h3>
              
              <div className="space-y-4">
                <select
                  value={selectedTimeframe}
                  onChange={(e) => setSelectedTimeframe(e.target.value)}
                  className="w-full bg-input border border-border/30 rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  <option value="5-year">5-Year Projection</option>
                  <option value="10-year">10-Year Projection</option>
                  <option value="15-year">15-Year Projection</option>
                </select>

                <div className="w-full h-56">
                  <svg
                    width={impactChart.width}
                    height={impactChart.height}
                    viewBox={`0 0 ${impactChart.width} ${impactChart.height}`}
                    className="w-full h-full rounded-lg border border-primary/30 bg-gradient-to-br from-muted/30 to-background"
                    preserveAspectRatio="xMidYMid meet"
                  >
                    <defs>
                      <linearGradient id="impactLine" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop offset="50%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#22c55e" />
                      </linearGradient>
                      <linearGradient id="impactFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22c55e22" />
                        <stop offset="100%" stopColor="#ef444422" />
                      </linearGradient>
                    </defs>
                    {/* Y grid and ticks */}
                    {impactChart.ticks.map((t, idx) => (
                      <g key={`i-grid-${idx}`}>
                        <line x1={impactChart.pad.l} x2={impactChart.width - impactChart.pad.r} y1={impactChart.yScale(t)} y2={impactChart.yScale(t)} stroke="#e5e7eb22" />
                        <text x={impactChart.pad.l - 8} y={impactChart.yScale(t) + 4} fontSize="10" textAnchor="end" fill="#9ca3af">{t}</text>
                      </g>
                    ))}
                    {/* X labels (years) */}
                    {impactChart.points.map((p, i) => (
                      <text key={`i-x-${p.year}`} x={impactChart.xScale(p.year)} y={impactChart.height - impactChart.pad.b + 16} fontSize="10" textAnchor="middle" fill="#9ca3af">{String(p.year).slice(2)}</text>
                    ))}
                    {/* Threshold guides */}
                    <line x1={impactChart.pad.l} x2={impactChart.width - impactChart.pad.r} y1={impactChart.yScale(30)} y2={impactChart.yScale(30)} stroke="#f59e0b55" strokeDasharray="4 4" />
                    <line x1={impactChart.pad.l} x2={impactChart.width - impactChart.pad.r} y1={impactChart.yScale(15)} y2={impactChart.yScale(15)} stroke="#22c55e55" strokeDasharray="4 4" />
                    {/* Area + Line */}
                    <path d={impactChart.areaPath} fill="url(#impactFill)" />
                    <path d={impactChart.linePath} stroke="url(#impactLine)" strokeWidth={3} fill="none" />
                    {/* Points */}
                    {impactChart.points.map((p, i) => (
                      <circle key={`i-pt-${p.year}`} cx={impactChart.xScale(p.year)} cy={impactChart.yScale(p.value)} r={3} fill="#3b82f6" />
                    ))}
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Download Center */}
          <div className="card-futuristic">
            <h3 className="text-2xl font-semibold text-gradient mb-6">Policy Resources</h3>
            
            <div className="grid md:grid-cols-4 gap-4">
              {["Executive Summary", "Technical Report", "Budget Analysis", "Implementation Guide"].map((doc, index) => (
                <a
                  key={doc}
                  href="/reports/Policy.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 bg-muted/20 rounded-lg border border-border/30 hover:border-primary/30 transition-all duration-300 group text-center"
                >
                  <FileText className="h-8 w-8 text-primary mx-auto mb-2 group-hover:animate-bounce" />
                  <div className="text-sm font-medium text-foreground mb-1">{doc}</div>
                  <div className="flex items-center justify-center text-xs text-muted-foreground">
                    <Download className="h-3 w-3" />
                    PDF
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};