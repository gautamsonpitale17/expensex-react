import React, { useState, useEffect, useMemo } from 'react';

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Others'];

const CATEGORY_ICONS = {
  Food: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v11M11 13v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7",
  Transport: "M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-1.1 0-2 .9-2 2v7c0 1.1.9 2 2 2h10M14 17H9M7 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  Shopping: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0",
  Bills: "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1ZM16 8h-6M16 12h-6M8 12h.01M8 8h.01",
  Others: "m12.83 2.18a2 2 0 0 0-1.66 0L2.1 6.27a2 2 0 0 0 0 3.46l9.07 4.09a2 2 0 0 0 1.66 0l9.07-4.09a2 2 0 0 0 0-3.46Zm-10.73 12.55 9.07 4.09a2 2 0 0 0 1.66 0l9.07-4.09M2.1 10.5l9.07 4.09a2 2 0 0 0 1.66 0l9.07-4.09"
};

const CATEGORY_COLORS = {
  Food: "sky-400",
  Transport: "emerald-400",
  Shopping: "rose-400",
  Bills: "amber-400",
  Others: "violet-400"
};

const ExpenseX = () => {
  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem('expensex_data');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [isDarkMode, setIsDarkMode] = useState(true);
  const [budgetLimit, setBudgetLimit] = useState(50000);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [monthFilter, setMonthFilter] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const [formData, setFormData] = useState({
    title: '', amount: '', date: new Date().toISOString().split('T')[0], category: 'Food'
  });

  useEffect(() => {
    localStorage.setItem('expensex_data', JSON.stringify(expenses));
  }, [expenses]);

  const rawFilteredByMonth = useMemo(() => {
    return expenses.filter(exp => !monthFilter || (exp.date && exp.date.startsWith(monthFilter)));
  }, [expenses, monthFilter]);

  const totalAmount = useMemo(() => {
    return rawFilteredByMonth.reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
  }, [rawFilteredByMonth]);

  const displayExpenses = useMemo(() => {
    return rawFilteredByMonth
      .filter((exp) => exp.title.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [rawFilteredByMonth, searchQuery]);

  const chartSegments = useMemo(() => {
    let cumulativePercent = 0;
    return CATEGORIES.map((cat, index) => {
      const amount = rawFilteredByMonth
        .filter(exp => exp.category === cat)
        .reduce((sum, exp) => sum + Number(exp.amount || 0), 0);
      const percentage = totalAmount > 0 ? (amount / totalAmount) : 0;
      const start = cumulativePercent;
      cumulativePercent += (percentage * 100);
      return { 
        id: index,
        label: cat,
        amount,
        percentage: percentage * 100, 
        start, 
        colorClass: CATEGORY_COLORS[cat]
      };
    });
  }, [rawFilteredByMonth, totalAmount]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;
    if (editingId) {
      setExpenses(expenses.map(exp => exp.id === editingId ? { ...formData, id: editingId } : exp));
    } else {
      setExpenses([...expenses, { ...formData, id: Date.now() }]);
    }
    setIsModalOpen(false);
    setEditingId(null);
  };

  const theme = {
    bg: isDarkMode ? 'bg-black text-white' : 'bg-zinc-50 text-zinc-900',
    panel: isDarkMode ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-zinc-200',
    input: isDarkMode ? 'bg-white/5 border-zinc-900 text-white' : 'bg-black/[0.04] border-zinc-200 text-black',
  };

  return (
    <div className={`h-screen w-full flex flex-col font-mono p-4 md:p-8 transition-colors duration-500 overflow-hidden ${theme.bg}`}>
      <div className="max-w-6xl mx-auto w-full flex flex-col h-full gap-6">
        <header className="flex items-center justify-between px-4">
          <h1 className="text-2xl font-black tracking-tighter uppercase">Expense<span className="text-blue-600">X</span></h1>
          <div className="flex items-center gap-3">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className={`h-10 w-10 flex items-center justify-center rounded-xl border transition-all ${theme.panel}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {isDarkMode ? <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.364l-.707-.707M15 12a3 3 0 11-6 0 3 3 0 016 0z" /> : <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />}
              </svg>
            </button>
            <button onClick={() => {setEditingId(null); setFormData({title: '', amount: '', date: new Date().toISOString().split('T')[0], category: 'Food'}); setIsModalOpen(true);}} className="h-10 flex items-center gap-2 px-5 bg-blue-600 text-white font-black rounded-xl hover:scale-105 transition-transform text-[11px] uppercase tracking-widest shadow-lg shadow-blue-600/20">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
              <span>Add</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 px-4">
          <StatCard label="Spent" val={`₹${totalAmount.toLocaleString()}`} color="text-blue-600" theme={theme} path="M23 6l-9.5 9.5-5-5L1 18" />
          <div className={`flex flex-col p-5 rounded-2xl border ${theme.panel}`}>
            <span className="text-[10px] font-black uppercase tracking-widest mb-1 text-zinc-500">Limit</span>
            <input type="number" value={budgetLimit} onChange={(e) => setBudgetLimit(Number(e.target.value))} className="bg-transparent text-2xl font-black tracking-tighter outline-none w-full" />
          </div>
          <StatCard label={budgetLimit - totalAmount >= 0 ? "Balance" : "Over"} val={`₹${Math.abs(budgetLimit - totalAmount).toLocaleString()}`} color={budgetLimit - totalAmount >= 0 ? "text-emerald-500" : "text-rose-500"} theme={theme} path="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
          <div className={`flex items-center px-6 rounded-2xl border ${theme.panel}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-500 mr-3"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            <input type="text" placeholder="SEARCH..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-transparent py-3 text-[12px] font-bold uppercase outline-none" />
          </div>
        </div>

        <main className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-5 gap-6 px-4 mb-4">
          <div className={`p-8 rounded-[2.5rem] border md:col-span-2 flex flex-col h-full ${theme.panel}`}>
            <p className="text-[12px] font-black uppercase tracking-[0.3em] mb-8 text-zinc-500 text-center">Chart</p>
            <div className="flex-1 flex flex-col items-center justify-center">
              {totalAmount > 0 ? (
                <div className="relative h-48 w-48">
                  <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                    <circle cx="18" cy="18" r="15.9155" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-500/10" />
                    {chartSegments.map((seg) => (
                      <circle 
                        key={seg.id} cx="18" cy="18" r="15.9155" fill="none" 
                        strokeLinecap="round"
                        className={`transition-all duration-300 cursor-pointer stroke-${seg.colorClass} ${hoveredIndex === seg.id ? 'stroke-[4.5]' : 'stroke-[3]'}`}
                        strokeDasharray={`${seg.percentage} 100`} strokeDashoffset={`-${seg.start}`} 
                        onMouseEnter={() => setHoveredIndex(seg.id)} onMouseLeave={() => setHoveredIndex(null)}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[9px] font-black uppercase text-zinc-500 mb-1">{hoveredIndex !== null ? chartSegments[hoveredIndex].label : 'Total'}</span>
                    <span className="text-xl font-black tracking-tighter">₹{hoveredIndex !== null ? chartSegments[hoveredIndex].amount.toLocaleString() : totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              ) : <div className="h-48 w-48 rounded-full border-2 border-dashed border-zinc-800 flex items-center justify-center text-[10px] uppercase font-black text-zinc-700">No Data</div>}
              
              <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-3">
                {CATEGORIES.map((cat, idx) => (
                  <div key={cat} onMouseEnter={() => setHoveredIndex(idx)} onMouseLeave={() => setHoveredIndex(null)} className={`flex items-center gap-3 transition-opacity duration-300 ${hoveredIndex !== null && hoveredIndex !== idx ? 'opacity-20' : 'opacity-100'}`}>
                    <div className={`h-3 w-3 rounded-full bg-${CATEGORY_COLORS[cat]} shadow-[0_0_10px_rgba(0,0,0,0.2)]`} />
                    <span className="text-[10px] font-black uppercase tracking-widest">{cat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={`rounded-[2.5rem] border md:col-span-3 flex flex-col h-full overflow-hidden ${theme.panel}`}>
            <div className="p-8 pb-4 flex justify-between items-center">
              <p className="text-[12px] font-black uppercase tracking-[0.3em] text-zinc-500">History</p>
              <input type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className={`bg-transparent text-[11px] font-black uppercase outline-none ${isDarkMode ? 'invert' : ''}`} />
            </div>
            <div className="flex-1 overflow-y-auto p-8 pt-0 space-y-2">
              {displayExpenses.map((exp) => (
                <div key={exp.id} onClick={() => {setEditingId(exp.id); setFormData(exp); setIsModalOpen(true);}} className={`group flex items-center justify-between p-4 rounded-2xl border border-transparent hover:border-blue-600/20 ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'} cursor-pointer transition-all`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-zinc-500/10 text-${CATEGORY_COLORS[exp.category]}`}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={CATEGORY_ICONS[exp.category]} /></svg>
                    </div>
                    <div>
                      <h4 className="font-black text-[14px] uppercase tracking-widest leading-none mb-1">{exp.title}</h4>
                      <p className="text-[10px] font-black uppercase text-zinc-500">{exp.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-black text-lg tracking-tighter">₹{Number(exp.amount).toLocaleString()}</span>
                    <button onClick={(e) => {e.stopPropagation(); setExpenses(expenses.filter(x => x.id !== exp.id))}} className="opacity-0 group-hover:opacity-100 p-2 text-zinc-500 hover:text-rose-500 transition-all">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className={`w-full max-w-sm p-10 rounded-[3rem] border shadow-2xl ${theme.panel}`}>
            <form onSubmit={handleSave} className="space-y-5">
              <InputField label="Description" type="text" value={formData.title} onChange={(v) => setFormData({...formData, title: v})} theme={theme} />
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Amount" type="number" value={formData.amount} onChange={(v) => setFormData({...formData, amount: v})} theme={theme} />
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Category</p>
                  <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className={`w-full px-4 py-3 text-[11px] font-black rounded-xl border outline-none focus:border-blue-600 uppercase ${theme.input}`}>
                    {CATEGORIES.map(cat => <option key={cat} value={cat} className="bg-zinc-900 text-white">{cat}</option>)}
                  </select>
                </div>
              </div>
              <InputField label="Date" type="date" value={formData.date} onChange={(v) => setFormData({...formData, date: v})} theme={theme} isDarkMode={isDarkMode} />
              <button type="submit" className="w-full py-4 bg-blue-600 text-white text-[12px] font-black rounded-full uppercase tracking-widest mt-4 hover:brightness-110 transition-all">Save Entry</button>
              <button type="button" onClick={() => setIsModalOpen(false)} className="w-full py-2 text-[10px] font-black text-zinc-500 uppercase">Cancel</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ label, val, color, theme, path }) => (
  <div className={`flex flex-col p-5 rounded-2xl border ${theme.panel}`}>
    <div className="flex justify-between items-center mb-1">
      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{label}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={path} /></svg>
    </div>
    <span className={`text-2xl font-black tracking-tighter ${color}`}>{val}</span>
  </div>
);

const InputField = ({ label, type, value, onChange, theme, isDarkMode }) => (
  <div className="space-y-2">
    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">{label}</p>
    <input type={type} required value={value} onChange={(e) => onChange(e.target.value)} className={`w-full px-4 py-3 text-[12px] font-black rounded-xl border outline-none focus:border-blue-600 uppercase transition-all ${theme.input} ${type === 'date' && isDarkMode ? '[&::-webkit-calendar-picker-indicator]:invert' : ''}`} />
  </div>
);

export default ExpenseX;