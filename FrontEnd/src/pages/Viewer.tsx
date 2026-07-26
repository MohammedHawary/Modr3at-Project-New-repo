import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PhaseSelector from "@/components/PhaseSelector";
import { usePhases } from "@/contexts/PhasesContext";
import { Search, LogOut, User, MapPin, Home, Shield, Hash, Palette } from "lucide-react";
import PersonalThemeEditor from "@/components/PersonalThemeEditor";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useUnits } from "@/contexts/UnitsContext";
import { useBarracks } from "@/contexts/BarracksContext";
import TablePagination from "@/components/TablePagination";
import { soldiersService, type Soldier } from "@/services/Personnel/SoldiersService";

const Viewer = () => {
  const { logout } = useAuth();
  const { units } = useUnits();
  const { barracks } = useBarracks();
  const { selectedPhaseId } = usePhases();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showTheme, setShowTheme] = useState(false);
  const [results, setResults] = useState<Soldier[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const requestIdRef = useRef(0);

  useEffect(() => {
    setPage(1);
  }, [selectedPhaseId]);

  useEffect(() => {
    if (!query || query.trim().length < 2 || !selectedPhaseId) {
      setResults([]);
      setTotalItems(0);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      const requestId = ++requestIdRef.current;
      setLoading(true);
      setError(null);
      try {
        const res = await soldiersService.getSoldiers({
          search: query.trim(),
          page,
          limit: pageSize,
          phaseId: selectedPhaseId,
        });
        if (requestId !== requestIdRef.current) return;
        setResults(res.data);
        setTotalItems(res.meta.total);
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        setError(err instanceof Error ? err.message : "فشل البحث");
        setResults([]);
        setTotalItems(0);
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [query, page, pageSize, selectedPhaseId]);

  const getUnitName = (s: Soldier) => s.unit?.name || units.find((u) => u.id === s.unitId)?.name || "—";
  const getSubUnitName = (s: Soldier) => s.subUnit?.name || (s.subUnitId ? units.find((u) => u.id === s.unitId)?.subUnits.find((su) => su.id === s.subUnitId)?.name : null) || "—";
  const getBarracksName = (s: Soldier) => s.barracks?.name || (s.barracksId ? barracks.find((b) => b.id === s.barracksId)?.name : null) || "—";

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-md border-b border-border shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Search className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold text-foreground">استعلام عن جندي</h1>
            <PhaseSelector />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowTheme(!showTheme)} title="تخصيص المظهر">
              <Palette className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => { logout(); navigate("/"); }}>
              <LogOut className="w-4 h-4 ml-2" />
              خروج
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {showTheme && (
          <div className="mb-8">
            <PersonalThemeEditor />
          </div>
        )}
        {/* Search Box */}
        <div className="relative mb-8">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="ابحث بالاسم أو الرقم العسكري أو رقم السجل..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            className="pr-10 text-lg h-14 bg-card border-border"
            autoFocus
          />
        </div>

        {/* No phase selected */}
        {!selectedPhaseId && (
          <p className="text-center text-muted-foreground mt-12">الرجاء اختيار دفعة للبحث</p>
        )}

        {/* Search hint */}
        {selectedPhaseId && query.trim().length < 2 && (
          <p className="text-center text-muted-foreground mt-12">أدخل حرفين على الأقل للبحث</p>
        )}

        {/* Loading */}
        {loading && (
          <p className="text-center text-muted-foreground mt-8">جاري البحث...</p>
        )}

        {/* Error */}
        {error && (
          <p className="text-center text-destructive mt-8">{error}</p>
        )}

        {/* No results */}
        {!loading && !error && selectedPhaseId && query.trim().length >= 2 && totalItems === 0 && (
          <p className="text-center text-muted-foreground mt-12">لا توجد نتائج</p>
        )}

        {/* Results */}
        <div className="space-y-4">
          {results.map((s) => (
            <Card key={s.id} className="bg-card border-border hover:border-primary/30 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <User className="w-5 h-5 text-primary" />
                  <span className="text-lg font-bold text-foreground">{s.name}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <InfoItem icon={<Hash className="w-4 h-4" />} label="الرقم العسكري" value={s.militaryNumber} />
                  <InfoItem icon={<Hash className="w-4 h-4" />} label="رقم السجل" value={s.registryNumber} />
                  <InfoItem icon={<Shield className="w-4 h-4" />} label="الوحدة" value={getUnitName(s)} />
                  <InfoItem icon={<Shield className="w-4 h-4" />} label="الجناح" value={getSubUnitName(s)} />
                  <InfoItem icon={<Home className="w-4 h-4" />} label="العنبر" value={getBarracksName(s)} />
                  <InfoItem icon={<MapPin className="w-4 h-4" />} label="المحافظة" value={s.governorate || "—"} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {totalItems > 0 && (
          <div className="mt-6">
            <TablePagination
              currentPage={page}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
            />
          </div>
        )}
      </main>
    </div>
  );
};

const InfoItem = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="flex items-center gap-2 text-muted-foreground">
    {icon}
    <span>{label}:</span>
    <span className="text-foreground font-medium">{value}</span>
  </div>
);

export default Viewer;
