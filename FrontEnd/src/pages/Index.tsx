import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Users, Target, Award, Eye, EyeOff, Star, ChevronDown, User, Crosshair, Cpu, Sun, Moon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTheme } from "next-themes";
import { useSiteContent, EGYPTIAN_RANKS } from "@/contexts/SiteContentContext";
import { RankBadge } from "@/components/RankInsignia";
import { useSiteImages } from "@/contexts/SiteImagesContext";
import { useAuth } from "@/contexts/AuthContext";
import heroDarkDefault from "@/assets/hero-bg-epic.jpg";
import heroLightDefault from "@/assets/hero-bg-light.jpg";
import trainingCenterDefault from "@/assets/training-center.jpg";
import sectionBgDefault from "@/assets/section-bg-texture.jpg";
import emblemDefault from "@/assets/military-emblem.png";
import commander0Default from "@/assets/commander-0.jpg";
import commander1Default from "@/assets/commander-1.jpg";
const useResolvedImages = () => {
  const { images } = useSiteImages();
  return {
    emblem: images.emblem || emblemDefault,
    sectionBg: images.sectionBg || sectionBgDefault,
    trainingCenter: images.trainingCenter || trainingCenterDefault,
  };
};

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="fixed top-6 left-6 z-50 w-12 h-12 rounded-full glass-card-gold flex items-center justify-center hover:glow-gold transition-all duration-300 hover:scale-110 group"
      aria-label="تبديل الوضع"
    >
      {theme === "dark" ? (
        <Sun className="w-5 h-5 text-primary group-hover:rotate-90 transition-transform duration-500" />
      ) : (
        <Moon className="w-5 h-5 text-primary group-hover:-rotate-12 transition-transform duration-500" />
      )}
    </button>
  );
};

const roleRoutes: Record<string, string> = {
  admin: "/admin",
  personnel: "/personnel",
  medical: "/medical",
  security: "/security",
  fitness: "/fitness",
  shooting: "/shooting",
  supplies: "/supplies",
  viewer: "/viewer",
  unit: "/unit",
  leader: "/leader",
  leader2: "/leader2",
  literacy: "/literacy",
  social: "/social",
};

const LoginDialog = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [militaryId, setMilitaryId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, userRole } = useAuth();
  const navigate = useNavigate();

  const handleClick = () => {
    if (userRole && roleRoutes[userRole]) {
      navigate(roleRoutes[userRole]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = await login(militaryId, password);
    if (result.success && result.role && roleRoutes[result.role]) {
      navigate(roleRoutes[result.role]);
    } else if (!result.success) {
      setError("بيانات الدخول غير صحيحة");
    }
  };

  // If already logged in, just show a button that redirects
  if (userRole) {
    return (
      <button onClick={handleClick} className="relative inline-block gradient-gold text-primary-foreground font-heading font-bold px-12 py-4 rounded-xl text-lg shadow-military-lg hover:scale-105 transition-all duration-300 cursor-pointer group overflow-hidden">
        <span className="relative z-10">الدخول للوحة التحكم</span>
        <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12" />
      </button>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="relative inline-block gradient-gold text-primary-foreground font-heading font-bold px-12 py-4 rounded-xl text-lg shadow-military-lg hover:scale-105 transition-all duration-300 cursor-pointer group overflow-hidden">
          <span className="relative z-10">تسجيل الدخول</span>
          <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12" />
        </button>
      </DialogTrigger>
      <DialogContent className="bg-card/95 backdrop-blur-xl border border-primary/20 shadow-military-lg p-0 max-w-md" dir="rtl" aria-describedby={undefined}>
        <DialogHeader className="sr-only"><DialogTitle>تسجيل الدخول</DialogTitle></DialogHeader>
        <div className="p-8">
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <Shield className="w-14 h-14 mx-auto mb-3 text-primary drop-shadow-lg" />
              <div className="absolute inset-0 animate-pulse-ring rounded-full border-2 border-primary/30" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-foreground">تسجيل الدخول</h2>
            <p className="text-muted-foreground text-sm mt-1">أدخل بيانات الدخول الخاصة بك</p>
          </div>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-body text-foreground/80 mb-2">الرقم العسكري</label>
              <input type="text" value={militaryId} onChange={(e) => setMilitaryId(e.target.value)} placeholder="أدخل الرقم العسكري" className="w-full bg-muted/50 border border-border/50 rounded-xl px-4 py-3.5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all font-body text-right backdrop-blur-sm" dir="rtl" />
            </div>
            <div>
              <label className="block text-sm font-body text-foreground/80 mb-2">كلمة المرور</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="أدخل كلمة المرور" className="w-full bg-muted/50 border border-border/50 rounded-xl px-4 py-3.5 pl-12 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all font-body text-right backdrop-blur-sm" dir="rtl" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            {error && <p className="text-destructive text-sm text-center">{error}</p>}
            <button type="submit" className="w-full gradient-gold text-primary-foreground font-heading font-bold py-3.5 rounded-xl text-lg hover:scale-[1.02] transition-all duration-300 shadow-military-lg">دخول</button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const HeroSection = () => {
  const { theme } = useTheme();
  const { content } = useSiteContent();
  const { images } = useSiteImages();
  const ri = useResolvedImages();
  const heroImage = theme === "dark" ? (images.heroDark || heroDarkDefault) : (images.heroLight || heroLightDefault);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <img src={heroImage} alt="دبابات عسكرية" className="w-full h-full object-cover transition-opacity duration-700" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/30 to-background" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/70" />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 40%, hsl(var(--background)) 100%)" }} />
      </div>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-1 h-1 bg-primary/40 rounded-full top-1/4 left-1/4 animate-float" />
        <div className="absolute w-1.5 h-1.5 bg-primary/30 rounded-full top-1/3 right-1/3 animate-float animation-delay-200" />
        <div className="absolute w-1 h-1 bg-primary/20 rounded-full bottom-1/3 left-1/2 animate-float animation-delay-400" />
      </div>
      <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
        <div className="animate-fade-in-up">
          <img src={ri.emblem} alt="شعار سلاح المدرعات" className="w-36 h-36 mx-auto mb-10 drop-shadow-2xl animate-float" />
          <h1 className="font-heading text-6xl md:text-8xl font-black mb-4 text-gradient-gold leading-tight tracking-tight text-shadow-glow">
            {content.heroTitle}
          </h1>
          <div className="w-32 h-0.5 divider-gold mx-auto mb-6" />
          <p className="text-2xl md:text-3xl text-foreground/90 font-body mb-2 font-medium">
            {content.heroSubtitle}
          </p>
          <p className="text-muted-foreground text-lg mb-14 tracking-wider">
            {content.heroSubtitle2}
          </p>
          <LoginDialog />
        </div>
      </div>
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 animate-bounce">
        <ChevronDown className="w-6 h-6 text-primary/60" />
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

const _UnusedRankBadge = ({ rank, className = "", starSize = "w-3 h-3" }: { rank?: string; className?: string; starSize?: string }) => {
  const rankInfo = EGYPTIAN_RANKS.find((r) => r.value === rank);
  if (!rankInfo) return <div className={`inline-flex items-center gap-1.5 rounded-full font-heading font-bold ${className}`}>{rank}</div>;

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full font-heading font-bold ${className}`}>
      {rankInfo.stars > 0 && Array.from({ length: rankInfo.stars }).map((_, i) => (
        <Star key={i} className={`${starSize} fill-current`} />
      ))}
      <span className="mr-1">{rankInfo.label}</span>
    </div>
  );
};

const CommandersSection = () => {
  const { content } = useSiteContent();
  const { images } = useSiteImages();
  const ri = useResolvedImages();
  // Filter out hidden commanders but keep original index so commander image keys remain stable
  const cmdsWithIdx = content.commanders.map((c, idx) => ({ ...c, _idx: idx })).filter(c => !c.hidden);
  const cmds = cmdsWithIdx;
  const cmdImg = (i: number): string | null => {
    const key = `commander${cmdsWithIdx[i]?._idx ?? i}` as keyof typeof images;
    return (images[key] as string | null) ?? null;
  };

  return (
    <section className="py-28 px-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.03]">
        <img src={ri.sectionBg} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <h2 className="font-heading text-5xl font-black text-gradient-gold mb-4 text-shadow-glow">{content.commandersSectionTitle}</h2>
          <div className="w-20 h-0.5 divider-gold mx-auto mb-4" />
          <p className="text-muted-foreground text-lg">{content.commandersSectionSubtitle}</p>
        </div>
        <div className="flex flex-col items-center gap-8">
          {/* Level 1 */}
          {cmds[0] && (
            <div className="w-full max-w-lg animate-fade-in-up">
              <div className="relative overflow-hidden rounded-2xl border-2 border-primary/40 glass-card-gold p-10 shadow-military-lg glow-gold-intense group hover:scale-[1.02] transition-all duration-500">
                <div className="absolute top-0 right-0 w-32 h-32"><div className="w-full h-full gradient-gold-static opacity-10" style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }} /></div>
                <div className="absolute bottom-0 left-0 w-32 h-32"><div className="w-full h-full gradient-gold-static opacity-10" style={{ clipPath: "polygon(0 100%, 0 0, 100% 100%)" }} /></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-52 h-52 rounded-full bg-primary/5 blur-3xl" />
                <div className="flex flex-col items-center text-center relative z-10">
                  <div className="relative mb-6">
                    <div className="w-44 h-44 rounded-full gradient-gold shadow-2xl flex items-center justify-center ring-4 ring-primary/30 overflow-hidden">
                      <img src={cmdImg(0) || commander0Default} alt={cmds[0]?.name} className="w-full h-full object-cover object-top" />
                    </div>
                    <div className="absolute -inset-2 rounded-full border border-primary/20 animate-pulse-ring" />
                  </div>
                  <RankBadge rank={cmds[0]?.rank} className="px-6 py-2.5 mb-4 text-sm gradient-gold text-primary-foreground shadow-lg" iconSize="w-8 h-8" />
                  <h3 className="font-heading text-2xl font-black text-foreground mb-2">{cmds[0]?.name}</h3>
                  <p className="text-muted-foreground">{cmds[0]?.title}</p>
                </div>
              </div>
              {cmds.length > 1 && <div className="w-0.5 h-10 gradient-gold-static mx-auto opacity-60" />}
            </div>
          )}

          {/* Level 2 */}
          {cmds[1] && (
            <div className="w-full max-w-md -mt-8 animate-fade-in-up animation-delay-200">
              <div className="relative overflow-hidden rounded-2xl border border-primary/20 glass-card-gold p-8 shadow-military group hover:scale-[1.02] hover:glow-gold transition-all duration-500">
                <div className="absolute top-0 right-0 w-24 h-24 opacity-10"><div className="w-full h-full gradient-gold-static" style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }} /></div>
                <div className="flex flex-col items-center text-center">
                  <div className="w-36 h-36 rounded-full bg-secondary/80 flex items-center justify-center mb-5 ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all overflow-hidden">
                    <img src={cmdImg(1) || commander1Default} alt={cmds[1]?.name} className="w-full h-full object-cover object-top" />
                  </div>
                  <RankBadge rank={cmds[1]?.rank} className="px-5 py-2 mb-3 text-xs bg-secondary text-primary border border-primary/20" iconSize="w-7 h-7" />
                  <h3 className="font-heading text-xl font-bold text-foreground mb-1">{cmds[1]?.name}</h3>
                  <p className="text-muted-foreground text-sm">{cmds[1]?.title}</p>
                </div>
              </div>
              {cmds.length > 2 && (
                <>
                  <div className="flex justify-center"><div className="w-0.5 h-8 bg-primary/20" /></div>
                  <div className="flex justify-center items-start">
                    <div className="w-64 h-0.5 bg-primary/20" />
                  </div>
                  <div className="flex justify-around px-4">
                    {cmds.slice(2).map((_, i) => <div key={i} className="w-0.5 h-8 bg-primary/20" />)}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Level 3 — dynamic */}
          {cmds.length > 2 && (
            <div
              className="w-full grid grid-cols-1 gap-6 -mt-6 animate-fade-in-up animation-delay-400"
              style={{ gridTemplateColumns: `repeat(${Math.min(cmds.length - 2, 4)}, minmax(0, 1fr))` }}
            >
              {cmds.slice(2).map((cmd, idx) => {
                const i = idx + 2;
                const img = cmdImg(i);
                return (
                  <div key={i} className="relative overflow-hidden rounded-2xl border border-border/50 glass-card p-6 hover:border-primary/30 hover:shadow-military hover:glow-gold group hover:scale-[1.02] transition-all duration-500">
                    <div className="absolute top-0 right-0 w-20 h-20 opacity-10"><div className="w-full h-full gradient-gold-static" style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }} /></div>
                    <div className="flex flex-col items-center text-center">
                      <div className="w-28 h-28 rounded-full bg-secondary/60 flex items-center justify-center mb-4 group-hover:bg-secondary/80 transition-colors overflow-hidden ring-2 ring-border/50 group-hover:ring-primary/20">
                        {img ? (
                          <img src={img} alt={cmd.name} className="w-full h-full object-cover object-top" />
                        ) : (
                          <User className="w-14 h-14 text-muted-foreground" />
                        )}
                      </div>
                      <RankBadge rank={cmd.rank} className="px-4 py-1.5 mb-3 text-xs bg-secondary/70 text-primary border border-border/50" iconSize="w-6 h-6" />
                      <h3 className="font-heading text-lg font-bold text-foreground mb-1">{cmd.name}</h3>
                      <p className="text-muted-foreground text-sm">{cmd.title}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

const armorIcons = [Crosshair, Shield, Target];

const ArmorSection = () => {
  const { content } = useSiteContent();
  const ri = useResolvedImages();
  return (
    <section className="py-28 px-4 relative overflow-hidden">
      <div className="absolute inset-0">
        <img src={ri.sectionBg} alt="" className="w-full h-full object-cover opacity-[0.03] dark:opacity-[0.06]" />
        <div className="absolute inset-0 gradient-military" />
      </div>
      <div className="absolute top-0 left-0 right-0 h-px divider-gold" />
      <div className="absolute bottom-0 left-0 right-0 h-px divider-gold" />
      <div className="max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="font-heading text-5xl font-black text-gradient-gold mb-4 text-shadow-glow">{content.armorSectionTitle}</h2>
          <div className="w-20 h-0.5 divider-gold mx-auto mb-4" />
          <p className="text-muted-foreground text-lg">{content.armorSectionSubtitle}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {content.armorItems.map((item, i) => {
            const Icon = armorIcons[i] || Shield;
            return (
              <div key={i} className="glass-card rounded-2xl p-10 text-center hover:border-primary/30 hover:glow-gold transition-all duration-500 group hover:scale-[1.03]">
                <div className="relative w-20 h-20 mx-auto mb-6">
                  <div className="absolute inset-0 rounded-2xl gradient-gold-static opacity-20 group-hover:opacity-40 transition-opacity blur-xl" />
                  <div className="relative w-full h-full rounded-2xl bg-accent/60 flex items-center justify-center group-hover:bg-accent transition-colors border border-primary/10">
                    <Icon className="w-10 h-10 text-primary" />
                  </div>
                </div>
                <h3 className="font-heading text-xl font-bold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const statIcons = [Users, Cpu, Award];

const CenterInfoSection = () => {
  const { content } = useSiteContent();
  const ri = useResolvedImages();

  return (
    <section className="py-28 px-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.02]">
        <img src={ri.sectionBg} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="font-heading text-5xl font-black text-gradient-gold mb-4 text-shadow-glow">{content.aboutTitle}</h2>
          <div className="w-20 h-0.5 divider-gold mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-14 items-center">
          <div className="rounded-2xl overflow-hidden border border-border/30 shadow-military-lg group relative">
            <img src={ri.trainingCenter} alt="مركز التدريب" className="w-full h-96 object-cover group-hover:scale-110 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
          </div>
          <div className="space-y-6 text-right" dir="rtl">
            <h3 className="font-heading text-3xl font-black text-foreground">مركز تدريب سلاح المدرعات</h3>
            <div className="w-16 h-0.5 divider-gold" />
            <p className="text-muted-foreground leading-loose text-lg">{content.aboutText1}</p>
            <p className="text-muted-foreground leading-loose">{content.aboutText2}</p>
            <div className="grid grid-cols-3 gap-5 pt-8">
              {content.stats.map((stat, i) => {
                const Icon = statIcons[i] || Users;
                return (
                  <div key={i} className="text-center glass-card rounded-xl p-5 hover:glow-gold transition-all duration-300 group">
                    <Icon className="w-5 h-5 text-primary mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <div className="font-heading text-2xl font-black text-primary">{stat.num}</div>
                    <div className="text-muted-foreground text-xs mt-1">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  const { content } = useSiteContent();
  const ri = useResolvedImages();

  return (
    <footer className="relative border-t border-border/30 py-14 px-4 bg-military-dark overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px divider-gold opacity-50" />
      <div className="max-w-5xl mx-auto text-center relative z-10">
        <img src={ri.emblem} alt="شعار" className="w-12 h-12 mx-auto mb-5 opacity-40 hover:opacity-70 transition-opacity" />
        <p className="text-muted-foreground text-sm">{content.footerText}</p>
        <p className="text-muted-foreground/40 text-xs mt-3">{content.footerCopy}</p>
      </div>
    </footer>
  );
};

import gallery1 from "@/assets/gallery/gallery-1.jpg";
import gallery2 from "@/assets/gallery/gallery-2.jpg";
import gallery3 from "@/assets/gallery/gallery-3.jpg";
import gallery4 from "@/assets/gallery/gallery-4.jpg";
import gallery5 from "@/assets/gallery/gallery-5.jpg";
import gallery6 from "@/assets/gallery/gallery-6.jpg";
import gallery7 from "@/assets/gallery/gallery-7.jpg";
import gallery8 from "@/assets/gallery/gallery-8.jpg";
import gallery9 from "@/assets/gallery/gallery-9.jpg";
import gallery10 from "@/assets/gallery/gallery-10.jpg";
import gallery11 from "@/assets/gallery/gallery-11.jpg";
import gallery12 from "@/assets/gallery/gallery-12.jpg";

const defaultGalleryImages = [gallery1, gallery2, gallery3, gallery4, gallery5, gallery6, gallery7, gallery8, gallery9, gallery10, gallery11, gallery12];

const GalleryRow = ({ images, reverse }: { images: string[]; reverse?: boolean }) => (
  <div className="overflow-hidden" dir="ltr">
    <div
      className={reverse ? "flex gap-4 animate-gallery-scroll-reverse" : "flex gap-4 animate-gallery-scroll"}
      style={{ width: "max-content" }}
    >
      {[...images, ...images].map((img, i) => (
        <div
          key={i}
          className="flex-shrink-0 w-72 h-52 rounded-2xl overflow-hidden border border-border/30 shadow-military group relative"
        >
          <img
            src={img}
            alt={`معرض ${(i % images.length) + 1}`}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>
      ))}
    </div>
  </div>
);

const AnimatedGallery = () => {
  const ri = useResolvedImages();
  const { images: siteImages } = useSiteImages();
  const galleryImages = siteImages.gallery && siteImages.gallery.length > 0 ? siteImages.gallery : defaultGalleryImages;
  const half = Math.ceil(galleryImages.length / 2);
  const row1 = galleryImages.slice(0, half);
  const row2 = galleryImages.slice(half);

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.02]">
        <img src={ri.sectionBg} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      <div className="relative z-10">
        <div className="text-center mb-12 px-4">
          <h2 className="font-heading text-5xl font-black text-gradient-gold mb-4 text-shadow-glow">معرض الصور</h2>
          <div className="w-20 h-0.5 divider-gold mx-auto mb-4" />
          <p className="text-muted-foreground text-lg">لمحات من التدريب والجاهزية</p>
        </div>
        <div className="space-y-4">
          <GalleryRow images={row1} />
          <GalleryRow images={row2} reverse />
        </div>
      </div>
    </section>
  );
};

const LoadingState = () => (
  <div className="min-h-screen bg-background flex items-center justify-center px-4" dir="rtl">
    <div className="max-w-xl w-full text-center space-y-6">
      <div className="mx-auto w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
      <div className="space-y-3">
        <div className="h-12 rounded-xl bg-muted/60 animate-pulse" />
        <div className="h-6 rounded-lg bg-muted/40 animate-pulse max-w-md mx-auto" />
        <div className="h-6 rounded-lg bg-muted/30 animate-pulse max-w-sm mx-auto" />
      </div>
    </div>
  </div>
);

const ErrorState = ({ message }: { message: string }) => (
  <div className="min-h-screen bg-background flex items-center justify-center px-4" dir="rtl">
    <div className="max-w-xl w-full text-center rounded-3xl border border-destructive/30 bg-card/80 backdrop-blur p-10 space-y-4 shadow-military">
      <h1 className="font-heading text-3xl font-black text-destructive">تعذر تحميل المحتوى</h1>
      <p className="text-muted-foreground leading-loose">{message}</p>
    </div>
  </div>
);

const Index = () => {
  const { isLoading, error } = useSiteContent();

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <div className="min-h-screen bg-background transition-colors duration-500" dir="rtl">
      <ThemeToggle />
      <HeroSection />
      <CommandersSection />
      <ArmorSection />
      <AnimatedGallery />
      <CenterInfoSection />
      <Footer />
    </div>
  );
};

export default Index;
