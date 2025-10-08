import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Fuse from "fuse.js";
import {
  MapPinned, Sparkles, LayoutGrid, Globe2, Users2, Hammer, Leaf, GraduationCap, 
  TramFront, ArrowRight, Info, Phone, Mail, Building2, Languages, ExternalLink, 
  Search, X, Filter, Calendar, Briefcase, Heart, Lightbulb, Zap, Award, MessageCircle,
  TrendingUp, FileText, Download, Share2, Bell, Settings, User, ChevronDown, Check, Send
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, BarChart, Bar } from "recharts";

// =====================================================================
// KEAN ENHANCED – Stakeholder-zentrierte Regionalplattform
// Kleve · Emmerich (DE-NRW) ↔ Arnhem · Nijmegen (NL)
// =====================================================================

// --- Types & Interfaces ---
type Lang = 'de' | 'nl';
type StakeholderType = 'citizen' | 'business' | 'government' | 'education' | 'ngo' | 'all';

interface Stakeholder {
  id: string;
  name: string;
  type: StakeholderType;
  iconColor: string;
  icon: any;
  descDe: string;
  descNl: string;
}

interface FundingProgram {
  id: string;
  name: string;
  provider: string;
  amount: string;
  quadrants: string[];
  eligibility: string;
  deadline: string;
  url: string;
}

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  category: string;
  stakeholders: StakeholderType[];
  lang: Lang;
}

interface BusinessProfile {
  id: string;
  name: string;
  sector: string;
  location: string;
  seeking: string[];
  offering: string[];
  country: 'DE' | 'NL';
}

// --- Haptics Hook ---
function useHaptics() {
  return (pattern = [10, 30, 10]) => {
    if (typeof window !== "undefined" && navigator && "vibrate" in navigator) {
      try { (navigator as any).vibrate(pattern); } catch {}
    }
  };
}

// --- Stakeholder Definitions ---
const stakeholders: Stakeholder[] = [
  { 
    id: 'citizen', 
    name: 'Bürger', 
    type: 'citizen', 
    icon: Users2, 
    iconColor: 'text-blue-600',
    descDe: 'Pendler, Familien, Anwohner', 
    descNl: 'Pendelaars, gezinnen, bewoners' 
  },
  { 
    id: 'business', 
    name: 'Unternehmen', 
    type: 'business', 
    icon: Briefcase, 
    iconColor: 'text-green-600',
    descDe: 'KMU, Industrie, Startups', 
    descNl: 'MKB, industrie, startups' 
  },
  { 
    id: 'government', 
    name: 'Verwaltung', 
    type: 'government', 
    icon: Building2, 
    iconColor: 'text-amber-600',
    descDe: 'Kommunen, Kreise, Regionen', 
    descNl: 'Gemeenten, regio\'s' 
  },
  { 
    id: 'education', 
    name: 'Bildung', 
    type: 'education', 
    icon: GraduationCap, 
    iconColor: 'text-purple-600',
    descDe: 'Schulen, Hochschulen, Forschung', 
    descNl: 'Scholen, universiteiten, onderzoek' 
  },
  { 
    id: 'ngo', 
    name: 'NGOs', 
    type: 'ngo', 
    icon: Heart, 
    iconColor: 'text-rose-600',
    descDe: 'Umwelt, Soziales, Kultur', 
    descNl: 'Milieu, sociaal, cultuur' 
  },
];

// --- Sample Data ---
const fundingPrograms: FundingProgram[] = [
  {
    id: 'interreg-vi',
    name: 'Interreg VI Deutschland-Nederland',
    provider: 'EU',
    amount: 'bis €500.000',
    quadrants: ['mobility', 'energy', 'talent', 'industry'],
    eligibility: 'Grenzüberschreitende Projekte DE-NL',
    deadline: '2025-12-31',
    url: 'https://www.deutschland-nederland.eu'
  },
  {
    id: 'bafa-h2',
    name: 'BAFA Wasserstoff-Förderung',
    provider: 'BAFA (DE)',
    amount: 'bis €2 Mio.',
    quadrants: ['energy', 'mobility', 'industry'],
    eligibility: 'Unternehmen mit H2-Projekten',
    deadline: '2026-06-30',
    url: 'https://www.bafa.de'
  },
  {
    id: 'rvo-energie',
    name: 'RVO Subsidie Duurzame Energie',
    provider: 'RVO (NL)',
    amount: 'tot €1 miljoen',
    quadrants: ['energy'],
    eligibility: 'Bedrijven, overheden (NL)',
    deadline: '2025-11-15',
    url: 'https://www.rvo.nl'
  },
];

const events: Event[] = [
  {
    id: 'e1',
    title: 'KEAN Netzwerktreffen: Mobilität der Zukunft',
    date: '2025-11-15',
    location: 'Emmerich, Rathaus',
    category: 'Networking',
    stakeholders: ['business', 'government', 'citizen'],
    lang: 'de'
  },
  {
    id: 'e2',
    title: 'Waterstof Innovatiedag Arnhem-Nijmegen',
    date: '2025-12-03',
    location: 'Nijmegen, HAN',
    category: 'Conference',
    stakeholders: ['business', 'education', 'government'],
    lang: 'nl'
  },
  {
    id: 'e3',
    title: 'Bürgerdialog: Radschnellweg Kleve-Nijmegen',
    date: '2025-10-20',
    location: 'Kleve, Stadthalle',
    category: 'Public Forum',
    stakeholders: ['citizen', 'government', 'ngo'],
    lang: 'de'
  },
];

const businessProfiles: BusinessProfile[] = [
  {
    id: 'b1',
    name: 'EcoTech Kleve GmbH',
    sector: 'Cleantech',
    location: 'Kleve',
    seeking: ['NL Vertriebspartner', 'Investoren'],
    offering: ['H2-Speicherlösungen', 'Beratung'],
    country: 'DE'
  },
  {
    id: 'b2',
    name: 'Ambacht & Co (Nijmegen)',
    sector: 'Handwerk',
    location: 'Nijmegen',
    seeking: ['DE Fachkräfte', 'Grenzüberschreitende Aufträge'],
    offering: ['Schreiner', 'Restaurierung'],
    country: 'NL'
  },
  {
    id: 'b3',
    name: 'Rhine Logistics Services',
    sector: 'Logistik',
    location: 'Emmerich',
    seeking: ['Lagerkapazität NL', 'Zoll-Partner'],
    offering: ['Hafen-Umschlag', 'Binnenschiff'],
    country: 'DE'
  },
];

const impactData = [
  { metric: 'Projekte', value: 42, trend: '+15%' },
  { metric: 'Arbeitsplätze', value: 1250, trend: '+8%' },
  { metric: 'CO₂-Reduktion (t)', value: 8900, trend: '+22%' },
  { metric: 'Fördermittel (M€)', value: 12.5, trend: '+35%' },
];

// --- Enhanced Search Component ---
function EnhancedSearch({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [stakeholderFilter, setStakeholderFilter] = useState<StakeholderType>('all');
  const haptic = useHaptics();

  const sampleIndex = [
    { id: "v1", type: "Vision", stakeholders: ['all'], title: "KEAN Vision", snippet: "Grenzüberschreitend, einfach, ambachtlich", url: "#vision" },
    { id: "f1", type: "Förderung", stakeholders: ['business', 'government'], title: "Interreg VI", snippet: "EU-Förderung bis €500k für DE-NL Projekte", url: "#funding-interreg" },
    { id: "e1", type: "Event", stakeholders: ['citizen', 'government'], title: "Bürgerdialog Radschnellweg", snippet: "20.10.2025, Kleve", url: "#event-e3" },
    { id: "b1", type: "Business", stakeholders: ['business'], title: "EcoTech Kleve", snippet: "H2-Speicherlösungen, sucht NL Partner", url: "#business-b1" },
  ];

  const fuse = useMemo(() => new Fuse(sampleIndex, {
    keys: ['title', 'snippet'],
    threshold: 0.3
  }), []);

  const results = useMemo(() => {
    const base = query ? fuse.search(query).map(r => r.item) : sampleIndex;
    return stakeholderFilter === 'all' 
      ? base 
      : base.filter(i => (i.stakeholders as any).includes(stakeholderFilter));
  }, [query, stakeholderFilter, fuse]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "/" || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) && !open) {
        e.preventDefault();
        setOpen(true);
        haptic([5, 10, 5]);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <Button
        onClick={() => { setOpen(true); haptic([5, 10, 5]); }}
        className="fixed bottom-6 right-6 z-50 rounded-full shadow-2xl w-14 h-14 p-0"
        size="icon"
      >
        <Search className="w-6 h-6" />
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-4 border-b bg-slate-50">
                <div className="flex items-center gap-2">
                  <Search className="w-5 h-5 text-slate-400" />
                  <Input
                    autoFocus
                    placeholder={lang === 'de' ? "KEAN durchsuchen... (/, ⌘K)" : "Zoeken in KEAN... (/, ⌘K)"}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="border-0 focus-visible:ring-0 text-lg"
                  />
                  <Button variant="ghost" size="icon" onClick={() => setOpen(false)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                
                <div className="mt-3 flex flex-wrap gap-2">
                  {stakeholders.map(sh => (
                    <Button
                      key={sh.id}
                      size="sm"
                      variant={stakeholderFilter === sh.type ? 'default' : 'outline'}
                      onClick={() => setStakeholderFilter(stakeholderFilter === sh.type ? 'all' : sh.type)}
                    >
                      <sh.icon className="w-3 h-3 mr-1" />
                      {sh.name}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
                {results.map(item => (
                  <a
                    key={item.id}
                    href={item.url}
                    className="block p-3 rounded-lg hover:bg-slate-50 transition-colors border"
                    onClick={() => setOpen(false)}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <Badge variant="secondary" className="mb-1">{item.type}</Badge>
                        <h4 className="font-semibold">{item.title}</h4>
                        <p className="text-sm text-slate-600 mt-1">{item.snippet}</p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" />
                    </div>
                  </a>
                ))}
                {results.length === 0 && (
                  <div className="text-center py-12 text-slate-500">
                    <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>{lang === 'de' ? 'Keine Ergebnisse' : 'Geen resultaten'}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// --- Stakeholder Portal Selection ---
function StakeholderPortals({ lang }: { lang: Lang }) {
  const L = (de: string, nl: string) => lang === 'de' ? de : nl;

  return (
    <section className="max-w-6xl mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold mb-3">
          {L('Für wen sind Sie hier?', 'Voor wie bent u hier?')}
        </h2>
        <p className="text-lg text-slate-600">
          {L('Wählen Sie Ihr Portal für maßgeschneiderte Inhalte', 'Kies uw portaal voor op maat gemaakte content')}
        </p>
      </div>

      <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stakeholders.map(sh => {
          const Icon = sh.icon;
          return (
            <motion.div
              key={sh.id}
              whileHover={{ y: -4, scale: 1.02 }}
              className="relative"
            >
              <Card className="h-full cursor-pointer hover:shadow-xl transition-shadow">
                <CardHeader className="text-center pb-2">
                  <div className={`mx-auto mb-3 w-16 h-16 rounded-2xl bg-gradient-to-br ${sh.iconColor.replace('text-', 'from-')}/20 to-white flex items-center justify-center`}>
                    <Icon className={`w-8 h-8 ${sh.iconColor}`} />
                  </div>
                  <CardTitle className="text-lg">{sh.name}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-sm text-slate-600">
                    {lang === 'de' ? sh.descDe : sh.descNl}
                  </p>
                </CardContent>
                <CardFooter className="justify-center">
                  <Button size="sm" variant="ghost">
                    {L('Portal öffnen', 'Open portaal')} <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

// --- Funding Database ---
function FundingDatabase({ lang }: { lang: Lang }) {
  const [selectedQuadrant, setSelectedQuadrant] = useState<string>('all');
  const L = (de: string, nl: string) => lang === 'de' ? de : nl;

  const filtered = selectedQuadrant === 'all' 
    ? fundingPrograms 
    : fundingPrograms.filter(p => p.quadrants.includes(selectedQuadrant));

  return (
    <section id="funding" className="max-w-6xl mx-auto px-4 py-16 bg-gradient-to-b from-emerald-50/50 to-white">
      <div className="text-center mb-8">
        <Badge className="mb-3" variant="secondary">
          <Zap className="w-3 h-3 mr-1" />
          {L('Förderdatenbank', 'Subsidiesdatabase')}
        </Badge>
        <h2 className="text-3xl font-bold mb-3">
          {L('Finanzierung für Ihr Projekt', 'Financiering voor uw project')}
        </h2>
        <p className="text-slate-600 max-w-2xl mx-auto">
          {L(
            'Interreg, BAFA, RVO und weitere Programme – gefiltert nach Quadranten',
            'Interreg, BAFA, RVO en meer programma\'s – gefilterd op kwadranten'
          )}
        </p>
      </div>

      <div className="flex justify-center gap-2 mb-6 flex-wrap">
        <Button
          size="sm"
          variant={selectedQuadrant === 'all' ? 'default' : 'outline'}
          onClick={() => setSelectedQuadrant('all')}
        >
          {L('Alle', 'Alle')}
        </Button>
        {['mobility', 'energy', 'talent', 'industry'].map(q => (
          <Button
            key={q}
            size="sm"
            variant={selectedQuadrant === q ? 'default' : 'outline'}
            onClick={() => setSelectedQuadrant(q)}
          >
            {q === 'mobility' && '🚆'}
            {q === 'energy' && '⚡'}
            {q === 'talent' && '🎓'}
            {q === 'industry' && '🏭'}
            {' '}
            {q.charAt(0).toUpperCase() + q.slice(1)}
          </Button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(program => (
          <Card key={program.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <Badge className="mb-2">{program.provider}</Badge>
                  <CardTitle className="text-lg">{program.name}</CardTitle>
                </div>
                <Award className="w-5 h-5 text-amber-500 flex-shrink-0" />
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-green-600">{program.amount}</span>
              </div>
              <p className="text-sm text-slate-600">{program.eligibility}</p>
              <div className="flex items-center gap-1 text-sm text-slate-500">
                <Calendar className="w-3 h-3" />
                <span>{L('Frist:', 'Deadline:')} {program.deadline}</span>
              </div>
            </CardContent>
            <CardFooter>
              <a href={program.url} target="_blank" rel="noopener noreferrer" className="w-full">
                <Button variant="outline" size="sm" className="w-full">
                  {L('Mehr erfahren', 'Meer info')} <ExternalLink className="w-3 h-3 ml-1" />
                </Button>
              </a>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}

// --- Business Matchmaking ---
function BusinessMatchmaking({ lang }: { lang: Lang }) {
  const [sector, setSector] = useState<string>('all');
  const L = (de: string, nl: string) => lang === 'de' ? de : nl;

  const filtered = sector === 'all' 
    ? businessProfiles 
    : businessProfiles.filter(b => b.sector.toLowerCase().includes(sector.toLowerCase()));

  return (
    <section id="business" className="max-w-6xl mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <Badge className="mb-3" variant="secondary">
          <Briefcase className="w-3 h-3 mr-1" />
          {L('Business-Matchmaking', 'Zakelijk Matchen')}
        </Badge>
        <h2 className="text-3xl font-bold mb-3">
          {L('Partner finden über die Grenze', 'Vind partners over de grens')}
        </h2>
        <p className="text-slate-600 max-w-2xl mx-auto">
          {L(
            'Unternehmen aus DE und NL suchen Kooperationen, Lieferanten, Kunden',
            'Bedrijven uit DE en NL zoeken samenwerkingen, leveranciers, klanten'
          )}
        </p>
      </div>

      <div className="flex justify-center gap-2 mb-6">
        <Select value={sector} onValueChange={setSector}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder={L('Branche wählen', 'Kies sector')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{L('Alle Branchen', 'Alle sectoren')}</SelectItem>
            <SelectItem value="cleantech">Cleantech</SelectItem>
            <SelectItem value="handwerk">Handwerk</SelectItem>
            <SelectItem value="logistik">Logistik</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(business => (
          <Card key={business.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{business.name}</CardTitle>
                  <CardDescription>{business.location} · {business.country}</CardDescription>
                </div>
                <Badge variant="outline">{business.sector}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold mb-1 text-green-700">
                  {L('🎯 Bietet:', '🎯 Biedt:')}
                </h4>
                <div className="flex flex-wrap gap-1">
                  {business.offering.map((o, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">{o}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-1 text-blue-700">
                  {L('🔍 Sucht:', '🔍 Zoekt:')}
                </h4>
                <div className="flex flex-wrap gap-1">
                  {business.seeking.map((s, i) => (
                    <Badge key={i} variant="outline" className="text-xs">{s}</Badge>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="default" size="sm" className="w-full">
                <MessageCircle className="w-3 h-3 mr-1" />
                {L('Kontakt aufnehmen', 'Neem contact op')}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}

// --- Event Calendar ---
function EventCalendar({ lang }: { lang: Lang }) {
  const [filter, setFilter] = useState<StakeholderType>('all');
  const L = (de: string, nl: string) => lang === 'de' ? de : nl;

  const filtered = filter === 'all' 
    ? events 
    : events.filter(e => e.stakeholders.includes(filter));

  return (
    <section id="events" className="max-w-6xl mx-auto px-4 py-16 bg-gradient-to-b from-blue-50/30 to-white">
      <div className="text-center mb-8">
        <Badge className="mb-3" variant="secondary">
          <Calendar className="w-3 h-3 mr-1" />
          {L('Veranstaltungskalender', 'Evenementenkalender')}
        </Badge>
        <h2 className="text-3xl font-bold mb-3">
          {L('Was läuft in der Region?', 'Wat speelt er in de regio?')}
        </h2>
      </div>

      <div className="flex justify-center gap-2 mb-6 flex-wrap">
        <Button
          size="sm"
          variant={filter === 'all' ? 'default' : 'outline'}
          onClick={() => setFilter('all')}
        >
          {L('Alle Events', 'Alle evenementen')}
        </Button>
        {stakeholders.map(sh => (
          <Button
            key={sh.id}
            size="sm"
            variant={filter === sh.type ? 'default' : 'outline'}
            onClick={() => setFilter(sh.type)}
          >
            <sh.icon className="w-3 h-3 mr-1" />
            {sh.name}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(event => (
          <Card key={event.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{event.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(event.date).toLocaleDateString(lang)}
                    <span className="mx-1">·</span>
                    <MapPinned className="w-3 h-3" />
                    {event.location}
                  </CardDescription>
                </div>
                <Badge>{event.category}</Badge>
              </div>
            </CardHeader>
            <CardFooter className="flex items-center justify-between">
              <div className="flex gap-1">
                {event.stakeholders.map(st => {
                  const sh = stakeholders.find(s => s.type === st);
                  if (!sh) return null;
                  const Icon = sh.icon;
                  return (
                    <Tooltip key={st}>
                      <TooltipTrigger>
                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center">
                          <Icon className={`w-3 h-3 ${sh.iconColor}`} />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>{sh.name}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
              <Button size="sm" variant="outline">
                {L('Details', 'Details')} <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}

// --- Impact Dashboard ---
function ImpactDashboard({ lang }: { lang: Lang }) {
  const L = (de: string, nl: string) => lang === 'de' ? de : nl;

  return (
    <section className="max-w-6xl mx-auto px-4 py-16 bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl my-16">
      <div className="text-center mb-10">
        <Badge className="mb-3">
          <TrendingUp className="w-3 h-3 mr-1" />
          {L('Live Impact', 'Live Impact')}
        </Badge>
        <h2 className="text-3xl font-bold mb-3">
          {L('KEAN in Zahlen', 'KEAN in cijfers')}
        </h2>
        <p className="text-slate-600">
          {L('Transparenz über unsere Wirkung – Stand Q3 2025', 'Transparantie over onze impact – Stand Q3 2025')}
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        {impactData.map(item => (
          <Card key={item.metric} className="text-center">
            <CardHeader className="pb-2">
              <CardDescription className="text-sm">{item.metric}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600 mb-1">
                {item.value.toLocaleString(lang)}
              </div>
              <Badge variant="secondary" className="text-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                {item.trend}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

// --- Idea Submission Form ---
function IdeaSubmission({ lang }: { lang: Lang }) {
  const L = (de: string, nl: string) => lang === 'de' ? de : nl;

  return (
    <section className="max-w-4xl mx-auto px-4 py-16">
      <Card>
        <CardHeader className="text-center">
          <Lightbulb className="w-12 h-12 mx-auto mb-3 text-amber-500" />
          <CardTitle className="text-2xl">
            {L('Ihre Idee für KEAN', 'Uw idee voor KEAN')}
          </CardTitle>
          <CardDescription>
            {L(
              'Sie haben eine innovative Projektidee? Teilen Sie sie mit uns!',
              'Heeft u een innovatief projectidee? Deel het met ons!'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="idea-title">{L('Projekttitel', 'Projecttitel')}</Label>
            <Input id="idea-title" placeholder={L('z.B. Grüner Pendlerbus Kleve-Nijmegen', 'bijv. Groene pendeldienst Kleve-Nijmegen')} />
          </div>
          <div>
            <Label htmlFor="idea-desc">{L('Beschreibung', 'Beschrijving')}</Label>
            <Textarea id="idea-desc" rows={4} placeholder={L('Was ist Ihre Idee? Welches Problem löst sie?', 'Wat is uw idee? Welk probleem lost het op?')} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>{L('Quadrant', 'Kwadrant')}</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder={L('Wählen...', 'Kies...')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mobility">🚆 Mobilität</SelectItem>
                  <SelectItem value="energy">⚡ Energie</SelectItem>
                  <SelectItem value="talent">🎓 Bildung</SelectItem>
                  <SelectItem value="industry">🏭 Wirtschaft</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{L('Stakeholder', 'Belanghebbenden')}</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder={L('Wählen...', 'Kies...')} />
                </SelectTrigger>
                <SelectContent>
                  {stakeholders.map(sh => (
                    <SelectItem key={sh.id} value={sh.id}>{sh.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="idea-contact">{L('Ihre E-Mail', 'Uw e-mail')}</Label>
            <Input id="idea-contact" type="email" placeholder="name@example.com" />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full">
            <Send className="w-4 h-4 mr-2" />
            {L('Idee einreichen', 'Idee indienen')}
          </Button>
        </CardFooter>
      </Card>
    </section>
  );
}

// --- Main Component ---
export default function KEANEnhanced() {
  const [lang, setLang] = useState<Lang>('de');
  const haptic = useHaptics();

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-white text-slate-900">
        {/* Header */}
        <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-600 flex items-center justify-center text-white font-bold">
                K
              </div>
              <div>
                <div className="font-bold text-lg leading-none">KEAN</div>
                <div className="text-xs text-slate-500">Kennis · Erfaring · Assessment · Now</div>
              </div>
            </div>

            <nav className="hidden lg:flex items-center gap-1">
              <Button variant="ghost" size="sm" asChild>
                <a href="#vision">Vision</a>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <a href="#stakeholders">Portale</a>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <a href="#funding">Förderung</a>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <a href="#business">Matchmaking</a>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <a href="#events">Events</a>
              </Button>
              <Separator orientation="vertical" className="h-6 mx-2" />
              <Button
                size="sm"
                variant="outline"
                onClick={() => { setLang(lang === 'de' ? 'nl' : 'de'); haptic([5]); }}
              >
                <Languages className="w-3 h-3 mr-1" />
                {lang === 'de' ? 'NL' : 'DE'}
              </Button>
            </nav>

            <Sheet>
              <SheetTrigger asChild>
                <Button className="lg:hidden" variant="outline" size="sm">
                  Menü
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>KEAN Navigation</SheetTitle>
                </SheetHeader>
                <div className="mt-6 flex flex-col gap-2">
                  <Button variant="ghost" asChild><a href="#vision">Vision</a></Button>
                  <Button variant="ghost" asChild><a href="#stakeholders">Portale</a></Button>
                  <Button variant="ghost" asChild><a href="#funding">Förderung</a></Button>
                  <Button variant="ghost" asChild><a href="#business">Matchmaking</a></Button>
                  <Button variant="ghost" asChild><a href="#events">Events</a></Button>
                  <Separator className="my-2" />
                  <Button onClick={() => setLang(lang === 'de' ? 'nl' : 'de')}>
                    <Languages className="w-4 h-4 mr-2" />
                    {lang === 'de' ? 'Nederlands' : 'Deutsch'}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        {/* Hero */}
        <section id="vision" className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-emerald-600 text-white">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRoMTZ2MTZIMzZ6TTAgMThoMTZ2MTZIMHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-20" />
          
          <div className="max-w-7xl mx-auto px-4 py-20 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl"
            >
              <Badge className="mb-4 bg-white/20 backdrop-blur text-white border-white/30">
                <Globe2 className="w-3 h-3 mr-1" />
                {lang === 'de' ? 'Grenzüberschreitende Innovation' : 'Grensoverschrijdende innovatie'}
              </Badge>
              
              <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
                {lang === 'de' ? (
                  <>Gemeinsam über Grenzen.<br />Einfach. Ambachtlich.</>
                ) : (
                  <>Samen over grenzen.<br />Eenvoudig. Ambachtelijk.</>
                )}
              </h1>
              
              <p className="text-xl mb-8 text-white/90 leading-relaxed">
                {lang === 'de' 
                  ? 'KEAN verbindet Kleve · Emmerich · Arnhem · Nijmegen als lebendigen Quadranten für Mobilität, Energie, Bildung und Wirtschaft – ein Beispiel für Europa.'
                  : 'KEAN verbindt Kleve · Emmerich · Arnhem · Nijmegen als levendig kwadrant voor mobiliteit, energie, onderwijs en economie – een voorbeeld voor Europa.'}
              </p>
              
              <div className="flex flex-wrap gap-3">
                <Button size="lg" className="bg-white text-purple-600 hover:bg-white/90">
                  <Users2 className="w-4 h-4 mr-2" />
                  {lang === 'de' ? 'Portal wählen' : 'Kies portaal'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  <MapPinned className="w-4 h-4 mr-2" />
                  {lang === 'de' ? 'Region erkunden' : 'Verken regio'}
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="mt-12 rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20"
            >
              <iframe
                title="KEAN Region Map"
                className="w-full h-[400px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.openstreetmap.org/export/embed.html?bbox=5.8%2C51.6%2C6.5%2C51.95&layer=mapnik&marker=51.85%2C6.15"
              />
            </motion.div>
          </div>
        </section>

        {/* Stakeholder Portals */}
        <div id="stakeholders">
          <StakeholderPortals lang={lang} />
        </div>

        {/* Impact Dashboard */}
        <ImpactDashboard lang={lang} />

        {/* Funding Database */}
        <FundingDatabase lang={lang} />

        {/* Business Matchmaking */}
        <BusinessMatchmaking lang={lang} />

        {/* Event Calendar */}
        <EventCalendar lang={lang} />

        {/* Idea Submission */}
        <IdeaSubmission lang={lang} />

        {/* Footer */}
        <footer className="bg-slate-900 text-white">
          <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8">
            <div>
              <div className="font-bold text-xl mb-3">KEAN</div>
              <p className="text-sm text-slate-400 leading-relaxed">
                {lang === 'de' 
                  ? 'Ein Quadrant, der Wirkung zeigt – für Generationen.'
                  : 'Een kwadrant met impact – voor generaties.'}
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">{lang === 'de' ? 'Portale' : 'Portalen'}</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white">Bürger</a></li>
                <li><a href="#" className="hover:text-white">Unternehmen</a></li>
                <li><a href="#" className="hover:text-white">Verwaltung</a></li>
                <li><a href="#" className="hover:text-white">Bildung</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">{lang === 'de' ? 'Ressourcen' : 'Bronnen'}</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white">{lang === 'de' ? 'Förderung' : 'Subsidies'}</a></li>
                <li><a href="#" className="hover:text-white">Open Data</a></li>
                <li><a href="#" className="hover:text-white">{lang === 'de' ? 'Dokumentation' : 'Documentatie'}</a></li>
                <li><a href="#" className="hover:text-white">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Kontakt</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  info@kean.example
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  +49 2821 · +31 024
                </li>
              </ul>
            </div>
          </div>
          <Separator className="bg-slate-800" />
          <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row items-center justify-between text-sm text-slate-500">
            <div>© 2025 KEAN Initiative · CC BY-SA 4.0</div>
            <div className="flex gap-4 mt-4 md:mt-0">
              <a href="#" className="hover:text-white">Datenschutz</a>
              <a href="#" className="hover:text-white">Impressum</a>
              <a href="#" className="hover:text-white">GitHub</a>
            </div>
          </div>
        </footer>

        {/* Enhanced Search (floating) */}
        <EnhancedSearch lang={lang} />
      </div>
    </TooltipProvider>
  );
}

