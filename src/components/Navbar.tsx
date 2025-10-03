import { useState, useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Droplets, Bell, Sun, Moon } from "lucide-react";

const navItems = [
  { name: "Dashboard", path: "/" },
  { name: "HMPI Calculator", path: "/calculator" },
  { name: "Reports", path: "/reports" },
  { name: "Data", path: "/data" },
  { name: "Scientists", path: "/scientists" },
  { name: "Policymakers", path: "/policymakers" },
  { name: "Alerts", path: "/alerts" },
];

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'dark';
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => (prev === 'light' ? 'dark' : 'light'));

  const mailtoHref = useMemo(() => {
    const to = 'akgapspecial@gmail.com';
    const subject = 'Groundwater Quality Alert';
    const body = `Hello Team,%0A%0AI am reporting depreciating groundwater quality in my area.%0A%0AContext:%0A- Observed rising HMPI / alerts in my vicinity.%0A- Please investigate and advise mitigation steps.%0A%0APage: ${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : 'N/A')}`;
    return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${body}`;
  }, []);

  return (
    <nav className="navbar-root fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              {theme === 'dark' ? (
                <>
                  <Droplets className="h-8 w-8 text-primary blue-glow" />
                  <div className="absolute inset-0 blur-sm">
                    <Droplets className="h-8 w-8 text-primary/60" />
                  </div>
                </>
              ) : (
                <>
                  <Droplets className="h-8 w-8 text-foreground charcoal-glow" />
                  <div className="absolute inset-0 blur-sm">
                    <Droplets className="h-8 w-8 text-foreground/60" />
                  </div>
                </>
              )}
            </div>
            <div className="flex flex-col">
              {theme === 'dark' ? (
                <span className="text-2xl font-bold text-primary blue-glow">Srota</span>
              ) : (
                <span className="text-2xl font-bold text-foreground charcoal-glow">Srota</span>
              )}
              <span className={`text-xs -mt-1 ${theme === 'dark' ? 'text-white/80' : 'text-foreground/70'}`}>AI Groundwater Monitoring</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>

          {/* Right side - Theme Toggle & Notifications */}
          <div className="hidden md:flex items-center space-x-2">
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-border/30 bg-card/50 hover:border-primary/30 transition-colors"
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? (
                <Sun className="h-5 w-5 text-foreground" />
              ) : (
                <Moon className="h-5 w-5 text-foreground" />
              )}
            </button>
            <a
              href={mailtoHref}
              className="relative p-2 text-foreground transition-colors"
              title="Notify authorities via email"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-destructive rounded-full animate-pulse"></span>
            </a>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-foreground transition-colors"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-border/30">
            <div className="flex flex-col space-y-2">
              <div className="flex items-center justify-between px-4 py-2">
                <span className={`text-sm ${theme === 'dark' ? 'text-white/80' : 'text-foreground/70'}`}>Theme</span>
                <button
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="p-2 rounded-lg border border-border/30 bg-card/50 hover:border-primary/30 transition-colors"
                  title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                >
                  {theme === 'light' ? (
                    <Sun className="h-5 w-5 text-foreground" />
                  ) : (
                    <Moon className="h-5 w-5 text-foreground" />
                  )}
                </button>
              </div>
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={`block px-4 py-2 rounded-lg transition-all duration-300 ${
                      isActive 
                        ? 'bg-primary/20 text-primary border border-primary/30' 
                        : 'text-muted-foreground hover:text-primary hover:bg-card/30'
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
              
              {/* Profile section removed */}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};