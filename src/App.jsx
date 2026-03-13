import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Sun, 
  Moon, 
  Search, 
  X,
  TrendingUp,
  Wallet,
  Target,
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Layers
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend as ChartLegend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, ChartLegend);

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Others'];

const CATEGORY_MAP = {
  Food: { icon: <Utensils size={18} />, darkColor: "#38bdf8", lightColor: "#2563eb" },
  Transport: { icon: <Car size={18} />, darkColor: "#4ade80", lightColor: "#059669" },
  Shopping: { icon: <ShoppingBag size={18} />, darkColor: "#f43f5e", lightColor: "#e11d48" },
  Bills: { icon: <Receipt size={18} />, darkColor: "#fbbf24", lightColor: "#d97706" },
  Others: { icon: <Layers size={18} />, darkColor: "#a78bfa", lightColor: "#7c3aed" }
};

const ExpenseX = () => {
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('expensex_react');
    return saved ? JSON.parse(saved) : [];
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('expensex_theme');
    return savedTheme ? savedTheme === 'dark' : true;
  });

  const [budgetLimit, setBudgetLimit] = useState(() => {
    const savedLimit = localStorage.getItem('expensex_limit');
    return savedLimit ? Number(savedLimit) : 50000;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Food'
  });

  const colors = {
    bg: isDarkMode ? 'bg-[#000000]' : 'bg-[#fcfcfc]',
    panel: isDarkMode ? 'bg-[#080808]' : 'bg-[#ffffff]',
    text: isDarkMode ? 'text-[#ffffff]' : 'text-[#1a1a1a]',
    accent: isDarkMode ? 'text-white' : 'text-black',
    border: isDarkMode ? 'border-white/10' : 'border-black/[0.1]',
    label: isDarkMode ? 'text-[#888888]' : 'text-[#555555]',
    inputBg: isDarkMode ? 'bg-white/5' : 'bg-black/[0.04]',
    budgetText: isDarkMode ? 'text-white' : 'text-blue-600',
    inputText: isDarkMode ? 'text-white' : 'text-black',
    transactionDate: isDarkMode ? 'text-[#666666]' : 'text-[#555555]',
  };

  useEffect(() => {
    localStorage.setItem('expensex_react', JSON.stringify(expenses));
    localStorage.setItem('expensex_limit', budgetLimit.toString());
    localStorage.setItem('expensex_theme', isDarkMode ? 'dark' : 'light');
  }, [expenses, budgetLimit, isDarkMode]);

  const rawFilteredByMonth = useMemo(() => {
    return expenses.filter(exp => !monthFilter || exp.date.startsWith(monthFilter));
  }, [expenses, monthFilter]);

  const totalAmount = useMemo(() => {
    return rawFilteredByMonth.reduce((sum, exp) => sum + Number(exp.amount), 0);
  }, [rawFilteredByMonth]);

  const savingsLeft = useMemo(() => budgetLimit - totalAmount, [budgetLimit, totalAmount]);

  const displayExpenses = useMemo(() => {
    return rawFilteredByMonth
      .filter((exp) => exp.title.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [rawFilteredByMonth, searchQuery]);

  const chartData = useMemo(() => {
    const totals = CATEGORIES.map(cat => {
      return rawFilteredByMonth
        .filter(exp => exp.category === cat)
        .reduce((sum, exp) => sum + Number(exp.amount), 0);
    });

    return {
      labels: CATEGORIES,
      datasets: [{
        data: totals,
        backgroundColor: CATEGORIES.map(cat => isDarkMode ? CATEGORY_MAP[cat].darkColor : CATEGORY_MAP[cat].lightColor),
        borderColor: isDarkMode ? '#080808' : '#ffffff',
        borderWidth: 2,
      }]
    };
  }, [rawFilteredByMonth, isDarkMode]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount || !formData.date) return;
    if (editingId) {
      setExpenses(expenses.map(exp => exp.id === editingId ? { ...formData, id: editingId } : exp));
    } else {
      setExpenses([...expenses, { ...formData, id: Date.now() }]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className={`h-screen w-full flex flex-col font-mono p-4 md:p-8 transition-colors duration-300 overflow-hidden ${colors.bg} ${colors.text}`}>
      <div className="max-w-6xl mx-auto w-full flex flex-col h-full gap-6 px-4 md:px-12">
        <header className="flex items-center justify-between px-1">
          <div className="flex items-center">
            <h1 className={`text-2xl font-[1000] tracking-tighter ${colors.accent} select-none uppercase`}>
              Expense<span className="text-blue-600">X</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className={`h-8 w-8 flex items-center justify-center rounded-lg border ${colors.border} ${colors.panel} transition-all hover:bg-black/5 dark:hover:bg-white/5`}
            >
              {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button 
              onClick={() => {setEditingId(null); setFormData({title: '', amount: '', date: new Date().toISOString().split('T')[0], category: 'Food'}); setIsModalOpen(true);}}
              className="h-8 flex items-center gap-1.5 px-3 bg-blue-600 text-white font-black rounded-lg hover:bg-blue-700 transition-all text-[11px] uppercase tracking-widest shadow-sm"
            >
              <Plus size={14} strokeWidth={3} />
              <span>Add</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <StatCard label="Total Spent" val={`₹${totalAmount.toLocaleString()}`} color="text-blue-600" colors={colors} icon={<TrendingUp size={18}/>} />
          <div className={`flex flex-col p-5 rounded-xl border ${colors.border} ${colors.panel} shadow-sm`}>
            <div className="flex justify-between items-center mb-1">
              <span className={`text-[11px] font-black uppercase tracking-widest ${colors.label}`}>Monthly Limit</span>
              <Target size={16} className="text-blue-500" />
            </div>
            <input 
              type="number" 
              value={budgetLimit}
              onChange={(e) => setBudgetLimit(Number(e.target.value))}
              className={`bg-transparent text-2xl font-black tracking-tighter outline-none ${colors.budgetText} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
            />
          </div>
          <StatCard 
            label={savingsLeft >= 0 ? "Balance" : "Due"} 
            val={`₹${Math.abs(savingsLeft).toLocaleString()}`} 
            color={savingsLeft >= 0 ? "text-emerald-500" : "text-rose-500"} 
            colors={colors} 
            icon={<Wallet size={18}/>} 
          />
          <div className={`flex items-center px-6 rounded-xl border ${colors.border} ${colors.panel} shadow-sm`}>
            <Search size={18} className="text-gray-400 mr-3" />
            <input 
              type="text" 
              placeholder="SEARCH..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full bg-transparent py-3 text-[12px] font-bold uppercase tracking-widest outline-none ${colors.inputText}`}
            />
          </div>
        </div>

        <main className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className={`p-7 rounded-[2rem] border ${colors.border} ${colors.panel} md:col-span-2 flex flex-col h-full overflow-hidden shadow-sm`}>
            <p className="text-[12px] font-black uppercase tracking-[0.3em] mb-8 text-gray-400">Spending Overview</p>
            <div className="flex-1 flex items-center justify-center max-h-[250px]">
              {rawFilteredByMonth.length > 0 ? (
                <Doughnut data={chartData} options={{ cutout: '82%', maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
              ) : (
                <div className="text-gray-400 text-[11px] font-black uppercase tracking-widest italic text-center opacity-40">No entries yet</div>
              )}
            </div>
            <div className="mt-8 grid grid-cols-2 gap-y-4 gap-x-6">
              {CATEGORIES.map((cat) => (
                <div key={cat} className="flex items-center gap-3 text-[11px] font-black uppercase tracking-widest">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: isDarkMode ? CATEGORY_MAP[cat].darkColor : CATEGORY_MAP[cat].lightColor }}></div>
                  <span className="opacity-70">{cat}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`rounded-[2rem] border ${colors.border} ${colors.panel} md:col-span-3 flex flex-col h-full overflow-hidden shadow-sm`}>
            <div className="p-7 pb-2 flex justify-between items-center">
              <p className="text-[12px] font-black uppercase tracking-[0.3em] text-gray-400">Recent Transactions</p>
              <input 
                type="month" 
                value={monthFilter} 
                onChange={(e) => setMonthFilter(e.target.value)} 
                className={`bg-transparent text-[11px] font-black uppercase outline-none cursor-pointer hover:text-blue-600 transition-colors ${colors.inputText} [&::-webkit-calendar-picker-indicator]:cursor-pointer ${isDarkMode ? '[&::-webkit-calendar-picker-indicator]:invert' : '[&::-webkit-calendar-picker-indicator]:opacity-50'}`} 
              />
            </div>
            
            <div className={`flex-1 overflow-y-auto p-7 pt-2 space-y-1.5 [&::-webkit-scrollbar]:w-[5px] ${isDarkMode ? '[&::-webkit-scrollbar-thumb]:bg-white/10' : '[&::-webkit-scrollbar-thumb]:bg-black/10'} [&::-webkit-scrollbar-thumb]:rounded-full`}>
              {displayExpenses.map((exp) => (
                <div key={exp.id} onClick={() => {setEditingId(exp.id); setFormData({title: exp.title, amount: exp.amount, date: exp.date, category: exp.category}); setIsModalOpen(true);}} className={`group flex items-center justify-between p-3.5 rounded-xl border border-transparent ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/[0.03]'} cursor-pointer transition-all`}>
                  <div className="flex items-center gap-5">
                    <div className="w-10 h-10 rounded-xl border border-transparent flex items-center justify-center text-gray-400 group-hover:text-blue-500 transition-colors bg-black/[0.02] dark:bg-white/[0.02]">
                      {CATEGORY_MAP[exp.category].icon}
                    </div>
                    <div>
                      <h4 className="font-black text-[13px] uppercase tracking-widest leading-none mb-1">{exp.title}</h4>
                      <p className={`text-[11px] font-black uppercase tracking-tight ${colors.transactionDate}`}>{exp.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-5">
                    <span className="font-black text-[16px] tracking-tighter">₹{Number(exp.amount).toLocaleString()}</span>
                    <button onClick={(e) => {e.stopPropagation(); setExpenses(expenses.filter(x => x.id !== exp.id))}} className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-rose-500 transition-all"><Trash2 size={18} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className={`w-full max-w-[340px] p-8 rounded-[2rem] border ${colors.border} ${colors.panel} shadow-2xl`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-blue-600 opacity-80">{editingId ? 'Edit' : 'Add'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors"><X size={18}/></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Title</p>
                <input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className={`w-full px-4 py-2.5 text-[12px] font-bold rounded-lg border ${colors.border} ${colors.inputBg} outline-none focus:border-blue-600 uppercase ${colors.inputText}`} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Amount</p>
                  <input type="number" required value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} className={`w-full px-4 py-2.5 text-[12px] font-black rounded-lg border ${colors.border} ${colors.inputBg} outline-none focus:border-blue-600 ${colors.inputText} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`} />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Date</p>
                  <input type="date" required value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className={`w-full px-4 py-2.5 text-[11px] font-black rounded-lg border ${colors.border} ${colors.inputBg} outline-none focus:border-blue-600 ${colors.inputText} [&::-webkit-calendar-picker-indicator]:cursor-pointer ${isDarkMode ? '[&::-webkit-calendar-picker-indicator]:invert' : '[&::-webkit-calendar-picker-indicator]:opacity-50'}`} />
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Category</p>
                <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className={`w-full px-4 py-2.5 text-[11px] font-black rounded-lg border ${colors.border} ${colors.inputBg} outline-none focus:border-blue-600 uppercase ${colors.inputText}`}>
                  {CATEGORIES.map(cat => <option key={cat} value={cat} className="bg-white dark:bg-black">{cat}</option>)}
                </select>
              </div>
              <div className="flex justify-center pt-4">
                <button type="submit" className="px-10 py-2.5 bg-blue-600 text-white text-[12px] font-black rounded-full uppercase tracking-[0.2em] hover:bg-blue-700 transition-all">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ label, val, color, colors, icon }) => (
  <div className={`flex flex-col p-5 rounded-xl border ${colors.border} ${colors.panel} shadow-sm transition-all`}>
    <div className="flex justify-between items-center mb-1">
      <span className={`text-[11px] font-black uppercase tracking-widest ${colors.label}`}>{label}</span>
      <span className="text-gray-400">{icon}</span>
    </div>
    <span className={`text-2xl font-black tracking-tighter ${color}`}>{val}</span>
  </div>
);

export default ExpenseX;