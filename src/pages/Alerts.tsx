import { useState } from "react";
import { 
  Bell, 
  AlertTriangle, 
  CheckCircle, 
  Settings, 
  Mail, 
  Smartphone,
  MapPin,
  Filter,
  Clock,
  Trash2
} from "lucide-react";
import { HeroSection } from "@/components/HeroSection";

export const Alerts = () => {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [alertRadius, setAlertRadius] = useState(50);
  const [selectedSeverity, setSelectedSeverity] = useState("all");

  const alertCategories = [
    { id: "contamination", name: "Contamination Levels", enabled: true },
    { id: "hmpi", name: "HMPI Threshold", enabled: true },
    { id: "source", name: "New Sources", enabled: false },
    { id: "regulatory", name: "Regulatory Changes", enabled: true },
    { id: "emergency", name: "Emergency Alerts", enabled: true }
  ];

  const activeAlerts = [
    {
      id: 1,
      title: "Critical HMPI Level Detected",
      location: "Chennai Basin, Tamil Nadu",
      severity: "Critical",
      time: "5 minutes ago",
      hmpi: 4.8,
      contaminant: "Lead",
      status: "Active"
    },
    {
      id: 2,
      title: "WHO Guideline Exceeded",
      location: "Mumbai Coastal Area",
      severity: "High",
      time: "32 minutes ago", 
      hmpi: 3.9,
      contaminant: "Arsenic",
      status: "Active"
    },
    {
      id: 3,
      title: "New Contamination Source",
      location: "Bangalore Tech Park",
      severity: "Medium",
      time: "2 hours ago",
      hmpi: 3.1,
      contaminant: "Mercury",
      status: "Investigating"
    },
    {
      id: 4,
      title: "Trend Analysis Alert",
      location: "Delhi Urban Region",
      severity: "Low",
      time: "4 hours ago",
      hmpi: 2.7,
      contaminant: "Cadmium",
      status: "Monitoring"
    }
  ];

  const alertHistory = [
    {
      date: "2024-01-14",
      alerts: 8,
      resolved: 6,
      critical: 2
    },
    {
      date: "2024-01-13",
      alerts: 12,
      resolved: 10,
      critical: 3
    },
    {
      date: "2024-01-12",
      alerts: 6,
      resolved: 5,
      critical: 1
    }
  ];

  const severityLevels = [
    { value: "all", label: "All Severity" },
    { value: "critical", label: "Critical Only" },
    { value: "high", label: "High & Critical" },
    { value: "medium", label: "Medium & Above" }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'text-destructive bg-destructive/20';
      case 'high': return 'text-red-500 bg-red-500/20';
      case 'medium': return 'text-yellow-500 bg-yellow-500/20';
      case 'low': return 'text-green-500 bg-green-500/20';
      default: return 'text-muted-foreground bg-muted/20';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active': return 'text-destructive';
      case 'investigating': return 'text-yellow-500';
      case 'monitoring': return 'text-blue-500';
      case 'resolved': return 'text-green-500';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <HeroSection
        subtitle="Real-Time Monitoring System"
        title="Water Quality Alerts"
        description="Stay ahead with intelligent alert systems, customizable notifications, and comprehensive monitoring for groundwater contamination events."
      />

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Alert Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            <div className="card-futuristic text-center group">
              <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-3 group-hover:animate-pulse" />
              <div className="text-2xl font-bold text-accent mb-1">12</div>
              <div className="text-sm text-muted-foreground">Active Alerts</div>
            </div>
            
            <div className="card-futuristic text-center group">
              <Clock className="h-8 w-8 text-yellow-500 mx-auto mb-3 group-hover:animate-bounce" />
              <div className="text-2xl font-bold text-accent mb-1">3</div>
              <div className="text-sm text-muted-foreground">Critical Today</div>
            </div>
            
            <div className="card-futuristic text-center group">
              <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-3 group-hover:animate-bounce" />
              <div className="text-2xl font-bold text-accent mb-1">45</div>
              <div className="text-sm text-muted-foreground">Resolved This Week</div>
            </div>
            
            <div className="card-futuristic text-center group">
              <Bell className="h-8 w-8 text-primary mx-auto mb-3 group-hover:animate-pulse" />
              <div className="text-2xl font-bold text-accent mb-1">156</div>
              <div className="text-sm text-muted-foreground">Monitored Sources</div>
            </div>
          </div>

          {/* Alert Settings */}
          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            <div className="lg:col-span-2 card-futuristic">
              <h3 className="text-2xl font-semibold text-gradient mb-6">Notification Preferences</h3>
              
              {/* Notification Methods */}
              <div className="space-y-6 mb-8">
                <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg border border-border/30">
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium text-foreground">Email Notifications</div>
                      <div className="text-sm text-muted-foreground">Receive alerts via email</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setEmailNotifications(!emailNotifications)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      emailNotifications ? 'bg-primary' : 'bg-muted'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        emailNotifications ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg border border-border/30">
                  <div className="flex items-center space-x-3">
                    <Smartphone className="h-5 w-5 text-accent" />
                    <div>
                      <div className="font-medium text-foreground">Push Notifications</div>
                      <div className="text-sm text-muted-foreground">Browser and mobile notifications</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setPushNotifications(!pushNotifications)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      pushNotifications ? 'bg-primary' : 'bg-muted'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        pushNotifications ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Location Radius */}
              <div className="space-y-4 mb-8">
                <h4 className="font-semibold text-foreground">Alert Radius</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Distance from location</span>
                    <span className="text-primary font-mono">{alertRadius} km</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="10"
                    value={alertRadius}
                    onChange={(e) => setAlertRadius(parseInt(e.target.value))}
                    className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
                  />
                </div>
              </div>

              {/* Alert Categories */}
              <div className="space-y-4">
                <h4 className="font-semibold text-foreground">Alert Categories</h4>
                <div className="space-y-3">
                  {alertCategories.map((category) => (
                    <div key={category.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border border-border/30">
                      <span className="text-foreground">{category.name}</span>
                      <button
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                          category.enabled ? 'bg-primary' : 'bg-muted'
                        }`}
                      >
                        <span
                          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                            category.enabled ? 'translate-x-5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Alert History Timeline */}
            <div className="card-futuristic">
              <h3 className="text-xl font-semibold text-foreground mb-6">Alert History</h3>
              
              <div className="space-y-4">
                {alertHistory.map((day, index) => (
                  <div key={day.date} className="p-4 bg-muted/20 rounded-lg border border-border/30">
                    <div className="font-medium text-foreground mb-2">{day.date}</div>
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div className="text-center">
                        <div className="text-lg font-bold text-primary">{day.alerts}</div>
                        <div className="text-xs text-muted-foreground">Total</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-500">{day.resolved}</div>
                        <div className="text-xs text-muted-foreground">Resolved</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-destructive">{day.critical}</div>
                        <div className="text-xs text-muted-foreground">Critical</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Active Alerts */}
          <div className="card-futuristic">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-semibold text-gradient">Active Alerts</h3>
              
              <div className="flex items-center space-x-4">
                <Filter className="h-5 w-5 text-primary" />
                <select
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value)}
                  className="bg-input border border-border/30 rounded-lg px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                >
                  {severityLevels.map(level => (
                    <option key={level.value} value={level.value}>{level.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-4">
              {activeAlerts.map((alert) => (
                <div key={alert.id} className="p-6 bg-muted/20 rounded-lg border border-border/30 hover:border-primary/30 transition-all duration-300">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <AlertTriangle className={`h-5 w-5 ${
                          alert.severity === 'Critical' ? 'text-destructive animate-pulse' :
                          alert.severity === 'High' ? 'text-red-500' :
                          alert.severity === 'Medium' ? 'text-yellow-500' :
                          'text-green-500'
                        }`} />
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                          {alert.severity}
                        </span>
                        <span className={`text-sm font-medium ${getStatusColor(alert.status)}`}>
                          {alert.status}
                        </span>
                      </div>
                      <h4 className="text-lg font-semibold text-foreground mb-1">{alert.title}</h4>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-4 w-4" />
                          <span>{alert.location}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{alert.time}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-gradient">{alert.hmpi}</div>
                      <div className="text-sm text-muted-foreground">HMPI</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-border/30">
                    <div className="text-sm text-muted-foreground">
                      Primary contaminant: <span className="text-foreground font-medium">{alert.contaminant}</span>
                    </div>
                    <div className="flex space-x-2">
                      <button className="btn-ghost text-xs">
                        <Settings className="h-3 w-3" />
                        Details
                      </button>
                      <button className="btn-ghost text-xs">
                        <Trash2 className="h-3 w-3" />
                        Dismiss
                      </button>
                    </div>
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