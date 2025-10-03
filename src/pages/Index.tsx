import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { 
  Droplets, 
  Activity, 
  AlertTriangle, 
  TrendingUp,
  MapPin,
  BarChart3,
  Shield,
  Zap,
  ArrowRight,
  Play
} from "lucide-react";
import { HeroSection } from "@/components/HeroSection";
import MapComponent from "@/components/MapComponent";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalSources: 0,
    activeAlerts: 0,
    hmpiAverage: 0,
    sourcesMonitored: 0
  });

  // Animated counter effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setStats({
        totalSources: 2847,
        activeAlerts: 12,
        hmpiAverage: 3.2,
        sourcesMonitored: 156
      });
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const quickActions = [
    {
      title: "HMPI Calculator",
      description: "Upload data and compute HMPI instantly",
      icon: BarChart3,
      href: "/calculator",
      color: "primary"
    },
    {
      title: "View Reports",
      description: "Access automated contamination analysis",
      icon: Activity,
      href: "/reports",
      color: "accent"
    },
    {
      title: "Check Alerts",
      description: "Monitor real-time water quality alerts",
      icon: AlertTriangle,
      href: "/alerts",
      color: "destructive"
    }
  ];

  // --- Nearby Safe Drinking Water Spots ---
  type HPoint = { lat: number; lng: number; state?: string; district?: string; location?: string; hmpi: number; status?: string };
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => setGeoError(err.message || "Unable to obtain location"),
      { enableHighAccuracy: true, maximumAge: 60000, timeout: 8000 }
    );
  }, []);

  function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
    const toRad = (d: number) => (d * Math.PI) / 180;
    const R = 6371; // km
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const h =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  const nearbySafe = useMemo(() => {
    const all: HPoint[] = (window as any).__hmpiPoints || [];
    // Filter safe points; consider HMPI < 15
    const safe = all.filter((p) => Number.isFinite(p.hmpi) && p.hmpi < 15);
    if (!userLoc) return safe.slice(0, 5).map((p) => ({ ...p, distance: null as number | null }));
    const withDist = safe.map((p) => ({ ...p, distance: haversine(userLoc, { lat: p.lat, lng: p.lng }) }));
    withDist.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    return withDist.slice(0, 6);
  }, [userLoc]);

  const recentActivity = [
    { location: "Chennai Basin", hmpi: 4.2, status: "High Risk", time: "2 mins ago" },
    { location: "Mumbai Aquifer", hmpi: 2.1, status: "Moderate", time: "15 mins ago" },
    { location: "Delhi Groundwater", hmpi: 1.8, status: "Safe", time: "1 hour ago" },
    { location: "Bangalore Wells", hmpi: 3.7, status: "High Risk", time: "2 hours ago" }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <HeroSection
        subtitle="AI-Powered HMPI Groundwater Monitoring"
        title="Real-Time Water Quality Intelligence"
        description="Advanced monitoring and analysis of groundwater contamination using cutting-edge AI technology and blockchain-secured data infrastructure."
      >
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link to="/calculator" className="btn-hero group">
            <Zap className="h-5 w-5 group-hover:animate-pulse" />
            Start HMPI Analysis
            <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          <button className="btn-ghost group">
            <Play className="h-5 w-5" />
            Watch Demo
          </button>
        </div>
      </HeroSection>

      {/* Stats Section */}
      <section className="py-16 bg-gradient-to-b from-primary/5 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="card-futuristic text-center group">
              <Droplets className="h-8 w-8 text-primary mx-auto mb-3 group-hover:animate-bounce" />
              <div className="text-2xl font-bold text-foreground mb-1">
                {stats.totalSources.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">Water Sources</div>
            </div>
            
            <div className="card-futuristic text-center group">
              <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-3 group-hover:animate-pulse" />
              <div className="text-2xl font-bold text-foreground mb-1">{stats.activeAlerts}</div>
              <div className="text-sm text-muted-foreground">Active Alerts</div>
            </div>
            
            <div className="card-futuristic text-center group">
              <TrendingUp className="h-8 w-8 text-accent mx-auto mb-3 group-hover:animate-bounce" />
              <div className="text-2xl font-bold text-foreground mb-1">{stats.hmpiAverage}</div>
              <div className="text-sm text-muted-foreground">Avg HMPI</div>
            </div>
            
            <div className="card-futuristic text-center group">
              <Shield className="h-8 w-8 text-primary mx-auto mb-3 group-hover:animate-pulse" />
              <div className="text-2xl font-bold text-foreground mb-1">{stats.sourcesMonitored}</div>
              <div className="text-sm text-muted-foreground">Monitored Today</div>
            </div>
          </div>
        </div>
      </section>

      {/* Nearby Safe Drinking Water */}
      <section className="py-16 bg-gradient-to-b from-primary/5 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gradient">Nearby Safe Drinking Water</h2>
          <div className="card-futuristic">
            {!userLoc && !geoError && (
              <div className="p-4 text-sm text-muted-foreground">Detecting your location…</div>
            )}
            {geoError && (
              <div className="p-4 text-sm text-destructive">{geoError}. Showing generic safe spots.</div>
            )}
            <div className="divide-y divide-border/30">
              {nearbySafe.length === 0 && (
                <div className="p-4 text-sm text-muted-foreground">No nearby safe spots available yet. Try enabling location or loading HMPI points.</div>
              )}
              {nearbySafe.map((p, idx) => {
                const title = p.location || p.district || p.state || `Safe Spot ${idx + 1}`;
                const subtitle = [p.district, p.state].filter(Boolean).join(", ");
                const dist = (p as any).distance as number | null;
                const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=walking`;
                return (
                  <div key={`safe-${idx}-${p.lat}-${p.lng}`} className="flex items-center justify-between p-4 hover:bg-muted/20 transition-colors">
                    <div>
                      <div className="font-medium text-foreground">{title}</div>
                      <div className="text-xs text-muted-foreground">{subtitle || 'Nearby location'} • HMPI ~ {p.hmpi.toFixed(1)} • {dist != null ? `${dist.toFixed(2)} km` : 'distance unavailable'}</div>
                    </div>
                    <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn-ghost text-sm">
                      <MapPin className="h-4 w-4" />
                      Directions
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gradient">Quick Actions</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {quickActions.map((action, index) => (
              <Link
                key={action.title}
                to={action.href}
                className="card-futuristic group interactive-hover"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <action.icon className={`h-12 w-12 mb-4 text-${action.color} group-hover:animate-bounce`} />
                <h3 className="text-xl font-semibold text-foreground mb-2">{action.title}</h3>
                <p className="text-muted-foreground mb-4">{action.description}</p>
                <div className="flex items-center text-primary group-hover:text-accent transition-colors">
                  <span className="text-sm font-medium">Get Started</span>
                  <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Heatmap Placeholder */}
      <section className="py-16 bg-gradient-to-t from-accent/5 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gradient">Real-Time Monitoring</h2>
          <div className="card-futuristic overflow-hidden">
            <MapComponent height="24rem" />
          </div>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gradient">Recent Activity</h2>
          <div className="card-futuristic">
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border/30 hover:border-primary/30 transition-all duration-300"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`h-3 w-3 rounded-full ${
                      activity.status === 'High Risk' ? 'bg-destructive animate-pulse' :
                      activity.status === 'Moderate' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}></div>
                    <div>
                      <div className="font-medium text-foreground">{activity.location}</div>
                      <div className="text-sm text-muted-foreground">HMPI: {activity.hmpi}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${
                      activity.status === 'High Risk' ? 'text-destructive' :
                      activity.status === 'Moderate' ? 'text-yellow-500' : 'text-green-500'
                    }`}>
                      {activity.status}
                    </div>
                    <div className="text-xs text-muted-foreground">{activity.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
