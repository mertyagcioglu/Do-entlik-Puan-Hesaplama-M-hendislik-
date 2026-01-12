
import React, { useState, useMemo, useEffect } from 'react';
import { WorkEntry, CategoryType } from './types';
import { SCORE_RULES } from './constants';
import { calculatePointsForWork } from './utils';
import { Plus, Trash2, Calculator, Info, CheckCircle2, AlertCircle, Award, Printer, Save, Layers, UserCheck, Globe, FileText, MessageSquare, BookOpen, Quote, TrendingUp } from 'lucide-react';

const App: React.FC = () => {
  const [works, setWorks] = useState<WorkEntry[]>(() => {
    const saved = localStorage.getItem('docentlik_works');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isForeignOrDenklik, setIsForeignOrDenklik] = useState<boolean>(() => {
    const saved = localStorage.getItem('docentlik_is_foreign');
    return saved ? JSON.parse(saved) : false;
  });

  const [selectedRuleId, setSelectedRuleId] = useState<string>(SCORE_RULES[0].id);
  const [title, setTitle] = useState('');
  const [authorCount, setAuthorCount] = useState(1);
  const [hasMainAuthor, setHasMainAuthor] = useState(true);
  const [isMainAuthor, setIsMainAuthor] = useState(true);
  const [isPostPhD, setIsPostPhD] = useState(true);

  useEffect(() => {
    localStorage.setItem('docentlik_works', JSON.stringify(works));
  }, [works]);

  useEffect(() => {
    localStorage.setItem('docentlik_is_foreign', JSON.stringify(isForeignOrDenklik));
  }, [isForeignOrDenklik]);

  useEffect(() => {
    if (authorCount <= 1) {
      setHasMainAuthor(true);
      setIsMainAuthor(true);
    }
  }, [authorCount]);

  const handleAddWork = () => {
    if (!title) {
      alert("Lütfen bir başlık giriniz.");
      return;
    }
    const rule = SCORE_RULES.find(r => r.id === selectedRuleId);
    if (!rule) return;

    const points = calculatePointsForWork({ 
      rule, 
      authorCount, 
      hasMainAuthor: authorCount > 1 ? hasMainAuthor : true, 
      isMainAuthor: authorCount > 1 ? (hasMainAuthor && isMainAuthor) : true 
    });

    const newEntry: WorkEntry = {
      id: crypto.randomUUID(),
      ruleId: selectedRuleId,
      title,
      authorCount,
      hasMainAuthor: authorCount > 1 ? hasMainAuthor : true,
      isMainAuthor: authorCount > 1 ? (hasMainAuthor && isMainAuthor) : true,
      isPostPhD,
      isThesisDerived: rule.category === CategoryType.ThesisDerived,
      calculatedPoints: points
    };

    setWorks([...works, newEntry]);
    setTitle('');
  };

  const removeWork = (id: string) => {
    if (confirm("Bu yayını silmek istediğinize emin misiniz?")) {
      setWorks(works.filter(w => w.id !== id));
    }
  };

  const clearAll = () => {
    if (confirm("Tüm verileri temizlemek istediğinize emin misiniz? Bu işlem geri alınamaz.")) {
      setWorks([]);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const results = useMemo(() => {
    const catPoints: Record<string, { total: number, postPhD: number }> = {};
    Object.values(CategoryType).forEach(cat => {
      catPoints[cat] = { total: 0, postPhD: 0 };
    });

    let intlQ1Q3PostPhDPts = 0;
    let hasMainAuthorQ1Q3PostPhD = false;
    let nationalTRDizinPostPhDPts = 0;
    let fallbackIntlPostPhDPts = 0; 
    
    let bookCDTotal = 0;
    let bookCDPostPhD = 0;
    let bookABTotal = 0;
    let bookABPostPhD = 0;

    works.forEach(w => {
      const rule = SCORE_RULES.find(r => r.id === w.ruleId);
      if (!rule) return;

      const pts = w.calculatedPoints;
      
      if (rule.category === CategoryType.Book) {
        if (w.ruleId === '4c' || w.ruleId === '4d') {
          bookCDTotal += pts;
          if (w.isPostPhD) bookCDPostPhD += pts;
        } else {
          bookABTotal += pts;
          if (w.isPostPhD) bookABPostPhD += pts;
        }
      } else {
        catPoints[rule.category].total += pts;
        if (w.isPostPhD) {
          catPoints[rule.category].postPhD += pts;
        }
      }

      if (w.isPostPhD && (w.ruleId === '1a_q1' || w.ruleId === '1a_q2' || w.ruleId === '1a_q3')) {
        intlQ1Q3PostPhDPts += pts;
        if (w.isMainAuthor) {
          hasMainAuthorQ1Q3PostPhD = true;
        }
      }

      if (w.isPostPhD && (w.ruleId.startsWith('1a') || w.ruleId === '1b' || w.ruleId === '1c')) {
        fallbackIntlPostPhDPts += pts;
      }

      if (w.isPostPhD && w.ruleId === '2a') {
        nationalTRDizinPostPhDPts += pts;
      }
    });

    const cappedBookCDTotal = Math.min(bookCDTotal, 5);
    const cappedBookCDPostPhD = Math.min(bookCDPostPhD, 5);
    const finalBookTotal = Math.min(bookABTotal + cappedBookCDTotal, 20);
    const finalBookPostPhD = Math.min(bookABPostPhD + cappedBookCDPostPhD, 20);
    catPoints[CategoryType.Book] = { total: finalBookTotal, postPhD: finalBookPostPhD };

    const limitApply = (val: number, limit: number) => Math.min(val, limit);

    const caps = {
      thesis: limitApply(catPoints[CategoryType.ThesisDerived].total, 20),
      citation: limitApply(catPoints[CategoryType.Citation].total, 10),
      meeting: limitApply(catPoints[CategoryType.Meeting].total, 10),
      teaching: limitApply(catPoints[CategoryType.Teaching].total, 6),
      editorship: limitApply(catPoints[CategoryType.Editorship].total, 2),
      book: catPoints[CategoryType.Book].total
    };

    let finalTotal = 0;
    let finalPostPhD = 0;

    Object.values(CategoryType).forEach(cat => {
      let catTotal = catPoints[cat].total;
      let catPost = catPoints[cat].postPhD;

      if (cat === CategoryType.ThesisDerived) { catTotal = caps.thesis; catPost = limitApply(catPost, 20); }
      else if (cat === CategoryType.Citation) { catTotal = caps.citation; catPost = limitApply(catPost, 10); }
      else if (cat === CategoryType.Meeting) { catTotal = caps.meeting; catPost = limitApply(catPost, 10); }
      else if (cat === CategoryType.Teaching) { catTotal = caps.teaching; catPost = limitApply(catPost, 6); }
      else if (cat === CategoryType.Editorship) { catTotal = limitApply(catTotal, 2); catPost = limitApply(catPost, 2); }
      else if (cat === CategoryType.Book) { catTotal = caps.book; catPost = limitApply(catPost, 20); }

      finalTotal += catTotal;
      if (cat !== CategoryType.ThesisDerived) {
        finalPostPhD += catPost;
      }
    });

    const isMin5PostPhDCitationMet = catPoints[CategoryType.Citation].postPhD >= 5;
    const isMin5PostPhDMeetingMet = catPoints[CategoryType.Meeting].postPhD >= 5;
    const isMin2TeachingMet = catPoints[CategoryType.Teaching].total >= 2;
    const isMin40IntlMet = intlQ1Q3PostPhDPts >= 40 && hasMainAuthorQ1Q3PostPhD;
    
    let isMin10NationalTRMet = nationalTRDizinPostPhDPts >= 10;
    let usedFallback = false;
    if (!isMin10NationalTRMet && isForeignOrDenklik) {
      if (fallbackIntlPostPhDPts >= 20) {
        isMin10NationalTRMet = true;
        usedFallback = true;
      }
    }

    return {
      total: finalTotal,
      postPhD: finalPostPhD,
      isMin100: finalTotal >= 100,
      isMin90PostPhD: finalPostPhD >= 90,
      isMin40Intl: isMin40IntlMet,
      isMin10NationalTRMet,
      usedFallback,
      hasMainAuthorQ1Q3PostPhD,
      isMin5PostPhDCitationMet,
      isMin5PostPhDMeetingMet,
      isMin2TeachingMet,
      postPhDCitationPoints: catPoints[CategoryType.Citation].postPhD,
      postPhDMeetingPoints: catPoints[CategoryType.Meeting].postPhD,
      nationalTRDizinPostPhDPts,
      teachingTotalPoints: catPoints[CategoryType.Teaching].total,
      caps,
      intlQ1Q3PostPhDPts,
      bookCDRaw: bookCDTotal
    };
  }, [works, isForeignOrDenklik]);

  const allRequirementsMet = results.isMin100 && 
                             results.isMin90PostPhD && 
                             results.isMin40Intl && 
                             results.isMin10NationalTRMet &&
                             results.isMin5PostPhDCitationMet && 
                             results.isMin5PostPhDMeetingMet &&
                             results.isMin2TeachingMet;

  return (
    <div className="min-h-screen bg-slate-50 pb-20 print:bg-white print:pb-0 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm print:relative print:shadow-none">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg print:bg-slate-800">
              <Calculator className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Doçentlik Puan Hesaplama</h1>
              <span className="text-sm font-normal text-slate-500 block">Mühendislik Temel Alanı (2024-2025 Güncel)</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-6 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 print:border-slate-300">
              <div className="text-center">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Toplam Puan</span>
                <p className="text-2xl font-black text-indigo-700 leading-tight">{results.total.toFixed(2)}</p>
              </div>
              <div className="w-px h-8 bg-slate-200"></div>
              <div className="text-center">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Dr. Sonrası</span>
                <p className="text-2xl font-black text-emerald-600 leading-tight">{results.postPhD.toFixed(2)}</p>
              </div>
            </div>
            <button onClick={handlePrint} className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-all shadow-sm print:hidden" title="Yazdır veya PDF Kaydet">
              <Printer className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6 print:col-span-12">
          
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 print:hidden">
             <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isForeignOrDenklik}
                  onChange={(e) => setIsForeignOrDenklik(e.target.checked)}
                  className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                />
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-slate-400" />
                  <span className="text-sm font-medium text-slate-700">Yabancı Uyruklu veya Yurtdışı Denklik Başvurusu</span>
                </div>
             </label>
          </section>

          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 print:hidden">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-500" /> Yeni Faaliyet Ekle
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Faaliyet / Yayın Başlığı</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn: SCIE indeksli makale başlığı"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Kategori ve Puan Türü</label>
                <select 
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white text-sm"
                  value={selectedRuleId}
                  onChange={(e) => setSelectedRuleId(e.target.value)}
                >
                  {SCORE_RULES.map(rule => (
                    <option key={rule.id} value={rule.id}>
                      {rule.category.split('.')[0]}. {rule.description} ({rule.points} P)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Yazar Sayısı</label>
                  <input 
                    type="number" 
                    min="1"
                    value={authorCount}
                    onChange={(e) => setAuthorCount(parseInt(e.target.value) || 1)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
                <div className="flex flex-col justify-end pb-1">
                   <label className="inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={isPostPhD}
                      onChange={(e) => setIsPostPhD(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                    <span className="ms-3 text-sm font-medium text-slate-700">Dr. Sonrası</span>
                  </label>
                </div>
              </div>

              {authorCount > 1 && (
                <div className="md:col-span-2 p-4 bg-indigo-50 rounded-xl border border-indigo-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-indigo-700 uppercase">Başlıca Yazar Durumu</label>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" checked={hasMainAuthor} onChange={() => setHasMainAuthor(true)} className="w-4 h-4 text-indigo-600" />
                        <span className="text-sm font-medium text-slate-700">Başlıca Yazar Belirlenmiş</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" checked={!hasMainAuthor} onChange={() => setHasMainAuthor(false)} className="w-4 h-4 text-indigo-600" />
                        <span className="text-sm font-medium text-slate-700">Belirlenmemiş (Eşit Bölünür)</span>
                      </label>
                    </div>
                  </div>
                  
                  {hasMainAuthor && (
                    <div className="flex flex-col gap-2 border-l border-indigo-200 pl-4">
                      <label className="text-xs font-bold text-indigo-700 uppercase">Kullanıcı Rolü</label>
                      <label className="inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={isMainAuthor} onChange={(e) => setIsMainAuthor(e.target.checked)} className="sr-only peer" />
                        <div className="relative w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        <span className="ms-3 text-sm font-medium text-slate-700">Siz Başlıca Yazar mısınız?</span>
                      </label>
                    </div>
                  )}
                </div>
              )}

              <div className="md:col-span-2 pt-2">
                <button onClick={handleAddWork} className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100 flex items-center justify-center gap-2">
                  <Save className="w-5 h-5" /> Faaliyeti Listeye Ekle
                </button>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden print:border-none print:shadow-none">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center print:bg-white">
              <h2 className="font-bold text-slate-800">Faaliyet Listesi ({works.length})</h2>
              {works.length > 0 && (
                <button onClick={clearAll} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 font-bold print:hidden">
                   <Trash2 className="w-4 h-4" /> Tümünü Temizle
                </button>
              )}
            </div>
            <div className="divide-y divide-slate-100">
              {works.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <Info className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>Henüz faaliyet eklenmedi.</p>
                </div>
              ) : (
                works.map(work => {
                  const rule = SCORE_RULES.find(r => r.id === work.ruleId);
                  return (
                    <div key={work.id} className="p-4 hover:bg-slate-50 transition-colors group flex items-start justify-between gap-4 print:p-2 print:border-b print:border-slate-100">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${work.isPostPhD ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                            {work.isPostPhD ? 'Dr. Sonrası' : 'Dr. Öncesi'}
                          </span>
                          {work.authorCount > 1 && (
                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${work.hasMainAuthor ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                              {work.hasMainAuthor ? (work.isMainAuthor ? 'Başlıca Yazar' : 'Diğer Yazar') : 'Eşit Dağılım'}
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-slate-900 leading-tight mb-0.5">{work.title}</h3>
                        <p className="text-xs text-slate-500">{rule?.category} - {rule?.description}</p>
                        <p className="text-[10px] text-slate-400 mt-1 italic">Yazar Sayısı: {work.authorCount}</p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <span className="text-lg font-black text-slate-800">{work.calculatedPoints.toFixed(2)}</span>
                        <button onClick={() => removeWork(work.id)} className="p-1.5 text-slate-300 hover:text-red-500 rounded-md transition-colors print:hidden">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>

        <div className="lg:col-span-4 space-y-6 print:col-span-12 print:mt-8">
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 print:border-slate-200">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" /> Şartlar Kontrolü
            </h2>
            <div className="space-y-5">
              <RequirementItem label="Asgari Toplam Puan (≥ 100)" current={results.total} target={100} met={results.isMin100} />
              
              <div className="border-b border-slate-50 pb-3">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Dr. Sonrası Puan (≥ 90)</span>
                  {results.isMin90PostPhD ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-slate-300" />}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-700 ${results.isMin90PostPhD ? 'bg-emerald-500' : 'bg-amber-400'}`} style={{ width: `${Math.min(100, (results.postPhD / 90) * 100)}%` }}></div>
                  </div>
                  <span className="text-xs font-black text-slate-800 min-w-[55px] text-right">{results.postPhD.toFixed(1)} <span className="text-slate-300 font-normal">/ 90</span></span>
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <div className={`p-1 rounded ${results.isMin90PostPhD ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-50 text-slate-500'}`}>
                    <TrendingUp className="w-3 h-3" />
                  </div>
                  <span className={`text-[9px] font-bold ${results.isMin90PostPhD ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {results.isMin90PostPhD ? 'Dr. Sonrası 90 Puan Şartı Sağlandı' : 'Dr. sonrası en az 90 puan (Madde 3 hariç) gereklidir.'}
                  </span>
                </div>
              </div>
              
              <div className="border-b border-slate-50 pb-3">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Madde 1.a (Q1-Q3) Dr. Sonrası</span>
                  {results.isMin40Intl ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-slate-300" />}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-700 ${results.isMin40Intl ? 'bg-emerald-500' : 'bg-amber-400'}`} style={{ width: `${Math.min(100, (results.intlQ1Q3PostPhDPts / 40) * 100)}%` }}></div>
                  </div>
                  <span className="text-xs font-black text-slate-800 min-w-[55px] text-right">{results.intlQ1Q3PostPhDPts.toFixed(1)} <span className="text-slate-300 font-normal">/ 40</span></span>
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <div className={`p-1 rounded ${results.hasMainAuthorQ1Q3PostPhD ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                    <UserCheck className="w-3 h-3" />
                  </div>
                  <span className={`text-[9px] font-bold ${results.hasMainAuthorQ1Q3PostPhD ? 'text-emerald-700' : 'text-red-700'}`}>
                    {results.hasMainAuthorQ1Q3PostPhD ? 'Başlıca Yazar Şartı Sağlandı' : 'En az bir adet Başlıca Yazar olmalı!'}
                  </span>
                </div>
              </div>

              <div className="border-b border-slate-50 pb-3">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Madde 2 (Ulusal Makale) Dr. Sonrası</span>
                  {results.isMin10NationalTRMet ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-slate-300" />}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-700 ${results.isMin10NationalTRMet ? 'bg-emerald-500' : 'bg-amber-400'}`} style={{ width: `${Math.min(100, (results.nationalTRDizinPostPhDPts / 10) * 100)}%` }}></div>
                  </div>
                  <span className="text-xs font-black text-slate-800 min-w-[55px] text-right">{results.nationalTRDizinPostPhDPts.toFixed(1)} <span className="text-slate-300 font-normal">/ 10</span></span>
                </div>
                <div className="flex flex-col gap-1 mt-2">
                   <div className="flex items-center gap-1.5">
                    <div className={`p-1 rounded ${results.isMin10NationalTRMet ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-50 text-slate-500'}`}>
                      <FileText className="w-3 h-3" />
                    </div>
                    <span className={`text-[9px] font-bold ${results.isMin10NationalTRMet ? 'text-emerald-700' : 'text-slate-500'}`}>
                      {results.isMin10NationalTRMet 
                        ? (results.usedFallback ? 'Denklik Kapsamında Uluslararası Yayınla Sağlandı' : 'TR Dizin Yayın Şartı Sağlandı') 
                        : 'Dr. sonrası en az 10 puanlık TR Dizin yayını gereklidir.'}
                    </span>
                   </div>
                   {isForeignOrDenklik && !results.isMin10NationalTRMet && (
                    <span className="text-[8px] text-indigo-600 pl-6 italic">
                      * Yabancı/Denklik adayı iseniz Madde 1 (a,b,c) üzerinden telafi edilebilir (Ekstra 10 Puan).
                    </span>
                   )}
                </div>
              </div>

              <div className="border-b border-slate-50 pb-3">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Madde 5 (Atıf) Dr. Sonrası</span>
                  {results.isMin5PostPhDCitationMet ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-slate-300" />}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-700 ${results.isMin5PostPhDCitationMet ? 'bg-emerald-500' : 'bg-amber-400'}`} style={{ width: `${Math.min(100, (results.postPhDCitationPoints / 5) * 100)}%` }}></div>
                  </div>
                  <span className="text-xs font-black text-slate-800 min-w-[55px] text-right">{results.postPhDCitationPoints.toFixed(1)} <span className="text-slate-300 font-normal">/ 5</span></span>
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <div className={`p-1 rounded ${results.isMin5PostPhDCitationMet ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-50 text-slate-500'}`}>
                    <Quote className="w-3 h-3" />
                  </div>
                  <span className={`text-[9px] font-bold ${results.isMin5PostPhDCitationMet ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {results.isMin5PostPhDCitationMet ? 'Dr. Sonrası Atıf Şartı Sağlandı' : 'Dr. sonrası en az 5 puanlık atıf gereklidir.'}
                  </span>
                </div>
              </div>

              <div className="border-b border-slate-50 pb-3">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Madde 8 (Toplantı) Dr. Sonrası</span>
                  {results.isMin5PostPhDMeetingMet ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-slate-300" />}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-700 ${results.isMin5PostPhDMeetingMet ? 'bg-emerald-500' : 'bg-amber-400'}`} style={{ width: `${Math.min(100, (results.postPhDMeetingPoints / 5) * 100)}%` }}></div>
                  </div>
                  <span className="text-xs font-black text-slate-800 min-w-[55px] text-right">{results.postPhDMeetingPoints.toFixed(1)} <span className="text-slate-300 font-normal">/ 5</span></span>
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <div className={`p-1 rounded ${results.isMin5PostPhDMeetingMet ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-50 text-slate-500'}`}>
                    <MessageSquare className="w-3 h-3" />
                  </div>
                  <span className={`text-[9px] font-bold ${results.isMin5PostPhDMeetingMet ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {results.isMin5PostPhDMeetingMet ? 'Dr. Sonrası Toplantı/Bildiri Şartı Sağlandı' : 'Dr. sonrası en az 5 puanlık bildiri gereklidir.'}
                  </span>
                </div>
              </div>

              <div className="border-b border-slate-50 pb-3">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Madde 9 (Eğitim-Öğretim) Asgari</span>
                  {results.isMin2TeachingMet ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-slate-300" />}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-700 ${results.isMin2TeachingMet ? 'bg-emerald-500' : 'bg-amber-400'}`} style={{ width: `${Math.min(100, (results.teachingTotalPoints / 2) * 100)}%` }}></div>
                  </div>
                  <span className="text-xs font-black text-slate-800 min-w-[55px] text-right">{results.teachingTotalPoints.toFixed(1)} <span className="text-slate-300 font-normal">/ 2</span></span>
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <div className={`p-1 rounded ${results.isMin2TeachingMet ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-50 text-slate-500'}`}>
                    <BookOpen className="w-3 h-3" />
                  </div>
                  <span className={`text-[9px] font-bold ${results.isMin2TeachingMet ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {results.isMin2TeachingMet ? 'Eğitim-Öğretim Şartı Sağlandı' : 'En az 2 puanlık eğitim faaliyeti gereklidir.'}
                  </span>
                </div>
              </div>

            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-500" /> Kategori Limitleri (Cap)
              </h3>
              <div className="space-y-4">
                <RequirementItem label="Madde 3 (Tezden Yayın)" current={results.caps.thesis} target={20} met={results.caps.thesis > 0} isCapped />
                <RequirementItem label="Madde 4 (Kitap) Toplam" current={results.caps.book} target={20} met={results.caps.book > 0} isCapped />
                <RequirementItem label="Madde 4c/d (Kitap Bölüm)" current={results.bookCDRaw} target={5} met={results.bookCDRaw > 0} isCapped />
                <RequirementItem label="Madde 5 (Atıf)" current={results.caps.citation} target={10} met={results.caps.citation > 0} isCapped />
                <RequirementItem label="Madde 8 (Toplantı/Bildiri)" current={results.caps.meeting} target={10} met={results.caps.meeting > 0} isCapped />
                <RequirementItem label="Madde 9 (Eğitim-Öğretim)" current={results.caps.teaching} target={6} met={results.caps.teaching > 0} isCapped />
                <RequirementItem label="Madde 12 (Editörlük)" current={results.caps.editorship} target={2} met={results.caps.editorship > 0} isCapped />
              </div>
            </div>
          </section>

          <section className={`p-6 rounded-2xl shadow-lg border transition-colors ${allRequirementsMet ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-800 border-slate-700 text-white'}`}>
             <div className="flex items-center gap-3 mb-4">
               {allRequirementsMet ? <CheckCircle2 className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
               <h3 className="text-xl font-black">Başvuru Durumu</h3>
             </div>
             <p className="opacity-90 text-sm mb-6 leading-relaxed">
                {allRequirementsMet 
                  ? "Tebrikler! Belirtilen asgari puan, zorunlu makale şartları (Madde 1.a ve 2.a) ve diğer tüm alt şartları sağlıyorsunuz." 
                  : "Henüz tüm doçentlik başvuru kriterleri karşılanmamıştır. Lütfen kırmızı/turuncu renkli şartları kontrol ediniz."}
             </p>
             <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/10 text-center">
                  <div className="text-[9px] uppercase font-bold opacity-70 mb-1">Alan</div>
                  <div className="text-sm font-bold truncate">Mühendislik</div>
                </div>
                <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/10 text-center">
                  <div className="text-[9px] uppercase font-bold opacity-70 mb-1">Tarih</div>
                  <div className="text-sm font-bold">{new Date().toLocaleDateString('tr-TR')}</div>
                </div>
             </div>
          </section>
        </div>
      </main>
      <footer className="max-w-6xl mx-auto px-4 mt-8 pb-10 text-center print:hidden">
        <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
          <Info className="w-3 h-3" /> Akademik verileriniz yerel olarak (localStorage) saklanır.
        </p>
      </footer>
    </div>
  );
};

const RequirementItem: React.FC<{ label: string, current: number, target: number, met: boolean, info?: string, isCapped?: boolean }> = ({ label, current, target, met, info, isCapped }) => (
  <div className="border-b border-slate-50 pb-3 last:border-0">
    <div className="flex justify-between items-center mb-1.5">
      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">{label}</span>
      {!isCapped && (met ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-slate-300" />)}
      {isCapped && current >= target && <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-bold uppercase">Limit Doldu</span>}
    </div>
    <div className="flex items-center gap-3">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden print:border print:border-slate-200">
        <div className={`h-full transition-all duration-700 ${isCapped ? 'bg-indigo-400' : met ? 'bg-emerald-500' : 'bg-amber-400'} print:bg-slate-400`} style={{ width: `${Math.min(100, (current / target) * 100)}%` }}></div>
      </div>
      <span className="text-xs font-black text-slate-800 min-w-[55px] text-right">{current.toFixed(1)} <span className="text-slate-300 font-normal">/ {target}</span></span>
    </div>
    {info && <span className="text-[9px] text-slate-400 mt-1 italic block leading-tight">{info}</span>}
  </div>
);

export default App;

