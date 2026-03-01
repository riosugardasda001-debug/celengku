import { useState, useEffect, ChangeEvent } from 'react';
import { LayoutDashboard, Target, List, PieChart, Bell, Settings, Plus, MoreVertical, Calendar, Wallet, TrendingUp, TrendingDown, ShoppingBag, Receipt, Coffee, ShoppingCart, Ticket, Rocket, Info, CheckCircle, ChevronRight, Search, PiggyBank, Landmark, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from "@google/genai";
import { Profile, Goal, Transaction } from './types';

// --- Components ---

const Navbar = ({ activeTab, setActiveTab, onProfileClick }: { activeTab: string, setActiveTab: (tab: string) => void, onProfileClick: () => void }) => (
  <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 md:px-40 py-3 sticky top-0 z-50">
    <div className="flex items-center gap-3 text-primary">
      <div className="size-8 flex items-center justify-center bg-primary/10 rounded-lg">
        <PiggyBank className="size-5 text-primary" />
      </div>
      <h2 className="text-slate-900 text-xl font-bold leading-tight tracking-tight">Celengku</h2>
    </div>
    <div className="flex flex-1 justify-end gap-4 md:gap-8">
      <div className="hidden md:flex items-center gap-9">
        {['Dashboard', 'Goals', 'Transactions', 'Analysis'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-sm font-medium transition-colors pb-1 border-b-2 ${
              activeTab === tab ? 'text-primary border-primary font-bold' : 'text-slate-600 border-transparent hover:text-primary'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button className="flex items-center justify-center rounded-lg h-10 w-10 bg-slate-100 text-slate-600 hover:bg-primary/10 hover:text-primary transition-colors">
          <Bell className="size-5" />
        </button>
        <button 
          onClick={onProfileClick}
          className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border-2 border-primary/20 hover:border-primary transition-all cursor-pointer" 
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100")' }} 
        />
      </div>
    </div>
  </header>
);

const MobileNav = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (tab: string) => void }) => (
  <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 md:hidden z-50">
    <div className="flex justify-around items-center h-16">
      {[
        { name: 'Dashboard', icon: LayoutDashboard },
        { name: 'Goals', icon: Target },
        { name: 'Transactions', icon: List },
        { name: 'Analysis', icon: PieChart },
      ].map((tab) => (
        <button
          key={tab.name}
          onClick={() => setActiveTab(tab.name)}
          className={`flex flex-col items-center gap-1 ${activeTab === tab.name ? 'text-primary' : 'text-slate-400'}`}
        >
          <tab.icon className="size-5" />
          <span className="text-[10px]">{tab.name}</span>
        </button>
      ))}
    </div>
  </div>
);

const Dashboard = ({ profile, goals, transactions, onDeleteGoal, onDeleteTransaction }: { 
  profile: Profile | null, 
  goals: Goal[], 
  transactions: Transaction[],
  onDeleteGoal: (id: number) => void,
  onDeleteTransaction: (id: number) => void
}) => {
  if (!profile) return null;

  const otherIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);
    
  const otherExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalDailyTarget = goals.reduce((acc, g) => acc + (g.daily_target || 0), 0);
  const today = new Date();
  const dayOfMonth = today.getDate();
  
  // Formula: (profile.current_savings + profile.monthly_income - profile.fixed_expenses + otherIncome - otherExpenses) - (totalDailyTarget * dayOfMonth)
  const walletBalance = profile.current_savings + profile.monthly_income - profile.fixed_expenses + otherIncome - otherExpenses - (totalDailyTarget * dayOfMonth);

  const getWalletInfo = (balance: number) => {
    if (balance < 1000000) return { status: 'Kamu Menuju Miskin, HATI-HATI', color: 'text-rose-600 bg-rose-100' };
    if (balance <= 5000000) return { status: 'Sisa Uang Aman', color: 'text-primary bg-primary/20' };
    return { status: 'Sisa Uang Melimpah', color: 'text-emerald-600 bg-emerald-100' };
  };

  const walletInfo = getWalletInfo(walletBalance);

  return (
    <div className="flex flex-col gap-8">
      <section className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {[
          { label: 'Penghasilan Bulanan', value: profile.monthly_income, icon: Wallet, color: 'bg-green-100 text-green-600' },
          { label: 'Pengeluaran Tetap', value: profile.fixed_expenses, icon: Receipt, color: 'bg-red-100 text-red-600' },
          { label: 'Penghasilan Lainnya', value: otherIncome, icon: Plus, color: 'bg-purple-100 text-purple-600' },
          { label: 'Pengeluaran Lainnya', value: otherExpenses, icon: ShoppingBag, color: 'bg-orange-100 text-orange-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className={`size-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                <stat.icon className="size-4" />
              </div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
            </div>
            <p className="text-lg font-bold text-slate-900">Rp {stat.value.toLocaleString('id-ID')}</p>
          </div>
        ))}
      </section>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-start gap-3">
        <Info className="size-5 text-blue-500 mt-0.5" />
        <p className="text-xs text-blue-700 leading-relaxed">
          <strong>Sistem Cerdas:</strong> Target menabungmu otomatis menyesuaikan setiap hari berdasarkan aktivitas pengeluaranmu hari ini.
        </p>
      </div>

      <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 p-6 border border-primary/20 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">The Wallet</p>
            <h1 className="text-3xl font-bold text-slate-900">Rp {walletBalance.toLocaleString('id-ID')}</h1>
            <div className="flex items-center gap-2 mt-2">
              <CheckCircle className={`size-4 ${walletBalance < 1000000 ? 'text-rose-500' : walletBalance > 5000000 ? 'text-emerald-500' : 'text-primary'}`} />
              <p className={`${walletBalance < 1000000 ? 'text-rose-600' : walletBalance > 5000000 ? 'text-emerald-600' : 'text-primary'} text-sm font-semibold`}>
                {walletInfo.status} <span className={`ml-1 px-1.5 py-0.5 ${walletInfo.color} text-[10px] rounded-md`}>LIVE</span>
              </p>
            </div>
            <p className="text-slate-500 text-[10px] mt-1">(Tabungan + Income - Fixed Exp + Income Lainnya - Exp Lainnya - (Target Harian x Hari {dayOfMonth}))</p>
          </div>
          <button className="h-10 px-4 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-all">
            Lihat Detail
          </button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">The Goals</h2>
          <button className="text-primary text-sm font-bold flex items-center gap-1">
            <span>Lihat Semua</span>
            <ChevronRight className="size-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {goals.slice(0, 2).map((goal) => (
            <div key={goal.id} className="group relative flex flex-col gap-4 rounded-xl bg-white p-4 shadow-sm border border-slate-100 transition-all hover:shadow-md">
              <div className="relative h-40 w-full overflow-hidden rounded-lg">
                <img src={goal.image_url} alt={goal.name} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500" />
                <div className="absolute inset-0 bg-black/10" />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md rounded-lg px-2 py-1 flex items-center gap-1">
                  <TrendingUp className="size-3 text-primary font-bold" />
                  <span className="text-[11px] font-bold text-slate-800">Rp 25.000 hari ini</span>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{goal.name}</h3>
                    <p className="text-slate-500 text-xs mt-1">Sisa Target: Rp {(goal.target_amount - goal.current_amount).toLocaleString('id-ID')}</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => onDeleteGoal(goal.id)}
                      className="flex size-9 items-center justify-center rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all"
                      title="Hapus Target"
                    >
                      <Trash2 className="size-5" />
                    </button>
                    <button className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all">
                      <CheckCircle className="size-5" />
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-medium text-slate-500">
                    <span>Progress Menabung</span>
                    <span className="text-primary">{Math.round((goal.current_amount / goal.target_amount) * 100)}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${(goal.current_amount / goal.target_amount) * 100}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4 pb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Aktivitas Terakhir</h2>
          <span className="text-xs font-medium text-slate-500">Terbaru</span>
        </div>
        <div className="flex flex-col gap-1 rounded-xl bg-white shadow-sm border border-slate-100 overflow-hidden">
          {transactions.slice(0, 3).map((tx) => (
            <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
              <div className="flex items-center gap-3">
                <div className={`size-10 rounded-full flex items-center justify-center ${tx.type === 'income' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {tx.category === 'Routine' ? <Receipt className="size-5" /> : tx.category === 'Impulsive' ? <ShoppingBag className="size-5" /> : <Plus className="size-5" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{tx.description}</p>
                  <p className="text-[11px] text-slate-500">{tx.date} • <span className="font-medium">{tx.category}</span></p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-sm font-bold ${tx.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {tx.type === 'income' ? '+' : '-'}Rp {tx.amount.toLocaleString('id-ID')}
                  </span>
                  {tx.goal_impact && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${tx.goal_impact.includes('Mundur') ? 'text-orange-600 bg-orange-50' : 'text-primary bg-green-50'}`}>
                      {tx.goal_impact}
                    </span>
                  )}
                </div>
                <button 
                  onClick={() => onDeleteTransaction(tx.id)}
                  className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                  title="Hapus Transaksi"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const Goals = ({ goals, onAddGoal, onEditGoal, onDeleteGoal }: { goals: Goal[], onAddGoal: () => void, onEditGoal: (goal: Goal) => void, onDeleteGoal: (id: number) => void }) => {
  const totalDailyTarget = goals.reduce((acc, goal) => acc + (goal.daily_target || 0), 0);
  const [activeMenu, setActiveMenu] = useState<number | null>(null);

  return (
    <div className="flex flex-1 flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Target Menabung</h1>
          <p className="text-slate-500 mt-1">Kelola impianmu satu langkah setiap hari.</p>
        </div>
        <button 
          onClick={onAddGoal}
          className="bg-primary text-white flex items-center gap-2 px-4 py-2 rounded-lg font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
        >
          <Plus className="size-5" />
          <span className="hidden md:inline">Baru</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((goal) => (
          <div key={goal.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100 flex flex-col relative">
            <div className="relative h-48 w-full bg-slate-200 overflow-hidden">
              <img className="w-full h-full object-cover" src={goal.image_url} alt={goal.name} />
              {goal.priority > 0 && (
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                  <p className="text-[10px] font-bold text-primary uppercase tracking-wider">Prioritas Utama</p>
                </div>
              )}
            </div>
            <div className="p-5 flex flex-col flex-1">
              <div className="flex justify-between items-start mb-1 relative">
                <h3 className="text-lg font-bold text-slate-900">{goal.name}</h3>
                <div className="relative">
                  <button 
                    onClick={() => setActiveMenu(activeMenu === goal.id ? null : goal.id)}
                    className="text-slate-400 hover:text-slate-600 p-1"
                  >
                    <MoreVertical className="size-5" />
                  </button>
                  <AnimatePresence>
                    {activeMenu === goal.id && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setActiveMenu(null)} />
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -10 }}
                          className="absolute right-0 top-full mt-2 w-32 bg-white rounded-xl shadow-xl border border-slate-100 z-20 overflow-hidden"
                        >
                          <button 
                            onClick={() => { onEditGoal(goal); setActiveMenu(null); }}
                            className="w-full px-4 py-2 text-left text-sm font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                          >
                            <Settings className="size-4" />
                            Edit
                          </button>
                          <button 
                            onClick={(e) => { 
                              e.stopPropagation();
                              onDeleteGoal(goal.id); 
                              setActiveMenu(null); 
                            }}
                            className="w-full px-4 py-2 text-left text-sm font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                          >
                            <Trash2 className="size-4" />
                            Hapus
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <p className="text-xs text-slate-500 mb-4 flex items-center gap-1">
                <Calendar className="size-3" />
                Target Selesai: {new Date(goal.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-slate-700">Rp {goal.current_amount.toLocaleString('id-ID')} / Rp {goal.target_amount.toLocaleString('id-ID')}</span>
                  <span className="font-bold text-primary">{Math.round((goal.current_amount / goal.target_amount) * 100)}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${(goal.current_amount / goal.target_amount) * 100}%` }}></div>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <Wallet className="size-4 text-primary" />
                  Target harian: <span className="text-primary font-bold">Rp {(goal.daily_target || 0).toLocaleString('id-ID')} / hari</span>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="size-12 flex items-center justify-center bg-primary/10 rounded-full">
            <TrendingUp className="size-6 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Total Target Menabung Harian</h3>
            <p className="text-sm text-slate-500">Jumlah akumulasi dari semua target impianmu</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase text-slate-400 font-bold tracking-widest mb-1">Total Per Hari</p>
          <p className="text-3xl font-bold text-primary">Rp {totalDailyTarget.toLocaleString('id-ID')}</p>
        </div>
      </div>
    </div>
  );
};

const Transactions = ({ transactions, onAddExpense, onAddIncome, onDeleteTransaction }: { transactions: Transaction[], onAddExpense: () => void, onAddIncome: () => void, onDeleteTransaction: (id: number) => void }) => (
  <div className="flex flex-1 flex-col gap-8">
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div>
        <h1 className="text-slate-900 text-3xl font-bold leading-tight tracking-tight">Transactions</h1>
        <p className="text-slate-500 mt-1">Manage your cash flow and track goals.</p>
      </div>
      <div className="flex gap-4">
        <button 
          onClick={onAddIncome}
          className="flex-1 md:flex-none flex items-center justify-center gap-2 rounded-xl h-14 px-8 bg-primary text-white text-base font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
        >
          <Plus className="size-5" />
          <span>Pemasukan</span>
        </button>
        <button 
          onClick={onAddExpense}
          className="flex-1 md:flex-none flex items-center justify-center gap-2 rounded-xl h-14 px-8 bg-rose-500 text-white text-base font-bold shadow-lg shadow-rose-500/20 hover:scale-[1.02] transition-transform"
        >
          <TrendingDown className="size-5" />
          <span>Pengeluaran</span>
        </button>
      </div>
    </div>

    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {['All Time', 'This Month', 'Income', 'Expenses', 'Category'].map((filter, i) => (
        <button
          key={i}
          className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap border ${
            i === 0 ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200'
          }`}
        >
          {filter}
        </button>
      ))}
    </div>

    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800">Transaction History</h3>
        <button className="text-primary text-sm font-semibold hover:underline">Export CSV</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50">
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Description</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Amount</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Goal Impact</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">{tx.date}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className={`size-8 rounded-lg flex items-center justify-center ${tx.type === 'income' ? 'bg-primary/10 text-primary' : 'bg-rose-100 text-rose-500'}`}>
                      {tx.type === 'income' ? <Plus className="size-4" /> : <TrendingDown className="size-4" />}
                    </div>
                    <span className="text-sm font-bold text-slate-900">{tx.description}</span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    tx.category === 'Routine' ? 'bg-blue-100 text-blue-600' :
                    tx.category === 'Impulsive' ? 'bg-amber-100 text-amber-600' : 'bg-purple-100 text-purple-600'
                  }`}>
                    {tx.category}
                  </span>
                </td>
                <td className={`px-6 py-4 whitespace-nowrap text-right text-sm font-bold ${tx.type === 'income' ? 'text-primary' : 'text-rose-500'}`}>
                  {tx.type === 'income' ? '+' : '-'} Rp {tx.amount.toLocaleString('id-ID')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className={`flex items-center gap-1.5 text-xs font-bold ${tx.goal_impact?.includes('Faster') || tx.goal_impact?.includes('Maju') ? 'text-primary' : tx.goal_impact?.includes('Delayed') || tx.goal_impact?.includes('Mundur') ? 'text-rose-500' : 'text-slate-400'}`}>
                    {tx.goal_impact?.includes('Faster') || tx.goal_impact?.includes('Maju') ? <TrendingUp className="size-3" /> : tx.goal_impact?.includes('Delayed') || tx.goal_impact?.includes('Mundur') ? <TrendingDown className="size-3" /> : null}
                    {tx.goal_impact || 'Neutral'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <button 
                    onClick={(e) => { 
                      e.stopPropagation();
                      onDeleteTransaction(tx.id); 
                    }}
                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors flex items-center justify-center mx-auto"
                    title="Hapus Transaksi"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
        <p className="text-xs text-slate-500 font-medium">Showing {transactions.length} of {transactions.length} transactions</p>
        <div className="flex gap-2">
          <button className="p-1 rounded border border-slate-200 bg-white text-slate-400 hover:text-slate-600 disabled:opacity-50" disabled>
            <ChevronRight className="size-4 rotate-180" />
          </button>
          <button className="p-1 rounded border border-slate-200 bg-white text-slate-400 hover:text-slate-600 disabled:opacity-50" disabled>
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <p className="text-sm font-semibold text-slate-500 mb-2">Monthly Inflow</p>
        <p className="text-3xl font-black text-primary">
          Rp {transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0).toLocaleString('id-ID')}
        </p>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <p className="text-sm font-semibold text-slate-500 mb-2">Monthly Outflow</p>
        <p className="text-3xl font-black text-rose-500">
          Rp {transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0).toLocaleString('id-ID')}
        </p>
      </div>
    </div>
  </div>
);

const Analysis = ({ profile, goals, transactions }: { profile: Profile | null, goals: Goal[], transactions: Transaction[] }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisData, setAnalysisData] = useState<any>(null);

  const handleAnalyze = async () => {
    if (!profile) return;
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `
        Analisis data keuangan berikut dan berikan laporan dalam format JSON:
        Profile: ${JSON.stringify(profile)}
        Goals: ${JSON.stringify(goals)}
        Transactions: ${JSON.stringify(transactions)}

        Berikan analisis yang jujur, sedikit sarkas jika boros, tapi tetap edukatif.
        Gunakan bahasa Indonesia yang santai (gaul).
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              healthScore: { type: Type.NUMBER },
              healthLabel: { type: Type.STRING },
              healthDescription: { type: Type.STRING },
              ratioNeeds: { type: Type.NUMBER },
              ratioSavings: { type: Type.NUMBER },
              ratioWants: { type: Type.NUMBER },
              ratioInsight: { type: Type.STRING },
              projectionConsistent: { type: Type.STRING },
              projectionBocor: { type: Type.STRING },
              deadlineEvaluasi: { type: Type.NUMBER },
              topBoros: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.STRING },
                    rank: { type: Type.STRING },
                    category: { type: Type.STRING, description: "One of: coffee, shopping, ticket" }
                  }
                }
              }
            },
            required: ["healthScore", "healthLabel", "healthDescription", "ratioNeeds", "ratioSavings", "ratioWants", "ratioInsight", "projectionConsistent", "projectionBocor", "deadlineEvaluasi", "topBoros"]
          }
        }
      });

      const data = JSON.parse(response.text);
      setAnalysisData(data);
    } catch (err) {
      console.error("Analysis failed", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!analysisData) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
        <div className="size-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 animate-bounce">
          <Sparkles className="size-10 text-primary" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Siap Menerima Kenyataan?</h2>
        <p className="text-slate-500 max-w-md mb-8">
          Klik tombol di bawah untuk menganalisis kondisi keuanganmu. AI kami akan memberikan insight tajam (dan mungkin sedikit pedas) tentang kebiasaan jajanmu.
        </p>
        <button 
          onClick={handleAnalyze}
          className="flex items-center gap-3 px-8 py-4 bg-primary text-white font-bold rounded-2xl shadow-xl shadow-primary/20 hover:scale-105 transition-all active:scale-95"
        >
          <Sparkles className="size-5" />
          <span>Analisis Sekarang</span>
        </button>
      </div>
    );
  }

  if (isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
        <Loader2 className="size-16 text-primary animate-spin mb-6" />
        <h2 className="text-xl font-bold text-slate-900">Sedang Menghitung Dosa Keuangan...</h2>
        <p className="text-slate-500 mt-2">Sabar ya, AI lagi liat-liat struk belanjaanmu.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Hasil Analisis AI</h2>
          <p className="text-sm text-slate-500">Berdasarkan data keuangan terbaru kamu.</p>
        </div>
        <button 
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="flex items-center gap-2 px-6 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-105 transition-all active:scale-95 disabled:opacity-50"
        >
          {isAnalyzing ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          <span>Analisis Ulang Sekarang</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-primary/5">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Financial Health Score</h2>
          <div className="flex flex-col items-center py-4">
            <div className="relative flex items-center justify-center">
              <svg className="w-40 h-40 transform -rotate-90">
                <circle className="text-slate-100" cx="80" cy="80" fill="transparent" r="70" stroke="currentColor" strokeWidth="12" />
                <circle className="text-primary" cx="80" cy="80" fill="transparent" r="70" stroke="currentColor" strokeDasharray="440" strokeDashoffset={440 - (440 * analysisData.healthScore / 100)} strokeWidth="12" style={{ transition: 'stroke-dashoffset 1s ease-out' }} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold">{analysisData.healthScore}</span>
                <span className="text-xs text-slate-400">/ 100</span>
              </div>
            </div>
            <div className="mt-4 text-center">
              <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-bold rounded-full">{analysisData.healthLabel}</span>
            </div>
          </div>
          <p className="text-sm text-slate-600 text-center mt-2 leading-relaxed">{analysisData.healthDescription}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-primary/5">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-6">Saving vs Spending Ratio</h2>
          <div className="flex h-10 w-full rounded-lg overflow-hidden mb-6">
            <div className="bg-primary flex items-center justify-center text-[10px] text-white font-bold" style={{ width: `${analysisData.ratioNeeds}%` }}>{analysisData.ratioNeeds}%</div>
            <div className="bg-primary/60 flex items-center justify-center text-[10px] text-white font-bold" style={{ width: `${analysisData.ratioSavings}%` }}>{analysisData.ratioSavings}%</div>
            <div className="bg-rose-400 flex items-center justify-center text-[10px] text-white font-bold" style={{ width: `${analysisData.ratioWants}%` }}>{analysisData.ratioWants}%</div>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Kebutuhan Pokok', value: `${analysisData.ratioNeeds}%`, color: 'bg-primary' },
              { label: 'Tabungan', value: `${analysisData.ratioSavings}%`, color: 'bg-primary/60' },
              { label: 'Bocor Halus', value: `${analysisData.ratioWants}%`, color: 'bg-rose-400' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${item.color}`}></span>
                  <span>{item.label}</span>
                </div>
                <span className="font-semibold">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-lg">
            <div className="flex gap-3">
              <Info className="size-5 text-rose-500 shrink-0" />
              <p className="text-sm text-slate-700">
                {analysisData.ratioInsight}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-primary/5">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Future Projection</h2>
            <div className="space-y-4">
              <div className="p-4 border border-primary bg-primary/5 rounded-lg">
                <p className="text-xs text-slate-500 font-medium mb-1">Jika Tetap Konsisten</p>
                <p className="text-lg font-bold text-slate-900">{analysisData.projectionConsistent}</p>
                <div className="w-full bg-slate-200 h-1 mt-2 rounded-full">
                  <div className="bg-primary h-full w-full rounded-full"></div>
                </div>
              </div>
              <div className="p-4 border border-rose-200 bg-rose-50/30 rounded-lg">
                <p className="text-xs text-slate-500 font-medium mb-1">Jika Sering Bocor</p>
                <p className="text-lg font-bold text-rose-600">{analysisData.projectionBocor}</p>
                <div className="w-full bg-slate-200 h-1 mt-2 rounded-full overflow-hidden">
                  <div className="bg-rose-400 h-full w-[140%] rounded-full"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-primary/5 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Evaluasi Deadline</h2>
              <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg border border-slate-100">
                <Calendar className="size-8 text-rose-500" />
                <div>
                  <p className="text-sm text-slate-600">Bulan ini kamu sudah memundurkan deadline sebanyak:</p>
                  <p className="text-3xl font-black text-slate-900 mt-1">{analysisData.deadlineEvaluasi} <span className="text-base font-normal text-slate-400">kali</span></p>
                </div>
              </div>
            </div>
            <button 
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full mt-4 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Sparkles className="size-4" />
              Update Analisis Sekarang
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-primary/5">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Kategori 'Si Paling Boros'</h2>
            <span className="text-xs font-medium text-rose-500 flex items-center gap-1">
              <Info className="size-3" />
              High Impulsive Spending
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {analysisData.topBoros.map((item: any, i: number) => {
              const Icon = item.category === 'coffee' ? Coffee : item.category === 'shopping' ? ShoppingCart : Ticket;
              const color = item.category === 'coffee' ? 'bg-orange-100 text-orange-600' : item.category === 'shopping' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600';
              
              return (
                <div key={i} className="flex flex-col p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex justify-between items-start mb-2">
                    <div className={`p-2 rounded-lg ${color}`}>
                      <Icon className="size-4" />
                    </div>
                    <span className="text-[10px] font-black text-slate-300">{item.rank}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{item.label}</p>
                  <p className="text-lg font-black text-slate-900">{item.value}</p>
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="mt-6 flex justify-center">
          <button 
            onClick={handleAnalyze}
            className="text-primary text-sm font-bold flex items-center gap-2 hover:underline"
          >
            <Sparkles className="size-4" />
            Minta Insight Baru dari AI
          </button>
        </div>
      </div>
    </div>
  </div>
  );
};

const Setup = ({ profile, onComplete, onCancel }: { profile?: Profile | null, onComplete: (data: Partial<Profile>) => void, onCancel?: () => void }) => {
  const [savings, setSavings] = useState(profile?.current_savings?.toLocaleString('id-ID') || '');
  const [income, setIncome] = useState(profile?.monthly_income?.toLocaleString('id-ID') || '');
  const [expenses, setExpenses] = useState(profile?.fixed_expenses?.toLocaleString('id-ID') || '');

  const formatNumber = (val: string) => {
    const num = val.replace(/\D/g, '');
    if (!num) return '';
    return Number(num).toLocaleString('id-ID');
  };

  const handleInputChange = (setter: (v: string) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    setter(formatNumber(e.target.value));
  };

  return (
    <div className="min-h-screen bg-background-light flex flex-col">
      <header className="flex items-center justify-between border-b border-primary/10 px-6 py-4 lg:px-40 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-10 rounded-xl bg-primary/10 text-primary">
            <PiggyBank className="size-6 font-bold" />
          </div>
          <h2 className="text-slate-900 text-xl font-extrabold tracking-tight">Celengku</h2>
        </div>
        {onCancel && (
          <button 
            onClick={onCancel}
            className="flex items-center justify-center size-10 rounded-full bg-slate-100 text-slate-600 hover:bg-primary/20 transition-colors"
          >
            <Settings className="size-5" />
          </button>
        )}
      </header>

      <main className="flex flex-1 justify-center py-12 px-6 lg:px-40">
        <div className="flex flex-col max-w-[560px] flex-1">
          <div className="flex flex-col gap-4 mb-10 text-center lg:text-left">
            <div className="inline-flex items-center justify-center lg:justify-start">
              <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">Financial Planner</span>
            </div>
            <h1 className="text-slate-900 text-4xl lg:text-5xl font-black leading-tight tracking-tight">Cek Celenganku</h1>
            <p className="text-slate-500 text-lg leading-relaxed">
              Atur keuanganmu dengan lebih pintar. Masukkan detail pendapatan dan pengeluaranmu untuk mulai menabung hari ini.
            </p>
          </div>

          <div className="bg-white p-6 lg:p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-slate-700 text-sm font-semibold flex items-center gap-2">
                <PiggyBank className="size-4 text-primary" /> Tabungan Sekarang
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 group-focus-within:text-primary transition-colors">
                  <span className="font-bold text-sm">Rp</span>
                </div>
                <input
                  className="block w-full pl-12 pr-4 py-4 rounded-xl border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 text-lg font-medium"
                  placeholder="Contoh: 10.000.000"
                  value={savings}
                  onChange={handleInputChange(setSavings)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-slate-700 text-sm font-semibold flex items-center gap-2">
                <Landmark className="size-4 text-primary" /> Gaji Bulanan
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 group-focus-within:text-primary transition-colors">
                  <span className="font-bold text-sm">Rp</span>
                </div>
                <input
                  className="block w-full pl-12 pr-4 py-4 rounded-xl border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 text-lg font-medium"
                  placeholder="Contoh: 5.000.000"
                  value={income}
                  onChange={handleInputChange(setIncome)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-slate-700 text-sm font-semibold flex items-center gap-2">
                <ShoppingBag className="size-4 text-red-500" /> Pengeluaran Bulanan Fix
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400 group-focus-within:text-primary transition-colors">
                  <span className="font-bold text-sm">Rp</span>
                </div>
                <input
                  className="block w-full pl-12 pr-4 py-4 rounded-xl border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 text-lg font-medium"
                  placeholder="Contoh: 2.000.000"
                  value={expenses}
                  onChange={handleInputChange(setExpenses)}
                />
              </div>
              <p className="text-xs text-slate-400 mt-1">Sertakan cicilan, sewa kos, dan biaya rutin lainnya.</p>
            </div>

            <div className="mt-4">
              <button
                onClick={() => onComplete({
                  current_savings: Number(savings.replace(/\./g, '')),
                  monthly_income: Number(income.replace(/\./g, '')),
                  fixed_expenses: Number(expenses.replace(/\./g, ''))
                })}
                className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-[#27ae60] text-white py-4 px-6 rounded-xl text-lg font-bold tracking-wide transition-all shadow-lg shadow-primary/20 active:scale-[0.98]"
              >
                <span>Mulai Menabung</span>
                <TrendingUp className="size-5" />
              </button>
            </div>
          </div>

          <div className="mt-8 flex items-start gap-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
            <Info className="size-5 text-primary" />
            <p className="text-sm text-slate-600 leading-snug">
              <strong>Tips:</strong> Cobalah menyisihkan minimal 20% dari gaji untuk tabungan masa depanmu.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

const GoalModal = ({ isOpen, onClose, onSave, initialData }: { isOpen: boolean, onClose: () => void, onSave: (goal: Partial<Goal>) => void, initialData?: Goal | null }) => {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [daily, setDaily] = useState('');
  const [showAnalysis, setShowAnalysis] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setTarget(initialData.target_amount.toLocaleString('id-ID'));
      setDeadline(initialData.deadline);
      setDaily((initialData.daily_target || 0).toLocaleString('id-ID'));
    } else {
      setName('');
      setTarget('');
      setDeadline('');
      setDaily('');
    }
  }, [initialData, isOpen]);

  useEffect(() => {
    if (target && deadline && !initialData) {
      const targetNum = Number(target.replace(/\./g, ''));
      const deadlineDate = new Date(deadline);
      const today = new Date('2026-02-28'); // Using current local time from metadata
      const diffTime = deadlineDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 0 && targetNum > 0) {
        const calculatedDaily = Math.ceil(targetNum / diffDays);
        setDaily(calculatedDaily.toLocaleString('id-ID'));
      }
    }
  }, [target, deadline]);

  if (!isOpen) return null;

  const formatNumber = (val: string) => {
    const num = val.replace(/\D/g, '');
    if (!num) return '';
    return Number(num).toLocaleString('id-ID');
  };

  const handleInputChange = (setter: (v: string) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    setter(formatNumber(e.target.value));
  };

  const handleSave = () => {
    onSave({
      ...(initialData ? { id: initialData.id } : {}),
      name,
      target_amount: Number(target.replace(/\./g, '')),
      deadline,
      current_amount: initialData ? initialData.current_amount : 0,
      image_url: initialData ? initialData.image_url : `https://picsum.photos/seed/${name.toLowerCase().replace(/\s/g, '-')}/800/600`,
      priority: initialData ? initialData.priority : 0,
      daily_target: Number(daily.replace(/\./g, ''))
    });
    onClose();
  };

  const getAnalysis = () => {
    const targetNum = Number(target.replace(/\./g, ''));
    const dailyNum = Number(daily.replace(/\./g, ''));
    const deadlineDate = new Date(deadline);
    const today = new Date('2026-02-28');
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const requiredDaily = diffDays > 0 ? Math.ceil(targetNum / diffDays) : 0;
    const isRealistic = dailyNum >= requiredDaily;
    const diff = requiredDaily - dailyNum;

    return {
      requiredDaily,
      isRealistic,
      diff,
      diffDays,
      deadlineStr: deadlineDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    };
  };

  const analysis = getAnalysis();

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl w-full max-w-[500px] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">{initialData ? 'Edit Target Menabung' : 'Target Menabung Baru'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <Plus className="size-6 rotate-45" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto scrollbar-hide">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Nama Target</label>
            <input 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900"
              placeholder="e.g., Liburan ke Jepang"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Nominal Target</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                  <span className="font-bold text-xs">Rp</span>
                </div>
                <input 
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900"
                  placeholder="20.000.000"
                  value={target}
                  onChange={handleInputChange(setTarget)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Deadline</label>
              <div className="relative">
                <input 
                  type="date"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Target Nabung Harian</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                <span className="font-bold text-xs">Rp</span>
              </div>
              <input 
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900"
                placeholder="50.000"
                value={daily}
                onChange={handleInputChange(setDaily)}
              />
            </div>
            <p className="text-[10px] text-slate-400 italic">*Otomatis terisi berdasarkan deadline agar realistis</p>
          </div>

          <div className="bg-primary/5 rounded-2xl p-6 flex flex-col items-center justify-center border border-primary/10">
            <button 
              onClick={() => setShowAnalysis(true)}
              className="bg-primary text-white px-6 py-3 rounded-full font-bold flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-105 transition-all"
            >
              <Rocket className="size-5" />
              <span>Analisis Sekarang</span>
            </button>
          </div>

          {showAnalysis && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                <PieChart className="size-4" />
                <span>Hasil Analisis Cerdas</span>
              </div>

              {!analysis.isRealistic ? (
                <div className="bg-orange-50 border border-orange-100 rounded-2xl p-4 flex gap-4">
                  <div className="size-10 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <Calendar className="size-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-orange-800">Potensi Terlambat</p>
                    <p className="text-xs text-orange-700 leading-relaxed mt-1">
                      Target harianmu kurang Rp <span className="font-bold">{analysis.diff.toLocaleString('id-ID')}</span>. Deadline mungkin mundur ke <span className="font-bold">{new Date(Date.now() + (analysis.requiredDaily / (Number(daily.replace(/\./g, '')) || 1)) * analysis.diffDays * 24 * 60 * 60 * 1000).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</span>.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex gap-4">
                  <div className="size-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="size-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-emerald-800">Target Sangat Realistis</p>
                    <p className="text-xs text-emerald-700 leading-relaxed mt-1">
                      Hebat! Dengan Rp <span className="font-bold">{Number(daily.replace(/\./g, '')).toLocaleString('id-ID')}</span> per hari, kamu akan mencapai target tepat waktu.
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex gap-4">
                <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="size-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold text-primary">Rekomendasi Target Harian</p>
                  <p className="text-lg font-black text-slate-900 mt-1">Rp {analysis.requiredDaily.toLocaleString('id-ID')} <span className="text-[10px] font-bold text-primary ml-1">{analysis.isRealistic ? 'Sudah Sesuai' : `+Rp ${analysis.diff.toLocaleString('id-ID')} dari targetmu`}</span></p>
                  <p className="text-[10px] text-slate-500 mt-1">Agar target selesai tepat waktu pada {analysis.deadlineStr}.</p>
                </div>
              </div>

              <p className="text-xs italic text-slate-500 text-center px-4">
                {analysis.isRealistic 
                  ? '"Rencanamu sudah matang. Konsistensi adalah kunci keberhasilan!"'
                  : '"Kelihatannya targetmu cukup ambisius. Menambah sedikit tabungan harian akan sangat membantu!"'}
              </p>
            </motion.div>
          )}
        </div>

        <div className="p-6 border-t border-slate-100 flex items-center justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
          >
            Batal
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            {initialData ? 'Simpan Perubahan' : 'Buat Baru'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const IncomeModal = ({ isOpen, onClose, onSave }: { isOpen: boolean, onClose: () => void, onSave: (tx: Partial<Transaction>) => void }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [showAnalysis, setShowAnalysis] = useState(false);

  if (!isOpen) return null;

  const formatNumber = (val: string) => {
    const num = val.replace(/\D/g, '');
    if (!num) return '';
    return Number(num).toLocaleString('id-ID');
  };

  const handleInputChange = (setter: (v: string) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    const formatted = formatNumber(e.target.value);
    setter(formatted);
    if (formatted) setShowAnalysis(true);
  };

  const handleSave = () => {
    onSave({
      description: name,
      amount: Number(amount.replace(/\./g, '')),
      type: 'income',
      category: 'Other',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      goal_impact: 'Faster 14 Days'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl w-full max-w-[440px] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Catat Pemasukan</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <Plus className="size-6 rotate-45" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Nama Pemasukan</label>
            <input 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900"
              placeholder="Bonus Freelance UI Design"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Jumlah Pemasukan</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                <span className="font-bold text-xs">Rp</span>
              </div>
              <input 
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 font-bold"
                placeholder="1.500.000"
                value={amount}
                onChange={handleInputChange(setAmount)}
              />
            </div>
          </div>

          <button 
            onClick={() => setShowAnalysis(true)}
            className="w-full bg-primary text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
          >
            <PieChart className="size-5" />
            <span>Analisis Sekarang</span>
          </button>

          {showAnalysis && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-wider">
                <span>HASIL ANALISIS</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-green-50 border border-green-100 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                  <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                    <CheckCircle className="size-4 text-primary" />
                  </div>
                  <p className="text-[9px] font-bold text-primary uppercase tracking-wider">TARGET MAJU</p>
                  <p className="text-xs font-bold text-slate-900">14 Hari Lebih Cepat</p>
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex flex-col items-center justify-center text-center">
                  <div className="size-8 rounded-full bg-blue-100 flex items-center justify-center mb-2">
                    <TrendingDown className="size-4 text-blue-600" />
                  </div>
                  <p className="text-[9px] font-bold text-blue-800 uppercase tracking-wider">TARGET HARIAN TURUN</p>
                  <p className="text-xs font-bold text-slate-900">Rp 2.500 / hari</p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex gap-3 items-center">
                <div className="size-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Rocket className="size-5 text-primary" />
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <span className="font-bold">Hore! Saldo aman bertambah.</span> Mau dimasukkan ke tabungan agar cepat lunas?
                </p>
              </div>
            </motion.div>
          )}

          <div className="flex gap-3 pt-2">
            <button 
              onClick={onClose}
              className="flex-1 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button 
              onClick={handleSave}
              className="flex-1 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
            >
              Simpan Pemasukan
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const ExpenseModal = ({ isOpen, onClose, onSave }: { isOpen: boolean, onClose: () => void, onSave: (tx: Partial<Transaction>) => void }) => {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [showAnalysis, setShowAnalysis] = useState(false);

  if (!isOpen) return null;

  const formatNumber = (val: string) => {
    const num = val.replace(/\D/g, '');
    if (!num) return '';
    return Number(num).toLocaleString('id-ID');
  };

  const handleInputChange = (setter: (v: string) => void) => (e: ChangeEvent<HTMLInputElement>) => {
    setter(formatNumber(e.target.value));
  };

  const handleSave = () => {
    onSave({
      description: name,
      amount: Number(amount.replace(/\./g, '')),
      type: 'expense',
      category: 'Impulsive',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      goal_impact: 'Delayed 2 Days'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl w-full max-w-[440px] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Simulasi Pengeluaran</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <Plus className="size-6 rotate-45" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Nama Barang</label>
            <input 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900"
              placeholder="Kopi"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Harga Barang</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
                <span className="font-bold text-xs">Rp</span>
              </div>
              <input 
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-primary focus:border-primary transition-all text-slate-900 font-bold"
                placeholder="50.000"
                value={amount}
                onChange={handleInputChange(setAmount)}
              />
            </div>
          </div>

          <button 
            onClick={() => setShowAnalysis(true)}
            className="w-full bg-primary text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
          >
            <PieChart className="size-5" />
            <span>Analisis Sekarang</span>
          </button>

          {showAnalysis && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <div className="bg-orange-50 border border-orange-100 rounded-xl p-3.5 flex gap-3">
                <Calendar className="size-5 text-orange-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-bold text-orange-800 uppercase tracking-wider">MUNDUR DEADLINE</p>
                  <p className="text-sm text-slate-900 font-medium">Target iPhone 15 Pro <span className="text-orange-600 font-bold">mundur 2 hari</span></p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-3.5 flex gap-3">
                <TrendingUp className="size-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-bold text-blue-800 uppercase tracking-wider">TARGET HARIAN NAIK</p>
                  <p className="text-sm text-slate-900 font-medium">Target harian naik jadi <span className="text-blue-600 font-bold">Rp 27.500</span></p>
                </div>
              </div>

              <div className="bg-rose-50 border border-rose-100 rounded-xl p-3.5 flex gap-3">
                <Info className="size-5 text-rose-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-rose-700 leading-relaxed">
                  *Sisa uang aman kamu hampir habis! Pertimbangkan lagi sebelum membeli.
                </p>
              </div>
            </motion.div>
          )}

          <div className="flex gap-3 pt-2">
            <button 
              onClick={onClose}
              className="flex-1 py-3 border-2 border-primary text-primary font-bold rounded-xl hover:bg-primary/5 transition-colors"
            >
              Batal Beli
            </button>
            <button 
              onClick={handleSave}
              className="flex-1 py-3 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
            >
              Tetap Beli
            </button>
          </div>
          <p className="text-[10px] text-slate-400 text-center">*Tetap beli akan memotong saldo 'Uang Aman' kamu.</p>
        </div>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSetup, setIsSetup] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isIncomeModalOpen, setIsIncomeModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, gRes, tRes] = await Promise.all([
          fetch('/api/profile'),
          fetch('/api/goals'),
          fetch('/api/transactions')
        ]);
        const pData = await pRes.json();
        const gData = await gRes.json();
        const tData = await tRes.json();

        setProfile(pData);
        setGoals(gData);
        setTransactions(tData);

        // If profile has zero values, show setup
        if (pData.monthly_income === 0) {
          setIsSetup(true);
        }
      } catch (err) {
        console.error('Failed to fetch data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSetupComplete = async (data: Partial<Profile>) => {
    try {
      await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      setProfile(prev => prev ? { ...prev, ...data } : null);
      setIsSetup(false);
    } catch (err) {
      console.error('Failed to save profile', err);
    }
  };

  const handleSaveGoal = async (goalData: Partial<Goal>) => {
    try {
      if (goalData.id) {
        const res = await fetch(`/api/goals/${goalData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(goalData)
        });
        if (res.ok) {
          // Refresh all data
          const [profileRes, goalsRes, transactionsRes] = await Promise.all([
            fetch('/api/profile'),
            fetch('/api/goals'),
            fetch('/api/transactions')
          ]);
          setProfile(await profileRes.json());
          setGoals(await goalsRes.json());
          setTransactions(await transactionsRes.json());
        }
      } else {
        const res = await fetch('/api/goals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(goalData)
        });
        if (res.ok) {
          // Refresh all data
          const [profileRes, goalsRes, transactionsRes] = await Promise.all([
            fetch('/api/profile'),
            fetch('/api/goals'),
            fetch('/api/transactions')
          ]);
          setProfile(await profileRes.json());
          setGoals(await goalsRes.json());
          setTransactions(await transactionsRes.json());
        }
      }
      setEditingGoal(null);
    } catch (err) {
      console.error('Failed to save goal', err);
    }
  };

  const handleDeleteGoal = async (id: number) => {
    try {
      const res = await fetch(`/api/goals/${id}`, { method: 'DELETE' });
      if (res.ok) {
        // Refresh all data to ensure everything is in sync
        const [profileRes, goalsRes, transactionsRes] = await Promise.all([
          fetch('/api/profile'),
          fetch('/api/goals'),
          fetch('/api/transactions')
        ]);
        setProfile(await profileRes.json());
        setGoals(await goalsRes.json());
        setTransactions(await transactionsRes.json());
      }
    } catch (err) {
      console.error('Failed to delete goal', err);
    }
  };

  const handleDeleteTransaction = async (id: number) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        // Refresh all data to ensure balance and other derived values are correct
        const [profileRes, goalsRes, transactionsRes] = await Promise.all([
          fetch('/api/profile'),
          fetch('/api/goals'),
          fetch('/api/transactions')
        ]);
        setProfile(await profileRes.json());
        setGoals(await goalsRes.json());
        setTransactions(await transactionsRes.json());
      }
    } catch (err) {
      console.error('Failed to delete transaction', err);
    }
  };

  const handleAddTransaction = async (txData: Partial<Transaction>) => {
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(txData)
      });
      if (res.ok) {
        // Refresh all data to ensure balance and other derived values are correct
        const [profileRes, goalsRes, transactionsRes] = await Promise.all([
          fetch('/api/profile'),
          fetch('/api/goals'),
          fetch('/api/transactions')
        ]);
        setProfile(await profileRes.json());
        setGoals(await goalsRes.json());
        setTransactions(await transactionsRes.json());
      }
    } catch (err) {
      console.error('Failed to add transaction', err);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background-light">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );

  if (isSetup) return <Setup profile={profile} onComplete={handleSetupComplete} onCancel={profile?.monthly_income ? () => setIsSetup(false) : undefined} />;

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-0">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} onProfileClick={() => setIsSetup(true)} />
      <main className="flex-1 max-w-[1200px] mx-auto w-full p-4 md:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'Dashboard' && (
              <Dashboard 
                profile={profile} 
                goals={goals} 
                transactions={transactions} 
                onDeleteGoal={handleDeleteGoal}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}
            {activeTab === 'Goals' && (
              <Goals 
                goals={goals} 
                onAddGoal={() => { setEditingGoal(null); setIsGoalModalOpen(true); }} 
                onEditGoal={(goal) => { setEditingGoal(goal); setIsGoalModalOpen(true); }}
                onDeleteGoal={handleDeleteGoal}
              />
            )}
            {activeTab === 'Transactions' && (
              <Transactions 
                transactions={transactions} 
                onAddExpense={() => setIsExpenseModalOpen(true)} 
                onAddIncome={() => setIsIncomeModalOpen(true)}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}
            {activeTab === 'Analysis' && <Analysis profile={profile} goals={goals} transactions={transactions} />}
          </motion.div>
        </AnimatePresence>
      </main>
      <MobileNav activeTab={activeTab} setActiveTab={setActiveTab} />
      <GoalModal 
        isOpen={isGoalModalOpen} 
        onClose={() => { setIsGoalModalOpen(false); setEditingGoal(null); }} 
        onSave={handleSaveGoal}
        initialData={editingGoal}
      />
      <ExpenseModal 
        isOpen={isExpenseModalOpen} 
        onClose={() => setIsExpenseModalOpen(false)} 
        onSave={handleAddTransaction} 
      />
      <IncomeModal 
        isOpen={isIncomeModalOpen} 
        onClose={() => setIsIncomeModalOpen(false)} 
        onSave={handleAddTransaction} 
      />
    </div>
  );
}
