import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, PenTool, Sparkles, ArrowLeft, Send, Loader2, Copy, Check, Palette, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const THEMES = {
  emerald: {
    name: 'Emerald',
    bg: 'bg-[#05100a]',
    primary: 'bg-emerald-500',
    hover: 'hover:bg-emerald-600',
    text: 'text-emerald-400',
    border: 'border-emerald-500/50',
    shadow: 'shadow-emerald-500/20',
    gradient: 'from-emerald-400 to-cyan-500',
    cardHover: 'hover:border-emerald-500/50 hover:shadow-emerald-500/10',
    iconBg: 'bg-emerald-500/10',
    selection: 'selection:bg-emerald-500/30',
    ring: 'focus:ring-emerald-500/50'
  },
  blue: {
    name: 'Blue',
    bg: 'bg-[#050b14]',
    primary: 'bg-blue-500',
    hover: 'hover:bg-blue-600',
    text: 'text-blue-400',
    border: 'border-blue-500/50',
    shadow: 'shadow-blue-500/20',
    gradient: 'from-blue-400 to-indigo-500',
    cardHover: 'hover:border-blue-500/50 hover:shadow-blue-500/10',
    iconBg: 'bg-blue-500/10',
    selection: 'selection:bg-blue-500/30',
    ring: 'focus:ring-blue-500/50'
  },
  purple: {
    name: 'Purple',
    bg: 'bg-[#0a0514]',
    primary: 'bg-purple-500',
    hover: 'hover:bg-purple-600',
    text: 'text-purple-400',
    border: 'border-purple-500/50',
    shadow: 'shadow-purple-500/20',
    gradient: 'from-purple-400 to-pink-500',
    cardHover: 'hover:border-purple-500/50 hover:shadow-purple-500/10',
    iconBg: 'bg-purple-500/10',
    selection: 'selection:bg-purple-500/30',
    ring: 'focus:ring-purple-500/50'
  },
  rose: {
    name: 'Rose',
    bg: 'bg-[#14050a]',
    primary: 'bg-rose-500',
    hover: 'hover:bg-rose-600',
    text: 'text-rose-400',
    border: 'border-rose-500/50',
    shadow: 'shadow-rose-500/20',
    gradient: 'from-rose-400 to-orange-500',
    cardHover: 'hover:border-rose-500/50 hover:shadow-rose-500/10',
    iconBg: 'bg-rose-500/10',
    selection: 'selection:bg-rose-500/30',
    ring: 'focus:ring-rose-500/50'
  },
  amber: {
    name: 'Amber',
    bg: 'bg-[#140f05]',
    primary: 'bg-amber-500',
    hover: 'hover:bg-amber-600',
    text: 'text-amber-400',
    border: 'border-amber-500/50',
    shadow: 'shadow-amber-500/20',
    gradient: 'from-amber-400 to-yellow-500',
    cardHover: 'hover:border-amber-500/50 hover:shadow-amber-500/10',
    iconBg: 'bg-amber-500/10',
    selection: 'selection:bg-amber-500/30',
    ring: 'focus:ring-amber-500/50'
  }
};

type ThemeKey = keyof typeof THEMES;

export default function App() {
  const [activeMenu, setActiveMenu] = useState<'menu1' | 'menu2'>('menu1');
  const [activeCard, setActiveCard] = useState<'prd' | 'content' | null>(null);
  const [theme, setTheme] = useState<ThemeKey>('emerald');
  
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const t = THEMES[theme];

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setInput('');
    setResult('');
    setCopied(false);
  };

  const handleMenuSwitch = (menu: 'menu1' | 'menu2') => {
    setActiveMenu(menu);
    setActiveCard(null);
    handleClear(); // Auto clean
  };

  const handleGenerate = async (type: 'prd' | 'content' | 'analyze') => {
    if (!input.trim()) return;
    setLoading(true);
    setResult('');
    setCopied(false);
    
    let systemInstruction = '';
    let prompt = input;

    if (type === 'prd') {
      systemInstruction = `Anda adalah Ahli Software Engineering, Product Manager, dan System Architect tingkat dunia (Super Advance). Buat Project Requirement Document (PRD) yang SANGAT AKURAT, SIMPEL, dan TERSTRUKTUR. Gunakan format Markdown yang bersih. 
Wajib mencakup:
## 1. Ringkasan Eksekutif
## 2. Arsitektur Sistem & Tech Stack
## 3. Fitur Utama (Core Features)
## 4. User Flow Singkat
## 5. Prompt Engineering (Instruksi untuk developer/AI agent)
Hindari basa-basi, langsung pada inti teknis dan strategis.`;
    } else if (type === 'content') {
      systemInstruction = `Anda adalah Sastrawan, Copywriter Legendaris, dan Pakar Psikologi Massa tingkat Super Advance. Buatkan karya tulis (artikel, cerita, naskah, atau pantun) yang SANGAT AKURAT, SIMPEL, MEMUKAU, dan BERKELAS TINGGI. Gunakan format Markdown. Susun dengan struktur yang memikat emosi pembaca sejak kalimat pertama. Hindari kata-kata bertele-tele, pastikan setiap kalimat memiliki bobot dan makna mendalam.`;
    } else if (type === 'analyze') {
      systemInstruction = `Anda adalah Profesor Analis Data, Futurolog, dan Pakar Strategi tingkat Super Advance. Berikan analisa yang SANGAT AKURAT, SIMPEL, dan MENDALAM. Anda WAJIB menggunakan format Markdown dengan struktur baku berikut:

## 1. Latar Belakang (Pendahuluan)
[Jelaskan konteks dan akar masalah secara singkat dan padat]

## 2. Analisa (Mendalam & Super Advance)
[Berikan analisa data, tren, dan logika tingkat tinggi]

## 3. Kesimpulan (Tajam & Akurat)
[Tarik benang merah dari analisa di atas]

## 4. Saran (Strategis)
[Berikan rekomendasi tingkat dewa yang out-of-the-box]

## 5. Prediksi Masa Depan (2 Hari Kemudian)
[Prediksi akurat apa yang akan terjadi dalam 48 jam ke depan berdasarkan tren saat ini]

## 6. Langkah-langkah Kongkrit
### A. Langkah Taktis
[Tindakan jangka pendek yang bisa langsung dieksekusi hari ini]
### B. Langkah Kritis
[Tindakan krusial penentu keberhasilan/kegagalan yang tidak boleh dilewatkan]

Gunakan bahasa yang tegas, profesional, dan langsung pada inti permasalahan.`;
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });
      setResult(response.text || 'Tidak ada hasil.');
    } catch (error: any) {
      setResult(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const renderForm = (type: 'prd' | 'content' | 'analyze', title: string, placeholder: string) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-4xl mx-auto bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl"
    >
      <div className="flex justify-between items-center mb-6">
        <button 
          onClick={() => {
            if (type === 'analyze') handleMenuSwitch('menu1');
            else { setActiveCard(null); handleClear(); }
          }}
          className={`flex items-center ${t.text} hover:text-white transition-colors font-medium`}
        >
          <ArrowLeft className="w-5 h-5 mr-2" /> Kembali
        </button>
        <button 
          onClick={handleClear}
          className="flex items-center text-gray-400 hover:text-red-400 transition-colors text-sm font-medium bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg"
        >
          <Trash2 className="w-4 h-4 mr-2" /> Auto Clean
        </button>
      </div>
      
      <h2 className="text-3xl font-bold text-white mb-6 flex items-center">
        <Sparkles className={`w-8 h-8 mr-3 ${t.text}`} />
        {title}
      </h2>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholder}
        className={`w-full h-40 bg-black/20 border border-white/10 rounded-2xl p-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 ${t.ring} resize-none mb-6`}
      />
      <button
        onClick={() => handleGenerate(type)}
        disabled={loading || !input.trim()}
        className={`w-full ${t.primary} ${t.hover} disabled:opacity-50 text-white font-bold py-4 rounded-2xl flex items-center justify-center transition-all cursor-pointer`}
      >
        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Send className="w-5 h-5 mr-2" /> Generate AI Logic</>}
      </button>

      {loading && (
        <motion.div 
          initial={{ opacity: 0, mt: 0 }}
          animate={{ opacity: 1, mt: 32 }}
          className="bg-black/30 border border-white/10 rounded-2xl p-8 mt-8"
        >
          <div className="animate-pulse flex space-x-4">
            <div className="flex-1 space-y-6 py-1">
              <div className="h-4 bg-white/10 rounded w-3/4"></div>
              <div className="space-y-3">
                <div className="h-4 bg-white/10 rounded"></div>
                <div className="h-4 bg-white/10 rounded w-5/6"></div>
                <div className="h-4 bg-white/10 rounded w-4/6"></div>
              </div>
              <div className="h-4 bg-white/10 rounded w-1/2 mt-8"></div>
              <div className="space-y-3">
                <div className="h-4 bg-white/10 rounded"></div>
                <div className="h-4 bg-white/10 rounded w-5/6"></div>
              </div>
            </div>
          </div>
          <p className={`${t.text} text-sm font-mono mt-6 text-center animate-pulse`}>
            [MASTER-WEB-OMNI] SEDANG MEMPROSES LOGIKA SUPER ADVANCE...
          </p>
        </motion.div>
      )}

      {result && !loading && (
        <motion.div 
          initial={{ opacity: 0, mt: 0 }}
          animate={{ opacity: 1, mt: 32 }}
          className="bg-black/30 border border-white/10 rounded-2xl p-8 mt-8 relative group"
        >
          <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
            <h3 className={`text-lg font-bold ${t.text} flex items-center`}>
              <Sparkles className="w-5 h-5 mr-2" /> Hasil Output
            </h3>
            <button 
              onClick={handleCopy}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${copied ? 'bg-green-500/20 text-green-400' : 'bg-white/10 hover:bg-white/20 text-white'} transition-all text-sm font-medium`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Tersalin!' : 'Copy to Clipboard'}</span>
            </button>
          </div>
          <div className="markdown-body text-gray-200">
            <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </motion.div>
      )}
    </motion.div>
  );

  return (
    <div className={`min-h-screen ${t.bg} text-white font-sans ${t.selection} transition-colors duration-500`}>
      {/* Header */}
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 bg-gradient-to-br ${t.gradient} rounded-xl flex items-center justify-center shadow-lg ${t.shadow} transition-all duration-500`}>
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Omni<span className={`${t.text} transition-colors duration-500`}>AI</span></h1>
          </div>
          
          <div className="flex items-center space-x-6">
            {/* Theme Picker */}
            <div className="flex items-center space-x-2 bg-black/30 px-3 py-1.5 rounded-full border border-white/5">
              <Palette className="w-4 h-4 text-gray-400" />
              {(Object.keys(THEMES) as ThemeKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setTheme(key)}
                  className={`w-5 h-5 rounded-full ${THEMES[key].primary} ${theme === key ? 'ring-2 ring-white scale-110' : 'opacity-50 hover:opacity-100 hover:scale-110'} transition-all`}
                  title={THEMES[key].name}
                />
              ))}
            </div>

            <nav className="flex space-x-2 bg-white/5 p-1 rounded-xl border border-white/10">
              <button 
                onClick={() => handleMenuSwitch('menu1')}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${activeMenu === 'menu1' ? 'bg-white/10 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                Menu 1: Create
              </button>
              <button 
                onClick={() => handleMenuSwitch('menu2')}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${activeMenu === 'menu2' ? 'bg-white/10 text-white shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                Menu 2: Analyze
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {activeMenu === 'menu1' && !activeCard && (
            <motion.div 
              key="menu1-home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid md:grid-cols-2 gap-8 mt-10"
            >
              {/* Card 1 */}
              <div 
                onClick={() => setActiveCard('prd')}
                className={`group cursor-pointer bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-3xl p-8 transition-all ${t.cardHover}`}
              >
                <div className={`w-14 h-14 ${t.iconBg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <FileText className={`w-7 h-7 ${t.text}`} />
                </div>
                <h3 className="text-2xl font-bold mb-3">Project Requirement</h3>
                <p className="text-gray-400 leading-relaxed">
                  Buat PRD super detail dan prompt engineering tingkat dewa sebelum membangun website atau aplikasi.
                </p>
              </div>

              {/* Card 2 */}
              <div 
                onClick={() => setActiveCard('content')}
                className={`group cursor-pointer bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-3xl p-8 transition-all ${t.cardHover}`}
              >
                <div className={`w-14 h-14 ${t.iconBg} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <PenTool className={`w-7 h-7 ${t.text}`} />
                </div>
                <h3 className="text-2xl font-bold mb-3">Creative Content</h3>
                <p className="text-gray-400 leading-relaxed">
                  Ciptakan artikel, cerita, naskah, pantun, dan karya tulis memukau dengan sentuhan sastrawan legendaris.
                </p>
              </div>
            </motion.div>
          )}

          {activeMenu === 'menu1' && activeCard === 'prd' && (
            <motion.div key="prd-form" className="mt-10">
              {renderForm('prd', 'Project Requirement Document', 'Deskripsikan ide website atau aplikasi Anda secara singkat...')}
            </motion.div>
          )}

          {activeMenu === 'menu1' && activeCard === 'content' && (
            <motion.div key="content-form" className="mt-10">
              {renderForm('content', 'Creative Content Creator', 'Topik apa yang ingin Anda tulis? (misal: Cerita sci-fi tentang AI, pantun jenaka, artikel SEO)...')}
            </motion.div>
          )}

          {activeMenu === 'menu2' && (
            <motion.div key="analyze-form" className="mt-10">
              {renderForm('analyze', 'Super Advance Analytics', 'Masukkan niche, tren, atau topik yang ingin dianalisa (misal: Tren AI di dunia medis 1 minggu ke depan)...')}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
