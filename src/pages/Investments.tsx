// import React, { useState } from 'react';
// import { useSelector, useDispatch } from 'react-redux';
// import { motion, AnimatePresence } from 'motion/react';
// import {
//   Briefcase,
//   Plus,
//   Trash2,
//   Edit3,
//   X,
//   TrendingUp,
//   TrendingDown,
//   Percent,
//   Calendar,
//   ExternalLink,
//   ShieldAlert,
//   Sliders,
//   DollarSign
// } from 'lucide-react';
// import { RootState } from '../app/store';
// import { addInvestment, editInvestment, deleteInvestment } from '../features/financeSlice';
// import { Investment, InvestmentCategory } from '../types';

// export default function Investments() {
//   const dispatch = useDispatch();
//   const { investments, accounts, settings } = useSelector((state: RootState) => state.finance);

//   // Modal States
//   const [isAddOpen, setIsAddOpen] = useState(false);
//   const [isEditOpen, setIsEditOpen] = useState(false);
//   const [selectedInv, setSelectedInv] = useState<Investment | null>(null);

//   // Quick adjust asset market value states
//   const [isValuationOpen, setIsValuationOpen] = useState(false);
//   const [valuationId, setValuationId] = useState('');
//   const [newValuationAmt, setNewValuationAmt] = useState<number>(0);

//   // Form Fields
//   const [name, setName] = useState('');
//   const [category, setCategory] = useState<InvestmentCategory>('Stocks');
//   const [amountInvested, setAmountInvested] = useState<number>(0);
//   const [currentValue, setCurrentValue] = useState<number>(0);
//   const [units, setUnits] = useState<number>(0);
//   const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
//   const [broker, setBroker] = useState('');
//   const [notes, setNotes] = useState('');

//   const categories: InvestmentCategory[] = [
//     'Stocks',
//     'Mutual Funds',
//     'Gold',
//     'Crypto',
//     'Property',
//     'FD',
//     'EPF',
//     'PPF',
//     'Bonds',
//     'Others'
//   ];

//   const handleAddSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!name.trim() || amountInvested <= 0) return;

//     dispatch(addInvestment({
//       name,
//       category,
//       amountInvested: Number(amountInvested),
//       currentValue: Number(currentValue) || Number(amountInvested),
//       units: Number(units) || 1,
//       purchaseDate,
//       broker,
//       notes,
//     }));

//     // Reset Form
//     setName('');
//     setCategory('Stocks');
//     setAmountInvested(0);
//     setCurrentValue(0);
//     setUnits(0);
//     setPurchaseDate(new Date().toISOString().split('T')[0]);
//     setBroker('');
//     setNotes('');
//     setIsAddOpen(false);
//   };

//   const handleEditClick = (inv: Investment) => {
//     setSelectedInv(inv);
//     setName(inv.name);
//     setCategory(inv.category);
//     setAmountInvested(inv.amountInvested);
//     setCurrentValue(inv.currentValue);
//     setUnits(inv.units);
//     setPurchaseDate(inv.purchaseDate);
//     setBroker(inv.broker);
//     setNotes(inv.notes);
//     setIsEditOpen(true);
//   };

//   const handleEditSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!selectedInv || !name.trim() || amountInvested <= 0) return;

//     dispatch(editInvestment({
//       id: selectedInv.id,
//       name,
//       category,
//       amountInvested: Number(amountInvested),
//       currentValue: Number(currentValue),
//       units: Number(units),
//       purchaseDate,
//       broker,
//       notes,
//     }));

//     setIsEditOpen(false);
//     setSelectedInv(null);
//   };

//   const handleValuationSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     const inv = investments.find(i => i.id === valuationId);
//     if (inv) {
//       dispatch(editInvestment({
//         ...inv,
//         currentValue: Number(newValuationAmt),
//       }));
//       setIsValuationOpen(false);
//       setValuationId('');
//       setNewValuationAmt(0);
//     }
//   };

//   const handleDelete = (id: string) => {
//     if (window.confirm('Remove this asset from your investment records? This will NOT refund money to your cash accounts.')) {
//       dispatch(deleteInvestment(id));
//     }
//   };

//   // Calculations
//   const totalCost = investments.reduce((sum, i) => sum + i.amountInvested, 0);
//   const totalValue = investments.reduce((sum, i) => sum + i.currentValue, 0);
//   const totalReturns = totalValue - totalCost;
//   const totalGrowthPct = totalCost > 0 ? (totalReturns / totalCost) * 100 : 0;

//   return (
//     <div className="space-y-8 font-sans select-none">

//       {/* HEADER SECTION */}
//       <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
//         <div>
//           <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-800 dark:text-zinc-100">
//             Broker Portfolio & Invested Assets
//           </h2>
//           <p className="text-sm text-slate-500 dark:text-zinc-400">
//             Maintain stock indexes, mutual funds, physical properties, or sovereign gold bonds and analyze compound returns
//           </p>
//         </div>

//         <button
//           onClick={() => {
//             setIsAddOpen(true);
//           }}
//           className="flex items-center space-x-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl text-xs transition duration-150 shadow-md shadow-brand-500/15"
//         >
//           <Plus className="w-4 h-4" />
//           <span>Register New Asset</span>
//         </button>
//       </div>

//       {/* PORTFOLIO METRICS BANNER */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

//         {/* Cost Baseline */}
//         <div className="glass-card p-6">
//           <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Invested Baseline (Cost)</span>
//           <div className="flex items-baseline space-x-1.5 mt-2">
//             <span className="font-mono font-bold text-2xl text-slate-800 dark:text-zinc-200">
//               {settings.currency}{totalCost.toLocaleString()}
//             </span>
//           </div>
//         </div>

//         {/* Current Asset value */}
//         <div className="glass-card p-6 bg-gradient-to-tr from-brand-600 to-emerald-400 border-none text-white shadow-lg">
//           <span className="text-xs font-semibold text-brand-100 block uppercase tracking-wider">Current Valuated Assets</span>
//           <div className="flex items-baseline space-x-1.5 mt-2">
//             <span className="font-mono font-bold text-2xl">
//               {settings.currency}{totalValue.toLocaleString()}
//             </span>
//           </div>
//         </div>

//         {/* Capital gains returns */}
//         <div className="glass-card p-6">
//           <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Total Return On Investment</span>
//           <div className="flex items-baseline space-x-2 mt-2">
//             <span className={`font-mono font-bold text-2xl ${totalReturns >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
//               {totalReturns >= 0 ? '+' : ''}{settings.currency}{totalReturns.toLocaleString()}
//             </span>
//             <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded ${totalReturns >= 0 ? 'bg-emerald-50 text-emerald-500 dark:bg-emerald-950/20' : 'bg-rose-50 text-rose-500 dark:bg-rose-950/20'}`}>
//               {totalReturns >= 0 ? '+' : ''}{totalGrowthPct.toFixed(2)}%
//             </span>
//           </div>
//         </div>

//       </div>

//       {/* PORTFOLIO ASSETS LEDGER GRID */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {investments.length === 0 ? (
//           <div className="col-span-full text-center py-12 text-slate-400 dark:text-zinc-500 text-sm">
//             No active investments registered. Record stocks, gold, property, or crypto nodes to track net worth appreciation!
//           </div>
//         ) : (
//           investments.map((inv) => {
//             const profit = inv.currentValue - inv.amountInvested;
//             const growth = inv.amountInvested > 0 ? (profit / inv.amountInvested) * 100 : 0;
//             return (
//               <motion.div
//                 key={inv.id}
//                 layout
//                 className="glass-card p-6 border border-slate-150 hover:shadow-md transition flex flex-col justify-between"
//               >
//                 <div>
//                   <div className="flex justify-between items-start">
//                     <div>
//                       <h3 className="font-display font-extrabold text-base text-slate-850 dark:text-zinc-100">{inv.name}</h3>
//                       <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider bg-slate-100 dark:bg-zinc-800 dark:text-zinc-400 px-2.5 py-0.5 rounded-md mt-1.5 inline-block">
//                         {inv.category} • Broker: {inv.broker || 'Self'}
//                       </span>
//                     </div>

//                     <div className="text-right">
//                       <span className={`text-xs font-semibold px-2 py-0.5 rounded ${profit >= 0 ? 'bg-emerald-50 text-emerald-500 dark:bg-emerald-950/20' : 'bg-rose-50 text-rose-500 dark:bg-rose-950/20'}`}>
//                         {profit >= 0 ? 'Profit' : 'Loss'}
//                       </span>
//                       <span className={`text-[11px] font-bold font-mono block mt-2 ${profit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
//                         {profit >= 0 ? '+' : ''}{growth.toFixed(1)}% ({profit >= 0 ? '+' : ''}{settings.currency}{profit.toLocaleString()})
//                       </span>
//                     </div>
//                   </div>

//                   {/* Financial Metrics */}
//                   <div className="mt-6 grid grid-cols-3 gap-4 border-t border-b border-slate-50 dark:border-zinc-850 py-4">
//                     <div>
//                       <span className="text-[10px] text-slate-400 uppercase tracking-wide block">Cost Basis</span>
//                       <span className="font-mono text-sm font-bold text-slate-700 dark:text-zinc-300">
//                         {settings.currency}{inv.amountInvested.toLocaleString()}
//                       </span>
//                     </div>
//                     <div>
//                       <span className="text-[10px] text-slate-400 uppercase tracking-wide block">Current Value</span>
//                       <span className="font-mono text-sm font-bold text-slate-700 dark:text-zinc-300">
//                         {settings.currency}{inv.currentValue.toLocaleString()}
//                       </span>
//                     </div>
//                     <div>
//                       <span className="text-[10px] text-slate-400 uppercase tracking-wide block">Units Held</span>
//                       <span className="font-mono text-sm font-bold text-slate-700 dark:text-zinc-300">
//                         {inv.units}
//                       </span>
//                     </div>
//                   </div>

//                   {inv.notes && (
//                     <p className="text-xs text-slate-400 dark:text-zinc-500 mt-4 italic bg-slate-50 dark:bg-zinc-950/30 p-2.5 rounded-lg border-l-2 border-brand-500">
//                       "{inv.notes}"
//                     </p>
//                   )}
//                 </div>

//                 {/* Card footer actions */}
//                 <div className="mt-6 pt-4 border-t border-slate-50 dark:border-zinc-850 flex justify-between items-center">
//                   <div className="flex items-center space-x-1.5 text-xs text-slate-400 dark:text-zinc-500">
//                     <Calendar className="w-3.5 h-3.5" />
//                     <span>Acquired: {inv.purchaseDate}</span>
//                   </div>

//                   <div className="flex items-center space-x-3">
//                     <button
//                       onClick={() => {
//                         setValuationId(inv.id);
//                         setNewValuationAmt(inv.currentValue);
//                         setIsValuationOpen(true);
//                       }}
//                       className="text-xs font-bold text-brand-500 hover:text-brand-600 inline-flex items-center space-x-1"
//                     >
//                       <Sliders className="w-3.5 h-3.5 mr-1" />
//                       <span>Revaluate</span>
//                     </button>
//                     <button
//                       onClick={() => handleEditClick(inv)}
//                       className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
//                     >
//                       <Edit3 className="w-4 h-4" />
//                     </button>
//                     <button
//                       onClick={() => handleDelete(inv.id)}
//                       className="p-1 text-slate-400 hover:text-rose-500"
//                     >
//                       <Trash2 className="w-4 h-4" />
//                     </button>
//                   </div>
//                 </div>

//               </motion.div>
//             );
//           })
//         )}
//       </div>

//       {/* MODALS */}
//       <AnimatePresence>

//         {/* ADD ASSET MODAL */}
//         {isAddOpen && (
//           <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               exit={{ opacity: 0, scale: 0.95 }}
//               className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-xl"
//             >
//               <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-zinc-800/80 pb-3">
//                 <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100 flex items-center space-x-2">
//                   <Briefcase className="w-5 h-5 text-brand-500" />
//                   <span>Register Capital Asset Node</span>
//                 </h3>
//                 <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
//               </div>

//               <form onSubmit={handleAddSubmit} className="space-y-4">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Asset/Ticker Name</label>
//                     <input
//                       type="text"
//                       required
//                       value={name}
//                       onChange={(e) => setName(e.target.value)}
//                       placeholder="e.g., Apple (AAPL), Bitcoin, Gold Bond"
//                       className="input-field"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Investment Category</label>
//                     <select
//                       value={category}
//                       onChange={(e) => setCategory(e.target.value as InvestmentCategory)}
//                       className="input-field bg-white"
//                     >
//                       {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
//                     </select>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Total Cost (Cost Basis)</label>
//                     <input
//                       type="number"
//                       required
//                       min="1"
//                       value={amountInvested || ''}
//                       onChange={(e) => {
//                         setAmountInvested(Number(e.target.value));
//                         setCurrentValue(Number(e.target.value));
//                       }}
//                       placeholder="e.g., 5000"
//                       className="input-field font-mono font-bold"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Current valuation</label>
//                     <input
//                       type="number"
//                       value={currentValue || ''}
//                       onChange={(e) => setCurrentValue(Number(e.target.value))}
//                       placeholder="e.g., 5500"
//                       className="input-field font-mono font-bold"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Units (Quantity)</label>
//                     <input
//                       type="number"
//                       step="any"
//                       value={units || ''}
//                       onChange={(e) => setUnits(Number(e.target.value))}
//                       placeholder="e.g., 10"
//                       className="input-field"
//                     />
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Acquisition Date</label>
//                     <input
//                       type="date"
//                       required
//                       value={purchaseDate}
//                       onChange={(e) => setPurchaseDate(e.target.value)}
//                       className="input-field"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Broker Platform</label>
//                     <input
//                       type="text"
//                       value={broker}
//                       onChange={(e) => setBroker(e.target.value)}
//                       placeholder="e.g., Fidelity, Robinhood, Coinbase"
//                       className="input-field"
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="text-xs font-semibold text-slate-400 block mb-1">Investment Notes</label>
//                   <textarea
//                     value={notes}
//                     onChange={(e) => setNotes(e.target.value)}
//                     placeholder="e.g., tech rally hedging, long-term holds"
//                     className="input-field h-20 resize-none"
//                   />
//                 </div>

//                 <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl text-[11px] text-amber-700 dark:text-amber-400 flex items-start space-x-2">
//                   <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
//                   <span>
//                     Note: Registering this asset will automatically debit the investment's Cost Basis from your Brokerage or Main Cash Account to ensure ledger integrity.
//                   </span>
//                 </div>

//                 <button type="submit" className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg shadow-brand-500/15">
//                   <Briefcase className="w-4 h-4" />
//                   <span>Initialize Asset & Allocation</span>
//                 </button>
//               </form>
//             </motion.div>
//           </div>
//         )}

//         {/* VALUATION UPDATE QUICK MODAL */}
//         {isValuationOpen && (
//           <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               exit={{ opacity: 0, scale: 0.95 }}
//               className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-xl"
//             >
//               <div className="flex justify-between items-center mb-4">
//                 <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100">Adjust Asset Market Valuation</h3>
//                 <button onClick={() => setIsValuationOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
//               </div>

//               <form onSubmit={handleValuationSubmit} className="space-y-4">
//                 <div>
//                   <label className="text-xs font-semibold text-slate-400 block mb-1">New Market Value ({settings.currency})</label>
//                   <input
//                     type="number"
//                     required
//                     value={newValuationAmt || ''}
//                     onChange={(e) => setNewValuationAmt(Number(e.target.value))}
//                     className="input-field font-mono font-bold"
//                   />
//                 </div>
//                 <button type="submit" className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold">
//                   Recalculate Returns
//                 </button>
//               </form>
//             </motion.div>
//           </div>
//         )}

//         {/* EDIT INVESTMENT DETAIL MODAL */}
//         {isEditOpen && selectedInv && (
//           <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               exit={{ opacity: 0, scale: 0.95 }}
//               className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-slate-100 dark:border-zinc-800 shadow-xl"
//             >
//               <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-zinc-800/80 pb-3">
//                 <h3 className="font-display font-bold text-base text-slate-850 dark:text-zinc-100">Edit Asset Fields</h3>
//                 <button onClick={() => setIsEditOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
//               </div>

//               <form onSubmit={handleEditSubmit} className="space-y-4">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Asset/Ticker Name</label>
//                     <input
//                       type="text"
//                       required
//                       value={name}
//                       onChange={(e) => setName(e.target.value)}
//                       className="input-field"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Investment Category</label>
//                     <select
//                       value={category}
//                       onChange={(e) => setCategory(e.target.value as InvestmentCategory)}
//                       className="input-field bg-white"
//                     >
//                       {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
//                     </select>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Total Cost Basis</label>
//                     <input
//                       type="number"
//                       required
//                       min="1"
//                       value={amountInvested || ''}
//                       onChange={(e) => setAmountInvested(Number(e.target.value))}
//                       className="input-field font-mono font-bold"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Current value</label>
//                     <input
//                       type="number"
//                       value={currentValue || ''}
//                       onChange={(e) => setCurrentValue(Number(e.target.value))}
//                       className="input-field font-mono font-bold"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Units (Quantity)</label>
//                     <input
//                       type="number"
//                       step="any"
//                       value={units || ''}
//                       onChange={(e) => setUnits(Number(e.target.value))}
//                       className="input-field"
//                     />
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Acquisition Date</label>
//                     <input
//                       type="date"
//                       required
//                       value={purchaseDate}
//                       onChange={(e) => setPurchaseDate(e.target.value)}
//                       className="input-field"
//                     />
//                   </div>
//                   <div>
//                     <label className="text-xs font-semibold text-slate-400 block mb-1">Broker Platform</label>
//                     <input
//                       type="text"
//                       value={broker}
//                       onChange={(e) => setBroker(e.target.value)}
//                       className="input-field"
//                     />
//                   </div>
//                 </div>

//                 <div>
//                   <label className="text-xs font-semibold text-slate-400 block mb-1">Investment Notes</label>
//                   <textarea
//                     value={notes}
//                     onChange={(e) => setNotes(e.target.value)}
//                     className="input-field h-20 resize-none"
//                   />
//                 </div>

//                 <button type="submit" className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold">
//                   Save Changes
//                 </button>
//               </form>
//             </motion.div>
//           </div>
//         )}

//       </AnimatePresence>

//     </div>
//   );
// }
