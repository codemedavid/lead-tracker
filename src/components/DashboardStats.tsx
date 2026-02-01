import { useEffect } from 'react';
import { Users, Wallet, Clock, AlertCircle, TrendingUp } from 'lucide-react';
import { useLeadStore } from '../stores/leadStore';
import { usePaymentStore } from '../stores/paymentStore';
import { CURRENCY_SYMBOL } from '../types';

export function DashboardStats() {
  const { leads, fetchLeads } = useLeadStore();
  const { fetchPayments, getTotalRevenue, getPendingAmount, getOverdueAmount } = usePaymentStore();

  useEffect(() => {
    fetchLeads();
    fetchPayments();
  }, [fetchLeads, fetchPayments]);

  const totalLeads = leads.length;
  const newLeadsThisMonth = leads.filter(l => {
    const created = new Date(l.created_at);
    const now = new Date();
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  }).length;

  const wonLeads = leads.filter(l => l.status === 'closed_won').length;
  const conversionRate = totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100) : 0;

  const totalRevenue = getTotalRevenue();
  const pendingAmount = getPendingAmount();
  const overdueAmount = getOverdueAmount();

  const stats = [
    {
      label: 'Total Leads',
      value: totalLeads.toString(),
      subtext: `+${newLeadsThisMonth} this month`,
      icon: Users,
      color: 'blue',
      trend: '+12%',
    },
    {
      label: 'Total Revenue',
      value: `${CURRENCY_SYMBOL}${totalRevenue.toLocaleString('en-PH')}`,
      subtext: 'Collected payments',
      icon: Wallet,
      color: 'green',
      trend: '+8%',
    },
    {
      label: 'Pending',
      value: `${CURRENCY_SYMBOL}${pendingAmount.toLocaleString('en-PH')}`,
      subtext: 'Awaiting payment',
      icon: Clock,
      color: 'yellow',
      trend: null,
    },
    {
      label: 'Overdue',
      value: `${CURRENCY_SYMBOL}${overdueAmount.toLocaleString('en-PH')}`,
      subtext: 'Action needed',
      icon: AlertCircle,
      color: 'red',
      trend: null,
    },
    {
      label: 'Conversion Rate',
      value: `${conversionRate}%`,
      subtext: `${wonLeads} deals won`,
      icon: TrendingUp,
      color: 'purple',
      trend: '+5%',
    },
  ];

  const colorClasses: Record<string, { bg: string; text: string; border: string }> = {
    blue: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800' },
    green: { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-600 dark:text-green-400', border: 'border-green-200 dark:border-green-800' },
    yellow: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', text: 'text-yellow-600 dark:text-yellow-400', border: 'border-yellow-200 dark:border-yellow-800' },
    red: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400', border: 'border-red-200 dark:border-red-800' },
    purple: { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800' },
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Dashboard Overview
      </h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const colors = colorClasses[stat.color];
          
          return (
            <div
              key={stat.label}
              className={`bg-white dark:bg-gray-800 rounded-xl p-5 border ${colors.border} shadow-sm hover:shadow-md transition-shadow`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    {stat.label}
                  </p>
                  <p className={`text-2xl font-bold mt-1 ${colors.text}`}>
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    {stat.subtext}
                  </p>
                </div>
                <div className={`p-2 rounded-lg ${colors.bg}`}>
                  <Icon size={20} className={colors.text} />
                </div>
              </div>
              
              {stat.trend && (
                <div className="mt-3 flex items-center">
                  <span className="text-xs font-medium text-green-500 flex items-center">
                    <TrendingUp size={12} className="mr-1" />
                    {stat.trend}
                  </span>
                  <span className="text-xs text-gray-400 ml-2">vs last month</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h3>
        <div className="flex flex-wrap gap-3">
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm font-medium">
            + Add New Lead
          </button>
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors text-sm font-medium">
            View Overdue Payments
          </button>
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors text-sm font-medium">
            Export Report
          </button>
        </div>
      </div>
    </div>
  );
}
