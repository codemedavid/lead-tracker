import { useEffect, useMemo } from 'react';
import { TrendingUp, TrendingDown, Users, Target, XCircle, Plus, ArrowRight, BarChart3 } from 'lucide-react';
import { useLeadStore } from '../stores/leadStore';
import { DonutChart } from './DonutChart';
import { RecentLeadsList } from './RecentLeadsList';
import { LeadScoreList } from './LeadScoreList';

interface DashboardV2Props {
  onAddLead: () => void;
  onViewLead: (leadId: string) => void;
}

export function DashboardV2({ onAddLead, onViewLead }: DashboardV2Props) {
  const { leads, fetchLeads } = useLeadStore();

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const stats = useMemo(() => {
    const totalLeads = leads.length;
    const wonLeads = leads.filter(l => l.status === 'closed_won').length;
    const lostLeads = leads.filter(l => l.status === 'closed_lost').length;
    const conversionRate = totalLeads > 0 ? Math.round((wonLeads / (wonLeads + lostLeads || 1)) * 100) : 0;
    
    const totalTrend = +12;
    const wonTrend = +8;
    const lostTrend = -5;
    const conversionTrend = +4;

    return {
      totalLeads,
      wonLeads,
      lostLeads,
      conversionRate,
      totalTrend,
      wonTrend,
      lostTrend,
      conversionTrend,
    };
  }, [leads]);

  const scoreDistribution = useMemo(() => {
    const high = leads.filter(l => l.score === 'high').length;
    const medium = leads.filter(l => l.score === 'medium').length;
    const low = leads.filter(l => l.score === 'low').length;
    return [
      { label: 'High', value: high, color: '#10B981' },
      { label: 'Medium', value: medium, color: '#F59E0B' },
      { label: 'Low', value: low, color: '#EF4444' },
    ];
  }, [leads]);

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 text-white p-8">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Got a new lead?</h1>
          <p className="text-blue-100 mb-6 max-w-lg">
            Did your team just land a new potential lead? Record the lead info here 
            and track your conversion possibility.
          </p>
          <button
            onClick={onAddLead}
            className="inline-flex items-center gap-2 bg-white text-blue-700 px-6 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors shadow-lg"
          >
            <Plus size={20} />
            Record Lead
          </button>
        </div>
        <div className="absolute right-0 top-0 w-1/2 h-full opacity-20">
          <div className="absolute right-10 top-10 w-32 h-32 rounded-full bg-white/20" />
          <div className="absolute right-20 bottom-10 w-24 h-24 rounded-full bg-white/10" />
        </div>
        <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden lg:block">
          <div className="w-48 h-48 bg-white/10 rounded-2xl backdrop-blur-sm flex items-center justify-center">
            <Users size={64} className="text-white/40" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div>
        <h2 className="text-sm font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-4">
          Lead Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Leads */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-700">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-gray-400">Total Leads</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-bold text-slate-800 dark:text-white">{stats.totalLeads}</span>
                  <span className={`flex items-center text-xs font-medium ${stats.totalTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stats.totalTrend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {Math.abs(stats.totalTrend)}%
                  </span>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded-xl">
                <Users size={24} className="text-blue-600" />
              </div>
            </div>
          </div>

          {/* Won Leads */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-700">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-gray-400">Leads Won</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-bold text-slate-800 dark:text-white">{stats.wonLeads}</span>
                  <span className={`flex items-center text-xs font-medium ${stats.wonTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stats.wonTrend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {Math.abs(stats.wonTrend)}%
                  </span>
                </div>
              </div>
              <div className="p-3 bg-green-50 rounded-xl">
                <Target size={24} className="text-green-600" />
              </div>
            </div>
          </div>

          {/* Lost Leads */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-700">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-gray-400">Leads Lost</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-bold text-slate-800 dark:text-white">{stats.lostLeads}</span>
                  <span className={`flex items-center text-xs font-medium ${stats.lostTrend <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stats.lostTrend <= 0 ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                    {Math.abs(stats.lostTrend)}%
                  </span>
                </div>
              </div>
              <div className="p-3 bg-red-50 rounded-xl">
                <XCircle size={24} className="text-red-600" />
              </div>
            </div>
          </div>

          {/* Conversion Rate */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-700">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-gray-400">Conversion Rate</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-bold text-slate-800 dark:text-white">{stats.conversionRate}%</span>
                  <span className={`flex items-center text-xs font-medium ${stats.conversionTrend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stats.conversionTrend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {Math.abs(stats.conversionTrend)}%
                  </span>
                </div>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl">
                <BarChart3 size={24} className="text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lead Score List */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-gray-700 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800 dark:text-white">Probability to Win</h3>
            <button className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Lead list <ArrowRight size={14} />
            </button>
          </div>
          <LeadScoreList leads={leads} onViewLead={onViewLead} />
        </div>

        {/* Donut Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 p-6">
          <h3 className="font-semibold text-slate-800 dark:text-white mb-1">Graphical Representation</h3>
          <p className="text-sm text-slate-500 dark:text-gray-400 mb-4">Conversion Probability</p>
          <DonutChart data={scoreDistribution} total={leads.length} />
          <div className="flex justify-center gap-4 mt-4">
            {scoreDistribution.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-slate-600 dark:text-gray-300">{item.value} {item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-700 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 dark:text-white">Recently Added Customers</h3>
          </div>
          <RecentLeadsList leads={leads} onViewLead={onViewLead} />
        </div>
      </div>
    </div>
  );
}
