import { ReactNode } from "react";

interface HeroSectionProps {
  title: string;
  subtitle?: string;
  description?: string;
  children?: ReactNode;
  gradient?: boolean;
}

export const HeroSection = ({ 
  title, 
  subtitle, 
  description, 
  children, 
  gradient = true 
}: HeroSectionProps) => {
  return (
    <section className="relative pt-24 pb-16 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-accent/5"></div>
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float"></div>
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Subtitle */}
        {subtitle && (
          <div className="hero-text mb-4">
            <span className="inline-block px-4 py-2 bg-primary/10 border border-primary/30 rounded-full text-primary text-sm font-medium">
              {subtitle}
            </span>
          </div>
        )}

        {/* Main Title */}
        <h1 className={`hero-text text-4xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight ${
          gradient ? 'text-hero' : 'text-foreground'
        }`}>
          {title}
        </h1>

        {/* Description */}
        {description && (
          <p className="hero-text-delay text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed">
            {description}
          </p>
        )}

        {/* Children (buttons, etc.) */}
        {children && (
          <div className="hero-text-delay">
            {children}
          </div>
        )}
      </div>
    </section>
  );
};