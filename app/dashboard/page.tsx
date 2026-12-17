'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import * as echarts from 'echarts';
import type { EChartsOption, ECElementEvent } from 'echarts';
import { EChart } from '@/components/EChart';
import { useApp } from '@/context/AppContext';
import {
  Briefcase,
  Layers,
  DollarSign,
  FileText,
  User,
  Plus,
  MessageSquare,
  ChevronRight,
  Search,
  Calendar,
  Download,
  Trash2,
  Video,
  X,
  SlidersHorizontal,
  ArrowUpRight,
  Bookmark,
  Check,
} from 'lucide-react';
import { JobApplication, GigOrder } from '@/types';

export type DashboardMode = 'applier' | 'recruiter' | 'gigs';

const STATUS_PILL_STYLES: Record<JobApplication['status'], string> = {
  'Under Review': 'bg-blue-50 text-[#2563eb]',
  Shortlisted: 'bg-emerald-50 text-emerald-700',
  'Interview Scheduled': 'bg-amber-50 text-amber-700',
  'Offer Extended': 'bg-indigo-50 text-indigo-700',
  Declined: 'bg-slate-100 text-slate-600',
};

const WEEKLY_ACTIVITY = [
  { day: 'Mon', views: 14, actions: 2 },
  { day: 'Tue', views: 22, actions: 4 },
  { day: 'Wed', views: 18, actions: 3 },
  { day: 'Thu', views: 31, actions: 5 },
  { day: 'Fri', views: 27, actions: 4 },
  { day: 'Sat', views: 12, actions: 1 },
  { day: 'Sun', views: 19, actions: 3 },
];

const MONTHLY_REVENUE = [
  { month: 'Jul', amount: 1850 },
  { month: 'Aug', amount: 2400 },
  { month: 'Sep', amount: 2150 },
  { month: 'Oct', amount: 3100 },
  { month: 'Nov', amount: 2890 },
  { month: 'Dec', amount: 3450 },
];

export default function DashboardPage() {
  const {
    role,
    setRole,
    applications,
    updateApplicationStatus,
    orders,
    updateOrderStatus,
    gigs,
    jobs,
    savedJobIds,
    savedGigIds,
    setSelectedJob,
    setSelectedGig,
    openApplyModal,
    openPostModal,
    openChatWith,
    showToast,
    currentUser,
    setIsProfileDrawerOpen,
    jobAlerts,
    toggleJobAlert,
    deleteJobAlert,
    setIsJobAlertModalOpen,
    exportCandidatesCSV,
    setIsPersonaModalOpen,
    activePersonaId,
  } = useApp();

  // Controlled 3-Reading Mode State: 'applier' | 'recruiter' | 'gigs'
  const [dashboardMode, setDashboardMode] = useState<DashboardMode>(() => {
    if (activePersonaId === 'sarah-recruiter') return 'recruiter';
    if (activePersonaId === 'elena-designer') return 'gigs';
    return role === 'employer' ? 'recruiter' : 'applier';
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      if (activePersonaId === 'sarah-recruiter') {
        setDashboardMode('recruiter');
      } else if (activePersonaId === 'elena-designer') {
        setDashboardMode('gigs');
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [activePersonaId]);

  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterPanel, setShowFilterPanel] = useState(true);

  // Applier Filters
  const [selectedAppStatuses, setSelectedAppStatuses] = useState<string[]>([]);
  const [expandedAppId, setExpandedAppId] = useState<string | null>(null);

  // Recruiter Filters
  const [selectedCandidateStages, setSelectedCandidateStages] = useState<string[]>([]);

  // Gigs Filters
  const [selectedOrderStatuses, setSelectedOrderStatuses] = useState<string[]>([]);
  const [minOrderPrice, setMinOrderPrice] = useState<number>(0);

  // Modals
  const [interviewModalCandidate, setInterviewModalCandidate] = useState<JobApplication | null>(null);
  const [interviewDate, setInterviewDate] = useState('2026-12-20T14:00');
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('850');

  const toggleInList = (list: string[], value: string, setter: (next: string[]) => void) => {
    if (list.includes(value)) {
      setter(list.filter((item) => item !== value));
    } else {
      setter([...list, value]);
    }
  };

  const resetActiveFilters = () => {
    setSearchQuery('');
    if (dashboardMode === 'applier') setSelectedAppStatuses([]);
    if (dashboardMode === 'recruiter') setSelectedCandidateStages([]);
    if (dashboardMode === 'gigs') {
      setSelectedOrderStatuses([]);
      setMinOrderPrice(0);
    }
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    setIsWithdrawOpen(false);
    showToast(`Transfer of $${withdrawAmount}.00 initiated to checking •••• 8904.`, 'success');
  };

  const handleScheduleInterview = () => {
    if (interviewModalCandidate) {
      updateApplicationStatus(interviewModalCandidate.id, 'Interview Scheduled');
      setInterviewModalCandidate(null);
      showToast(`Interview scheduled with ${interviewModalCandidate.applicantName}.`, 'success');
    }
  };

  const filteredApplications = useMemo(() => {
    return applications.filter((a) => {
      if (selectedAppStatuses.length > 0 && !selectedAppStatuses.includes(a.status)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          a.jobTitle.toLowerCase().includes(q) ||
          a.company.toLowerCase().includes(q) ||
          a.status.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [applications, selectedAppStatuses, searchQuery]);

  const filteredCandidates = useMemo(() => {
    return applications.filter((app) => {
      if (selectedCandidateStages.length > 0 && !selectedCandidateStages.includes(app.status)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          app.applicantName.toLowerCase().includes(q) ||
          app.jobTitle.toLowerCase().includes(q) ||
          app.applicantEmail.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [applications, selectedCandidateStages, searchQuery]);

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      if (selectedOrderStatuses.length > 0 && !selectedOrderStatuses.includes(ord.status)) {
        return false;
      }
      if (ord.price < minOrderPrice) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ord.gigTitle.toLowerCase().includes(q) ||
          ord.sellerName.toLowerCase().includes(q) ||
          ord.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, selectedOrderStatuses, minOrderPrice, searchQuery]);

  const getStepperStatusIndex = (status: JobApplication['status']) => {
    switch (status) {
      case 'Under Review':
        return 1;
      case 'Shortlisted':
        return 2;
      case 'Interview Scheduled':
        return 3;
      case 'Offer Extended':
        return 4;
      case 'Declined':
        return -1;
      default:
        return 0;
    }
  };

  const scheduledInterviews = useMemo(
    () => applications.filter((a) => a.status === 'Interview Scheduled'),
    [applications]
  );

  const savedJobs = useMemo(
    () => jobs.filter((j) => savedJobIds.includes(j.id)),
    [jobs, savedJobIds]
  );

  const savedGigs = useMemo(
    () => gigs.filter((g) => savedGigIds.includes(g.id)),
    [gigs, savedGigIds]
  );

  const stageCounts = useMemo(() => {
    return {
      'Under Review': applications.filter((a) => a.status === 'Under Review').length,
      Shortlisted: applications.filter((a) => a.status === 'Shortlisted').length,
      'Interview Scheduled': applications.filter((a) => a.status === 'Interview Scheduled').length,
      'Offer Extended': applications.filter((a) => a.status === 'Offer Extended').length,
    };
  }, [applications]);

  const escrowTotal = useMemo(
    () => orders.filter((o) => o.status !== 'Completed').reduce((sum, o) => sum + o.price, 0),
    [orders]
  );

  // ================= APACHE ECHARTS OPTIONS =================
  const applierChartOption = useMemo<EChartsOption>(
    () => ({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#18181b',
        borderColor: '#3f3f46',
        textStyle: { color: '#f4f4f5', fontSize: 12 },
        axisPointer: { type: 'shadow' },
      },
      legend: {
        top: 0,
        right: 0,
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: '#a1a1aa', fontSize: 11 },
      },
      grid: { left: 28, right: 16, top: 34, bottom: 24 },
      xAxis: {
        type: 'category',
        data: WEEKLY_ACTIVITY.map((d) => d.day),
        axisLine: { lineStyle: { color: '#27272a' } },
        axisLabel: { color: '#a1a1aa', fontSize: 11 },
        axisTick: { show: false },
      },
      yAxis: [
        {
          type: 'value',
          splitLine: { lineStyle: { color: '#27272a', type: 'dashed' } },
          axisLabel: { color: '#71717a', fontSize: 10 },
        },
        {
          type: 'value',
          show: false,
          max: 8,
        },
      ],
      series: [
        {
          name: 'Profile Views',
          type: 'bar',
          barWidth: 18,
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#3b82f6' },
              { offset: 1, color: '#1d4ed8' },
            ]),
          },
          data: WEEKLY_ACTIVITY.map((d) => d.views),
        },
        {
          name: 'Recruiter Actions',
          type: 'line',
          yAxisIndex: 1,
          smooth: true,
          symbol: 'circle',
          symbolSize: 7,
          lineStyle: { color: '#f97316', width: 2.5 },
          itemStyle: { color: '#f97316', borderColor: '#09090b', borderWidth: 2 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(249, 115, 22, 0.35)' },
              { offset: 1, color: 'rgba(249, 115, 22, 0.0)' },
            ]),
          },
          data: WEEKLY_ACTIVITY.map((d) => d.actions),
        },
      ],
    }),
    []
  );

  const recruiterChartOption = useMemo<EChartsOption>(() => {
    const stages: Array<{ key: keyof typeof stageCounts; label: string; color: string }> = [
      { key: 'Under Review', label: 'Under Review', color: '#3b82f6' },
      { key: 'Shortlisted', label: 'Shortlisted', color: '#10b981' },
      { key: 'Interview Scheduled', label: 'Interview', color: '#f97316' },
      { key: 'Offer Extended', label: 'Offers', color: '#8b5cf6' },
    ];

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#18181b',
        borderColor: '#3f3f46',
        textStyle: { color: '#f4f4f5', fontSize: 12 },
        axisPointer: { type: 'shadow' },
      },
      grid: { left: 90, right: 28, top: 14, bottom: 22 },
      xAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: '#27272a', type: 'dashed' } },
        axisLabel: { color: '#71717a', fontSize: 10 },
      },
      yAxis: {
        type: 'category',
        inverse: true,
        data: stages.map((s) => s.label),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: '#e4e4e7', fontSize: 11, fontWeight: 600 },
      },
      series: [
        {
          name: 'Candidates',
          type: 'bar',
          barWidth: 18,
          cursor: 'pointer',
          label: {
            show: true,
            position: 'right',
            color: '#e4e4e7',
            fontSize: 11,
            fontWeight: 700,
          },
          data: stages.map((s) => {
            const isSelected = selectedCandidateStages.includes(s.key);
            return {
              value: stageCounts[s.key],
              stageKey: s.key,
              itemStyle: {
                borderRadius: [0, 4, 4, 0],
                color: s.color,
                opacity: selectedCandidateStages.length === 0 || isSelected ? 1 : 0.35,
              },
            };
          }),
        },
      ],
    };
  }, [stageCounts, selectedCandidateStages]);

  const handleRecruiterChartClick = (params: ECElementEvent) => {
    const dataObj = params.data as { stageKey?: string } | undefined;
    if (dataObj?.stageKey) {
      toggleInList(
        selectedCandidateStages,
        dataObj.stageKey,
        setSelectedCandidateStages
      );
    }
  };

  const gigsChartOption = useMemo<EChartsOption>(
    () => ({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#18181b',
        borderColor: '#3f3f46',
        textStyle: { color: '#f4f4f5', fontSize: 12 },
        valueFormatter: (value) => `$${Number(value).toLocaleString()}`,
      },
      legend: {
        top: 0,
        right: 0,
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: '#a1a1aa', fontSize: 11 },
      },
      grid: { left: 44, right: 16, top: 34, bottom: 24 },
      xAxis: {
        type: 'category',
        data: MONTHLY_REVENUE.map((m) => m.month),
        axisLine: { lineStyle: { color: '#27272a' } },
        axisLabel: { color: '#a1a1aa', fontSize: 11 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#27272a', type: 'dashed' } },
        axisLabel: {
          color: '#71717a',
          fontSize: 10,
          formatter: (val: number) => `$${(val / 1000).toFixed(1)}k`,
        },
      },
      series: [
        {
          name: 'Released Payouts',
          type: 'bar',
          barWidth: 20,
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#10b981' },
              { offset: 1, color: '#059669' },
            ]),
          },
          data: MONTHLY_REVENUE.map((m) => m.amount),
        },
        {
          name: 'Escrow Volume',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: { color: '#f97316', width: 2.5 },
          itemStyle: { color: '#f97316', borderColor: '#09090b', borderWidth: 2 },
          data: MONTHLY_REVENUE.map((m, idx) =>
            idx === MONTHLY_REVENUE.length - 1 ? m.amount + escrowTotal : Math.round(m.amount * 1.18)
          ),
        },
      ],
    }),
    [escrowTotal]
  );

  const gigsDonutOption = useMemo<EChartsOption>(() => {
    const statusMap: Record<string, number> = {
      'In Progress': 0,
      'Reviewing Delivery': 0,
      'Revision Requested': 0,
      Completed: 0,
    };
    orders.forEach((o) => {
      statusMap[o.status] = (statusMap[o.status] || 0) + 1;
    });

    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: '#18181b',
        borderColor: '#3f3f46',
        textStyle: { color: '#f4f4f5', fontSize: 11 },
      },
      series: [
        {
          name: 'Orders',
          type: 'pie',
          radius: ['52%', '78%'],
          avoidLabelOverlap: true,
          itemStyle: { borderRadius: 3, borderColor: '#ffffff', borderWidth: 2 },
          label: { show: false },
          data: [
            { value: statusMap['In Progress'], name: 'In Progress', itemStyle: { color: '#2563eb' } },
            { value: statusMap['Reviewing Delivery'], name: 'Reviewing', itemStyle: { color: '#f97316' } },
            { value: statusMap['Revision Requested'], name: 'Revisions', itemStyle: { color: '#e11d48' } },
            { value: statusMap.Completed, name: 'Completed', itemStyle: { color: '#10b981' } },
          ].filter((d) => d.value > 0),
        },
      ],
    };
  }, [orders]);

  const activeItemCount =
    dashboardMode === 'applier'
      ? filteredApplications.length
      : dashboardMode === 'recruiter'
      ? filteredCandidates.length
      : filteredOrders.length;

  return (
    <div className="min-h-screen bg-[#f4f6fa] pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* ============================================================== */}
          {/* LEFT RAIL: Profile + 3-Reading Selector + Recent Status        */}
          {/* ============================================================== */}
          <aside className="lg:col-span-3 space-y-4">
            {/* 1. Profile Card */}
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] p-5 relative text-center space-y-3.5">
              <button
                onClick={() => setIsPersonaModalOpen(true)}
                className="absolute top-3.5 right-3.5 w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/80 text-zinc-500 hover:text-zinc-900 hover:bg-slate-100 flex items-center justify-center transition-colors"
                title="Switch demo account"
              >
                <Briefcase className="w-4 h-4" />
              </button>

              <div className="pt-1 flex flex-col items-center space-y-2">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=160&auto=format&fit=crop&q=80'}
                    alt={currentUser?.name || 'Alex Mercer'}
                    className="w-16 h-16 rounded-full object-cover border border-slate-200"
                  />
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                </div>
                <div>
                  <h1 className="text-sm font-bold text-zinc-900 tracking-tight">
                    {currentUser?.name || 'Alex Mercer'}
                  </h1>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {currentUser?.title || 'Senior Software Engineer'}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-zinc-500">
                  <span>Profile strength</span>
                  <span className="font-semibold text-zinc-800 tabular-nums">
                    {currentUser?.profileCompleteness || 85}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-sm bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#2563eb]"
                    style={{ width: `${currentUser?.profileCompleteness || 85}%` }}
                  />
                </div>
              </div>

              <button
                onClick={() => setIsProfileDrawerOpen(true)}
                className="w-full py-2 px-4 rounded-lg border border-slate-200 text-xs font-semibold text-zinc-800 hover:bg-slate-50 transition-colors"
              >
                View Resume
              </button>
            </div>

            {/* 2. Controlled Workspace Views (3-tile selector) */}
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-zinc-900">Workspace View</h2>
                <span className="text-[11px] text-zinc-400">Mode</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDashboardMode('applier');
                    setRole('freelancer');
                  }}
                  className={`p-2.5 rounded-lg text-left transition-all flex flex-col justify-between min-h-[88px] ${
                    dashboardMode === 'applier'
                      ? 'bg-gradient-to-br from-[#ff8a3d] to-[#f97316] text-white shadow-sm'
                      : 'bg-[#f8fafc] border border-slate-200/70 text-zinc-800 hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center ${
                      dashboardMode === 'applier'
                        ? 'bg-white/20 text-white'
                        : 'bg-white border border-slate-200/80 text-zinc-500'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <div className="pt-2">
                    <span className="text-sm font-bold block tabular-nums leading-tight">
                      {applications.length}
                    </span>
                    <span
                      className={`text-[11px] block mt-0.5 ${
                        dashboardMode === 'applier' ? 'text-orange-50' : 'text-zinc-500'
                      }`}
                    >
                      Applier
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDashboardMode('recruiter');
                    setRole('employer');
                  }}
                  className={`p-2.5 rounded-lg text-left transition-all flex flex-col justify-between min-h-[88px] ${
                    dashboardMode === 'recruiter'
                      ? 'bg-gradient-to-br from-[#ff8a3d] to-[#f97316] text-white shadow-sm'
                      : 'bg-[#f8fafc] border border-slate-200/70 text-zinc-800 hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center ${
                      dashboardMode === 'recruiter'
                        ? 'bg-white/20 text-white'
                        : 'bg-white border border-slate-200/80 text-zinc-500'
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                  </div>
                  <div className="pt-2">
                    <span className="text-sm font-bold block tabular-nums leading-tight">
                      {jobs.length}
                    </span>
                    <span
                      className={`text-[11px] block mt-0.5 ${
                        dashboardMode === 'recruiter' ? 'text-orange-50' : 'text-zinc-500'
                      }`}
                    >
                      Recruiter
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setDashboardMode('gigs')}
                  className={`p-2.5 rounded-lg text-left transition-all flex flex-col justify-between min-h-[88px] ${
                    dashboardMode === 'gigs'
                      ? 'bg-gradient-to-br from-[#ff8a3d] to-[#f97316] text-white shadow-sm'
                      : 'bg-[#f8fafc] border border-slate-200/70 text-zinc-800 hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center ${
                      dashboardMode === 'gigs'
                        ? 'bg-white/20 text-white'
                        : 'bg-white border border-slate-200/80 text-zinc-500'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <div className="pt-2">
                    <span className="text-sm font-bold block tabular-nums leading-tight">
                      {orders.length}
                    </span>
                    <span
                      className={`text-[11px] block mt-0.5 ${
                        dashboardMode === 'gigs' ? 'text-orange-50' : 'text-zinc-500'
                      }`}
                    >
                      Gigs
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* 3. Recent Status Card */}
            <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] p-4 space-y-3">
              <h2 className="text-xs font-bold text-zinc-900">Recent Status</h2>

              <div className="space-y-2.5">
                {dashboardMode === 'gigs' ? (
                  orders.slice(0, 3).map((ord) => (
                    <div key={ord.id} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-zinc-700 font-semibold text-[11px] flex items-center justify-center shrink-0">
                          {ord.sellerName.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-zinc-900 truncate">
                            {ord.gigTitle}
                          </p>
                          <p className="text-[11px] text-zinc-400 truncate">{ord.sellerName}</p>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                          ord.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : ord.status === 'Reviewing Delivery'
                            ? 'bg-amber-50 text-amber-700'
                            : ord.status === 'Revision Requested'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-blue-50 text-[#2563eb]'
                        }`}
                      >
                        {ord.status === 'Reviewing Delivery' ? 'In review' : ord.status}
                      </span>
                    </div>
                  ))
                ) : (
                  applications.slice(0, 3).map((app) => (
                    <div key={app.id} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-slate-100 text-zinc-700 font-semibold text-[11px] flex items-center justify-center shrink-0">
                          {app.company.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-zinc-900 truncate">
                            {dashboardMode === 'recruiter' ? app.applicantName : app.jobTitle}
                          </p>
                          <p className="text-[11px] text-zinc-400 truncate">
                            {dashboardMode === 'recruiter' ? app.jobTitle : app.company}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                          STATUS_PILL_STYLES[app.status]
                        }`}
                      >
                        {app.status === 'Interview Scheduled'
                          ? 'Interview'
                          : app.status === 'Under Review'
                          ? 'On process'
                          : app.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>

          {/* ============================================================== */}
          {/* CENTER COLUMN: Search + Apache ECharts + Operational Cards     */}
          {/* ============================================================== */}
          <main className={`${showFilterPanel ? 'lg:col-span-6' : 'lg:col-span-9'} space-y-5`}>
            {/* Top Search Bar + Filter Button */}
            <div className="flex items-center gap-2.5">
              <div className="relative flex-1 bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)]">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    dashboardMode === 'applier'
                      ? 'Search your applications or company...'
                      : dashboardMode === 'recruiter'
                      ? 'Search candidate name, email, or role...'
                      : 'Search gig orders, clients, or order ID...'
                  }
                  className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm text-zinc-900 placeholder-zinc-400 bg-transparent rounded-xl focus:outline-none"
                />
                <Search className="w-4 h-4 text-[#f97316] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <button
                type="button"
                onClick={() => setShowFilterPanel((prev) => !prev)}
                className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 ${
                  showFilterPanel
                    ? 'bg-[#2563eb] text-white hover:bg-[#1d4ed8]'
                    : 'bg-white text-zinc-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter</span>
              </button>
            </div>

            {/* ================= APACHE ECHARTS ANALYTICS PER MODE ================= */}
            {dashboardMode === 'applier' && (
              <div className="bg-zinc-950 text-white rounded-xl p-5 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#ff8a3d]">
                      Candidate Momentum
                    </span>
                    <h2 className="text-sm sm:text-base font-bold mt-0.5">
                      Weekly profile views &amp; recruiter actions
                    </h2>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="text-base font-bold text-white block">
                      {WEEKLY_ACTIVITY.reduce((s, d) => s + d.views, 0)} views
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      {WEEKLY_ACTIVITY.reduce((s, d) => s + d.actions, 0)} actions (7d)
                    </span>
                  </div>
                </div>

                <EChart option={applierChartOption} height={185} />
              </div>
            )}

            {dashboardMode === 'recruiter' && (
              <div className="bg-zinc-950 text-white rounded-xl p-5 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#60a5fa]">
                      ATS Conversion Funnel
                    </span>
                    <h2 className="text-sm sm:text-base font-bold mt-0.5">
                      Click any stage bar to filter pipeline
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedCandidateStages.length > 0 && (
                      <button
                        onClick={() => setSelectedCandidateStages([])}
                        className="px-2.5 py-1.5 rounded-lg bg-zinc-800 text-[11px] font-semibold text-zinc-200 hover:bg-zinc-700"
                      >
                        Clear stage
                      </button>
                    )}
                    <button
                      onClick={exportCandidatesCSV}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-xs font-semibold text-white transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#60a5fa]" />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                <EChart
                  option={recruiterChartOption}
                  height={175}
                  onChartClick={handleRecruiterChartClick}
                />
              </div>
            )}

            {dashboardMode === 'gigs' && (
              <div className="bg-zinc-950 text-white rounded-xl p-5 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                      Revenue &amp; Escrow Pulse
                    </span>
                    <h2 className="text-sm sm:text-base font-bold mt-0.5">
                      6-month released payouts vs. escrow volume
                    </h2>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="text-base font-bold text-white block">$3,450</span>
                    <span className="text-[11px] text-emerald-400">
                      +${escrowTotal.toLocaleString()} in escrow
                    </span>
                  </div>
                </div>

                <EChart option={gigsChartOption} height={185} />
              </div>
            )}

            {/* Section Results Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <div className="flex items-baseline gap-2">
                <h2 className="text-base font-bold text-zinc-900 tracking-tight">
                  {dashboardMode === 'applier'
                    ? 'Applier Pipeline'
                    : dashboardMode === 'recruiter'
                    ? 'Candidate Pipeline'
                    : 'Active Gig Orders'}
                </h2>
                <span className="text-xs text-zinc-400">
                  {dashboardMode === 'applier'
                    ? 'Applications'
                    : dashboardMode === 'recruiter'
                    ? 'ATS'
                    : 'Escrow'}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-zinc-500">
                <span>
                  Showing{' '}
                  <strong className="text-[#f97316] font-semibold tabular-nums">
                    {activeItemCount}
                  </strong>{' '}
                  {dashboardMode === 'applier'
                    ? 'Applications'
                    : dashboardMode === 'recruiter'
                    ? 'Candidates'
                    : 'Orders'}
                </span>

                <button
                  onClick={() =>
                    openPostModal(
                      dashboardMode === 'gigs'
                        ? 'gig'
                        : dashboardMode === 'recruiter'
                        ? 'job'
                        : undefined
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-[11px] font-semibold hover:bg-zinc-800"
                >
                  <Plus className="w-3 h-3" />
                  <span>Post an opportunity</span>
                </button>
              </div>
            </div>

            {/* ================= READING 1: APPLIER ================= */}
            {dashboardMode === 'applier' && (
              <div className="space-y-3.5">
                {filteredApplications.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200/80 p-10 text-center space-y-3">
                    <p className="text-sm font-semibold text-zinc-800">
                      No applications match your filter
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={resetActiveFilters}
                        className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-zinc-700 hover:bg-slate-50"
                      >
                        Reset filters
                      </button>
                      <Link
                        href="/jobs"
                        className="px-3.5 py-2 rounded-lg bg-[#2563eb] text-white text-xs font-semibold hover:bg-[#1d4ed8]"
                      >
                        Browse jobs
                      </Link>
                    </div>
                  </div>
                ) : (
                  filteredApplications.map((app) => {
                    const stepIdx = getStepperStatusIndex(app.status);
                    const isExpanded = expandedAppId === app.id;

                    return (
                      <div
                        key={app.id}
                        className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] p-5 space-y-3 transition-shadow hover:shadow-md"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center font-bold text-xs text-zinc-700 shrink-0">
                              {app.company.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0 space-y-0.5">
                              <h3 className="text-sm font-bold text-zinc-900 truncate">
                                {app.jobTitle}
                              </h3>
                              <p className="text-xs text-zinc-400">
                                <span className="text-zinc-600 font-medium">{app.company}</span> ·
                                Applied {app.appliedDate}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => openChatWith(app.company, '')}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-[#2563eb] hover:bg-slate-50 transition-colors"
                              title="Message hiring team"
                            >
                              <MessageSquare className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setExpandedAppId(isExpanded ? null : app.id)}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-slate-50 transition-colors"
                              title="View progress timeline"
                            >
                              <ChevronRight
                                className={`w-4 h-4 transition-transform ${
                                  isExpanded ? 'rotate-90 text-[#2563eb]' : ''
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">
                          {app.coverLetter ||
                            `Submitted resume (${app.resumeFileName}) with ${app.yearsExperience} years of relevant engineering experience.`}
                        </p>

                        {isExpanded && (
                          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/70 space-y-2">
                            <span className="text-[11px] font-semibold text-zinc-500 block">
                              Application timeline
                            </span>
                            <div className="grid grid-cols-4 gap-2 text-xs">
                              {[
                                { label: 'Submitted', index: 0 },
                                { label: 'In review', index: 1 },
                                { label: 'Shortlisted', index: 2 },
                                { label: 'Interview', index: 3 },
                              ].map((step) => {
                                const isCompleted = stepIdx >= step.index;
                                return (
                                  <div key={step.label} className="space-y-1">
                                    <div
                                      className={`h-1.5 rounded-sm ${
                                        isCompleted ? 'bg-[#2563eb]' : 'bg-slate-200'
                                      }`}
                                    />
                                    <span
                                      className={`text-[11px] block ${
                                        isCompleted ? 'font-semibold text-zinc-800' : 'text-zinc-400'
                                      }`}
                                    >
                                      {step.label}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-zinc-600">
                              {app.resumeFileName}
                            </span>
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-zinc-600 tabular-nums">
                              {app.yearsExperience}y+ exp
                            </span>
                          </div>

                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded-md ${
                              STATUS_PILL_STYLES[app.status]
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* Saved Opportunities Quick-Apply Tray */}
                {(savedJobs.length > 0 || savedGigs.length > 0) && (
                  <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bookmark className="w-4 h-4 text-[#f97316]" />
                        <h3 className="text-xs font-bold text-zinc-900">
                          Saved for Quick Action ({savedJobs.length + savedGigs.length})
                        </h3>
                      </div>
                      <Link
                        href="/saved"
                        className="text-xs font-semibold text-[#2563eb] hover:underline"
                      >
                        Manage saved
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {savedJobs.slice(0, 2).map((job) => (
                        <div
                          key={job.id}
                          onClick={() => setSelectedJob(job)}
                          className="p-3 rounded-lg bg-[#f8fafc] border border-slate-200/70 hover:border-slate-300 cursor-pointer flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-zinc-900 truncate">{job.title}</p>
                            <p className="text-[11px] text-zinc-500 truncate">{job.company}</p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openApplyModal(job);
                            }}
                            className="px-2.5 py-1 rounded-md bg-[#2563eb] text-white text-[11px] font-semibold shrink-0"
                          >
                            Apply
                          </button>
                        </div>
                      ))}
                      {savedGigs.slice(0, 2).map((gig) => (
                        <div
                          key={gig.id}
                          onClick={() => setSelectedGig(gig)}
                          className="p-3 rounded-lg bg-[#f8fafc] border border-slate-200/70 hover:border-slate-300 cursor-pointer flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-zinc-900 truncate">{gig.title}</p>
                            <p className="text-[11px] text-zinc-500 tabular-nums">
                              From ${gig.startingPrice}
                            </p>
                          </div>
                          <span className="text-[11px] font-semibold text-[#f97316] shrink-0">
                            Inspect
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= READING 2: RECRUITER ================= */}
            {dashboardMode === 'recruiter' && (
              <div className="space-y-3.5">
                {filteredCandidates.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200/80 p-10 text-center space-y-3">
                    <p className="text-sm font-semibold text-zinc-800">
                      No candidates match your filter
                    </p>
                    <button
                      onClick={resetActiveFilters}
                      className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-zinc-700 hover:bg-slate-50"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  filteredCandidates.map((app) => (
                    <div
                      key={app.id}
                      className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] p-5 space-y-3 transition-shadow hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#2563eb] flex items-center justify-center font-bold text-xs shrink-0">
                            {app.applicantName
                              .split(' ')
                              .map((n) => n[0])
                              .join('')
                              .slice(0, 2)}
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <h3 className="text-sm font-bold text-zinc-900 truncate">
                              {app.applicantName}
                            </h3>
                            <p className="text-xs text-zinc-400 truncate">
                              <span className="text-zinc-600 font-medium">{app.jobTitle}</span> ·{' '}
                              {app.applicantEmail}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => openChatWith(app.applicantName, '')}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-[#2563eb] hover:bg-slate-50 transition-colors"
                            title="Message candidate"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => showToast(`Downloading ${app.resumeFileName}...`, 'info')}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-slate-50 transition-colors"
                            title={`Download ${app.resumeFileName}`}
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2">
                        {app.coverLetter ||
                          `Applied on ${app.appliedDate} with ${app.yearsExperience} years of experience.`}
                      </p>

                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            onClick={() => updateApplicationStatus(app.id, 'Shortlisted')}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors inline-flex items-center gap-1 ${
                              app.status === 'Shortlisted'
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-white border-slate-200 text-zinc-600 hover:border-emerald-300 hover:text-emerald-700'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                            <span>Shortlist</span>
                          </button>

                          <select
                            value={app.status}
                            onChange={(e) =>
                              updateApplicationStatus(
                                app.id,
                                e.target.value as JobApplication['status']
                              )
                            }
                            className="px-2.5 py-1 text-[11px] border border-slate-200 rounded-md bg-white text-zinc-800 font-semibold focus:outline-none"
                          >
                            <option value="Under Review">Under Review</option>
                            <option value="Shortlisted">Shortlisted</option>
                            <option value="Interview Scheduled">Interview Scheduled</option>
                            <option value="Offer Extended">Offer Extended</option>
                            <option value="Declined">Declined</option>
                          </select>
                        </div>

                        <button
                          onClick={() => setInterviewModalCandidate(app)}
                          className="px-3 py-1.5 rounded-lg bg-[#2563eb] text-white text-xs font-semibold hover:bg-[#1d4ed8] transition-colors inline-flex items-center gap-1"
                        >
                          <Calendar className="w-3 h-3" />
                          <span>Schedule</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ================= READING 3: GIGS ================= */}
            {dashboardMode === 'gigs' && (
              <div className="space-y-3.5">
                {filteredOrders.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200/80 p-10 text-center space-y-3">
                    <p className="text-sm font-semibold text-zinc-800">
                      No gig orders match your filter
                    </p>
                    <button
                      onClick={resetActiveFilters}
                      className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-zinc-700 hover:bg-slate-50"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  filteredOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] p-5 space-y-3 transition-shadow hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-orange-50 text-[#f97316] flex items-center justify-center font-bold text-xs shrink-0">
                            <Layers className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <h3 className="text-sm font-bold text-zinc-900 truncate">
                              {ord.gigTitle}
                            </h3>
                            <p className="text-xs text-zinc-400">
                              <span className="text-zinc-600 font-medium">{ord.sellerName}</span> ·
                              Due {ord.dueDate}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => openChatWith(ord.sellerName, '')}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-[#2563eb] hover:bg-slate-50 transition-colors shrink-0"
                          title="Message client"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] text-zinc-500">
                          <span>Milestone delivery</span>
                          <span className="font-semibold text-zinc-800 tabular-nums">
                            {ord.progressPercentage}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-sm bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-[#2563eb] transition-all duration-300"
                            style={{ width: `${ord.progressPercentage}%` }}
                          />
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-zinc-600 font-mono">
                            #{ord.id}
                          </span>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-zinc-600 capitalize">
                            {ord.packageTier}
                          </span>
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              updateOrderStatus(ord.id, e.target.value as GigOrder['status'])
                            }
                            className="px-2 py-0.5 text-[11px] border border-slate-200 rounded-md bg-white text-zinc-800 font-semibold focus:outline-none"
                          >
                            <option value="In Progress">In Progress</option>
                            <option value="Reviewing Delivery">Reviewing Delivery</option>
                            <option value="Revision Requested">Revision Requested</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-2 ml-auto">
                          {ord.status !== 'Completed' && (
                            <button
                              onClick={() => updateOrderStatus(ord.id, 'Completed')}
                              className="px-2.5 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-semibold transition-colors"
                            >
                              Mark complete
                            </button>
                          )}
                          <div className="text-right tabular-nums">
                            <span className="text-sm font-bold text-zinc-900">${ord.price}</span>
                            <span className="text-[11px] text-zinc-400 ml-1">/escrow</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {/* Published Services Strip */}
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-zinc-900">Your Listed Gigs</h3>
                    <button
                      onClick={() => openPostModal('gig')}
                      className="text-xs font-semibold text-[#2563eb] hover:underline"
                    >
                      List new gig
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {gigs.slice(0, 4).map((gig) => (
                      <div
                        key={gig.id}
                        onClick={() => setSelectedGig(gig)}
                        className="p-2.5 rounded-lg border border-slate-200/70 bg-[#f8fafc] hover:border-slate-300 cursor-pointer flex items-center gap-3 transition-colors"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={gig.thumbnail}
                          alt={gig.title}
                          className="w-11 h-11 rounded-md object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="text-xs font-semibold text-zinc-900 truncate">
                            {gig.title}
                          </h4>
                          <p className="text-[11px] text-zinc-500 tabular-nums mt-0.5">
                            From ${gig.startingPrice} · {gig.ordersInQueue || 1} in queue
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </main>

          {/* ============================================================== */}
          {/* RIGHT RAIL: Filter + Contextual Action Controls                */}
          {/* ============================================================== */}
          {showFilterPanel && (
            <aside className="lg:col-span-3">
              <div className="bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_4px_rgba(15,23,42,0.03)] p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-zinc-900">Filter</h2>
                  <button
                    onClick={resetActiveFilters}
                    className="p-1 rounded-md text-zinc-400 hover:text-zinc-800 hover:bg-slate-50 transition-colors"
                    title="Clear filters"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {dashboardMode === 'applier' && (
                  <>
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-zinc-800 block">
                        Application Status
                      </span>
                      <div className="p-3 rounded-lg bg-[#f8fafc] border border-slate-100 space-y-2">
                        {(
                          [
                            'Under Review',
                            'Shortlisted',
                            'Interview Scheduled',
                            'Offer Extended',
                          ] as const
                        ).map((status) => (
                          <label
                            key={status}
                            className="flex items-center gap-2.5 text-xs text-zinc-700 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedAppStatuses.includes(status)}
                              onChange={() =>
                                toggleInList(selectedAppStatuses, status, setSelectedAppStatuses)
                              }
                              className="w-3.5 h-3.5 rounded border-slate-300 accent-[#2563eb]"
                            />
                            <span>{status}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <span className="text-xs font-semibold text-zinc-800 block">
                        Next Interview
                      </span>
                      {scheduledInterviews.length > 0 ? (
                        <div className="p-3 rounded-lg bg-[#f8fafc] border border-slate-100 space-y-2.5">
                          <div>
                            <p className="text-xs font-bold text-zinc-900">
                              {scheduledInterviews[0].company}
                            </p>
                            <p className="text-[11px] text-zinc-500 mt-0.5">
                              {scheduledInterviews[0].jobTitle}
                            </p>
                          </div>
                          <button
                            onClick={() => showToast('Opening video interview link...', 'info')}
                            className="w-full py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>Join call</span>
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-400">No interviews scheduled yet.</p>
                      )}
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-800">Job Alerts</span>
                        <button
                          onClick={() => setIsJobAlertModalOpen(true)}
                          className="text-[11px] font-semibold text-[#2563eb] hover:underline"
                        >
                          New alert
                        </button>
                      </div>
                      <div className="space-y-2">
                        {jobAlerts.slice(0, 3).map((alert) => (
                          <div
                            key={alert.id}
                            className="p-2.5 rounded-lg bg-[#f8fafc] border border-slate-100 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-zinc-800 truncate">
                                {alert.keyword}
                              </p>
                              <p className="text-[10px] text-zinc-400">{alert.frequency}</p>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => toggleJobAlert(alert.id)}
                                className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-zinc-600"
                              >
                                {alert.active ? 'On' : 'Off'}
                              </button>
                              <button
                                onClick={() => deleteJobAlert(alert.id)}
                                className="p-1 text-zinc-400 hover:text-rose-600"
                                title="Delete alert"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {dashboardMode === 'recruiter' && (
                  <>
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-zinc-800 block">
                        Pipeline Stage
                      </span>
                      <div className="p-3 rounded-lg bg-[#f8fafc] border border-slate-100 space-y-2">
                        {(
                          [
                            'Under Review',
                            'Shortlisted',
                            'Interview Scheduled',
                            'Offer Extended',
                            'Declined',
                          ] as const
                        ).map((stage) => (
                          <label
                            key={stage}
                            className="flex items-center gap-2.5 text-xs text-zinc-700 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedCandidateStages.includes(stage)}
                              onChange={() =>
                                toggleInList(
                                  selectedCandidateStages,
                                  stage,
                                  setSelectedCandidateStages
                                )
                              }
                              className="w-3.5 h-3.5 rounded border-slate-300 accent-[#2563eb]"
                            />
                            <span>{stage}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-800">
                          Open Requisitions
                        </span>
                        <Link
                          href="/jobs"
                          className="text-[11px] font-semibold text-[#2563eb] hover:underline inline-flex items-center gap-0.5"
                        >
                          <span>All</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </Link>
                      </div>
                      <div className="space-y-2">
                        {jobs.slice(0, 3).map((j) => (
                          <div
                            key={j.id}
                            onClick={() => setSelectedJob(j)}
                            className="p-2.5 rounded-lg bg-[#f8fafc] border border-slate-100 hover:border-slate-200 cursor-pointer space-y-1 transition-colors"
                          >
                            <p className="text-xs font-semibold text-zinc-900 truncate">
                              {j.title}
                            </p>
                            <div className="flex items-center justify-between text-[11px] text-zinc-500 tabular-nums">
                              <span>{j.applicantsCount} applicants</span>
                              <span>
                                ${(j.salaryMin / 1000).toFixed(0)}k–${(j.salaryMax / 1000).toFixed(0)}k
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {dashboardMode === 'gigs' && (
                  <>
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-zinc-800 block">
                        Order Status
                      </span>
                      <div className="p-3 rounded-lg bg-[#f8fafc] border border-slate-100 space-y-2">
                        {(
                          [
                            'In Progress',
                            'Reviewing Delivery',
                            'Revision Requested',
                            'Completed',
                          ] as const
                        ).map((status) => (
                          <label
                            key={status}
                            className="flex items-center gap-2.5 text-xs text-zinc-700 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedOrderStatuses.includes(status)}
                              onChange={() =>
                                toggleInList(
                                  selectedOrderStatuses,
                                  status,
                                  setSelectedOrderStatuses
                                )
                              }
                              className="w-3.5 h-3.5 rounded border-slate-300 accent-[#2563eb]"
                            />
                            <span>{status}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-800">Minimum Value</span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-zinc-800 font-semibold tabular-nums text-[11px]">
                          ${minOrderPrice}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={2000}
                        step={100}
                        value={minOrderPrice}
                        onChange={(e) => setMinOrderPrice(Number(e.target.value))}
                        className="w-full accent-[#2563eb] cursor-pointer"
                      />
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <span className="text-xs font-semibold text-zinc-800 block">
                        Order Breakdown
                      </span>
                      <EChart option={gigsDonutOption} height={130} />
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-slate-100">
                      <span className="text-xs font-semibold text-zinc-800 block">
                        Payouts &amp; Escrow
                      </span>
                      <div className="p-3 rounded-lg bg-[#f8fafc] border border-slate-100 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-500">Available</span>
                          <span className="font-bold text-zinc-900 tabular-nums">$3,450.00</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-500">In escrow</span>
                          <span className="font-semibold text-zinc-700 tabular-nums">
                            ${escrowTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => setIsWithdrawOpen(true)}
                        className="w-full py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>Withdraw funds</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* SCHEDULE INTERVIEW MODAL */}
      {interviewModalCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-[1px]">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xl">
            <div>
              <h3 className="text-sm font-bold text-zinc-900">Schedule interview</h3>
              <p className="text-xs text-zinc-500 mt-1">
                {interviewModalCandidate.applicantName} · {interviewModalCandidate.jobTitle}
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Date and time
              </label>
              <input
                type="datetime-local"
                value={interviewDate}
                onChange={(e) => setInterviewDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-zinc-900 focus:outline-none focus:border-[#2563eb]"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setInterviewModalCandidate(null)}
                className="px-3.5 py-2 text-xs font-medium text-zinc-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleScheduleInterview}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563eb] hover:bg-[#1d4ed8] rounded-lg"
              >
                Send invite
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WITHDRAW MODAL */}
      {isWithdrawOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40 backdrop-blur-[1px]">
          <form
            onSubmit={handleWithdraw}
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xl"
          >
            <div>
              <h3 className="text-sm font-bold text-zinc-900">Withdraw funds</h3>
              <p className="text-xs text-zinc-500 mt-1">
                ACH transfer to checking account ending in 8904.
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                Amount (USD)
              </label>
              <input
                type="number"
                min="10"
                max="3450"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg text-zinc-900 tabular-nums focus:outline-none focus:border-[#2563eb]"
              />
              <span className="text-[11px] text-zinc-500 mt-1 block tabular-nums">
                Available: $3,450.00
              </span>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsWithdrawOpen(false)}
                className="px-3.5 py-2 text-xs font-medium text-zinc-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563eb] hover:bg-[#1d4ed8] rounded-lg"
              >
                Confirm transfer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
