import React, { useState, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart, Cell, ReferenceLine, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ScatterChart, Scatter } from 'recharts';
import { TrendingUp, ArrowRight, X, BarChart3, Activity, Layers, Globe, Building2, Info, Maximize2, Filter, Calendar, GitBranch } from 'lucide-react';

// =============================================================================
// COMPLETE DATA SET
// =============================================================================
const DATA = {
  years: [2018, 2019, 2020, 2021, 2022, 2023, 2024],

  // Group Level
  revenue: { 2018: 511.9, 2019: 548.1, 2020: 539.3, 2021: 585.6, 2022: 672.8, 2023: 727.7, 2024: 757.4 },
  salesDistOpex: { 2018: 64.9, 2019: 71.5, 2020: 72.2, 2021: 71.4, 2022: 86.8, 2023: 95.1, 2024: 96.1 },
  salesDistEmployees: { 2018: 918, 2019: 920, 2020: 935, 2021: 926, 2022: 1006, 2023: 1056, 2024: 1063 },

  // Division Revenue
  divisions: {
    'Knowledge Solutions': { 2018: 65.2, 2019: 66.5, 2020: 65.3, 2021: 67.4, 2022: 70.6, 2023: 78.4, 2024: 83.5 },
    'Assurance Services': { 2018: 277.4, 2019: 283.0, 2020: 263.0, 2021: 284.7, 2022: 311.2, 2023: 294.2, 2024: 309.6 },
    'Regulatory Services': { 2018: 92.7, 2019: 119.4, 2020: 143.0, 2021: 157.9, 2022: 201.6, 2023: 271.0, 2024: 291.2 },
    'Consulting Services': { 2018: 76.6, 2019: 79.2, 2020: 68.0, 2021: 75.6, 2022: 89.4, 2023: 84.1, 2024: 73.1 },
  },

  // Regional Revenue
  regions: {
    'EMEA': { 2018: 227.4, 2019: 244.0, 2020: 240.6, 2021: 262.1, 2022: 289.3, 2023: 325.6, 2024: 358.0 },
    'Americas': { 2018: 164.4, 2019: 181.4, 2020: 184.0, 2021: 198.4, 2022: 244.2, 2023: 256.5, 2024: 250.7 },
    'Asia Pacific': { 2018: 120.1, 2019: 122.7, 2020: 114.7, 2021: 125.1, 2022: 139.3, 2023: 145.6, 2024: 148.7 },
  },

  // Estimated S&D allocation by division (proportional to revenue)
  divisionSalesDistOpex: {
    'Knowledge Solutions': { 2018: 8.3, 2019: 8.7, 2020: 8.7, 2021: 8.2, 2022: 9.1, 2023: 10.2, 2024: 10.6 },
    'Assurance Services': { 2018: 35.2, 2019: 36.9, 2020: 35.2, 2021: 34.7, 2022: 40.2, 2023: 38.5, 2024: 39.3 },
    'Regulatory Services': { 2018: 11.8, 2019: 15.6, 2020: 19.1, 2021: 19.3, 2022: 26.0, 2023: 35.5, 2024: 36.9 },
    'Consulting Services': { 2018: 9.6, 2019: 10.3, 2020: 9.2, 2021: 9.2, 2022: 11.5, 2023: 10.9, 2024: 9.3 },
  },

  // Estimated S&D employees by division
  divisionSalesDistEmp: {
    'Knowledge Solutions': { 2018: 117, 2019: 112, 2020: 113, 2021: 107, 2022: 106, 2023: 114, 2024: 117 },
    'Assurance Services': { 2018: 498, 2019: 475, 2020: 456, 2021: 450, 2022: 465, 2023: 427, 2024: 434 },
    'Regulatory Services': { 2018: 166, 2019: 200, 2020: 248, 2021: 250, 2022: 301, 2023: 394, 2024: 408 },
    'Consulting Services': { 2018: 137, 2019: 133, 2020: 118, 2021: 119, 2022: 134, 2023: 121, 2024: 104 },
  },

  // Regional S&D allocation
  regionSalesDistOpex: {
    'EMEA': { 2018: 28.8, 2019: 31.8, 2020: 32.2, 2021: 32.0, 2022: 37.3, 2023: 42.6, 2024: 45.4 },
    'Americas': { 2018: 20.8, 2019: 23.7, 2020: 24.6, 2021: 24.2, 2022: 31.5, 2023: 33.5, 2024: 31.8 },
    'Asia Pacific': { 2018: 15.3, 2019: 16.0, 2020: 15.4, 2021: 15.2, 2022: 18.0, 2023: 19.0, 2024: 18.9 },
  },

  regionSalesDistEmp: {
    'EMEA': { 2018: 408, 2019: 414, 2020: 417, 2021: 414, 2022: 432, 2023: 474, 2024: 505 },
    'Americas': { 2018: 295, 2019: 304, 2020: 319, 2021: 314, 2022: 365, 2023: 367, 2024: 343 },
    'Asia Pacific': { 2018: 215, 2019: 202, 2020: 199, 2021: 198, 2022: 209, 2023: 215, 2024: 215 },
  },
};

// =============================================================================
// CALCULATION FUNCTIONS
// =============================================================================
const calculateMetrics = (revenueData, opexData, empData, years = DATA.years) => {
  return years.map((year, i) => {
    const revenue = revenueData[year];
    const prevRevenue = i > 0 ? revenueData[years[i - 1]] : null;
    const revenueGrowth = prevRevenue !== null ? revenue - prevRevenue : null;
    const revenueGrowthPct = prevRevenue ? ((revenue - prevRevenue) / prevRevenue) * 100 : null;
    const opex = opexData[year];
    const emp = empData[year];

    const metric1 = revenueGrowth !== null ? revenueGrowth / opex : null;
    const metric2 = revenueGrowth !== null ? (revenueGrowth * 1000) / emp : null;
    const metric3 = (opex * 1000) / emp;

    return {
      year, revenue, revenueGrowth, revenueGrowthPct, opex, emp,
      metric1, metric2, metric3,
      opexGrowth: i > 0 ? opex - opexData[years[i - 1]] : null,
      empGrowth: i > 0 ? emp - empData[years[i - 1]] : null,
    };
  });
};

const calculateStats = (data, field) => {
  const values = data.filter(d => d[field] !== null).map(d => d[field]);
  if (values.length === 0) return { mean: 0, std: 0, min: 0, max: 0, median: 0 };
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const std = Math.sqrt(values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length);
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  return { mean, std, min: Math.min(...values), max: Math.max(...values), median };
};

const normalizeData = (data, baseYear = 2019) => {
  const baseIdx = data.findIndex(d => d.year === baseYear);
  if (baseIdx === -1) return data;
  const base = data[baseIdx];
  return data.map(d => ({
    ...d,
    metric1Norm: base.metric1 && d.metric1 !== null ? (d.metric1 / base.metric1) * 100 : null,
    metric2Norm: base.metric2 && d.metric2 !== null ? (d.metric2 / base.metric2) * 100 : null,
    metric3Norm: (d.metric3 / base.metric3) * 100,
    revenueNorm: (d.revenue / base.revenue) * 100,
  }));
};

const calculateCAGR = (startVal, endVal, years) => {
  if (!startVal || startVal <= 0) return null;
  return (Math.pow(endVal / startVal, 1 / years) - 1) * 100;
};

const calculateCorrelation = (x, y) => {
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((a, b, i) => a + b * y[i], 0);
  const sumX2 = x.reduce((a, b) => a + b * b, 0);
  const sumY2 = y.reduce((a, b) => a + b * b, 0);
  const num = n * sumXY - sumX * sumY;
  const den = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  return den === 0 ? 0 : num / den;
};

const GROUP_REVENUE_CAGR = calculateCAGR(DATA.revenue[2018], DATA.revenue[2024], 6);

// =============================================================================
// COLORS
// =============================================================================
const COLORS = {
  metric1: '#3b82f6', metric2: '#8b5cf6', metric3: '#06b6d4',
  positive: '#22c55e', negative: '#ef4444', warning: '#f59e0b',
  divisions: { 'Knowledge Solutions': '#3b82f6', 'Assurance Services': '#8b5cf6', 'Regulatory Services': '#06b6d4', 'Consulting Services': '#f59e0b' },
  regions: { 'EMEA': '#3b82f6', 'Americas': '#8b5cf6', 'Asia Pacific': '#06b6d4' },
};

const TOOLTIP_STYLE = { background: '#0f172a', border: '1px solid #334155', borderRadius: '8px' };

// =============================================================================
// METRIC INFO
// =============================================================================
const METRIC_INFO = {
  metric1: {
    name: 'Growth Ratio',
    formula: 'Revenue Growth / S&D OpEx',
    unit: 'ratio',
    description: 'Measures how much revenue growth is generated per pound of Sales & Distribution expense. Higher values indicate more efficient conversion of S&D spending into revenue growth.',
    interpretation: { good: '> 0.5', excellent: '> 1.0', poor: '< 0' },
    drivers: ['Market conditions', 'Sales team effectiveness', 'Pricing strategy', 'Customer acquisition cost'],
  },
  metric2: {
    name: 'Growth per Employee',
    formula: 'Revenue Growth / S&D Employees',
    unit: '£k',
    description: 'Revenue growth attributable to each S&D employee. Indicates individual productivity in generating new business.',
    interpretation: { good: '> £30k', excellent: '> £60k', poor: '< £0' },
    drivers: ['Sales training', 'Territory optimization', 'Product-market fit', 'Compensation structure'],
  },
  metric3: {
    name: 'Cost per Employee',
    formula: 'S&D OpEx / S&D Employees',
    unit: '£k',
    description: 'Average total cost per S&D employee including salary, benefits, travel, tools, and allocated overhead.',
    interpretation: { optimal: '£70-90k', high: '> £100k', low: '< £60k' },
    drivers: ['Compensation levels', 'Travel & entertainment', 'Sales tools & tech', 'Support staff ratio'],
  },
};

const fmtMetric = (m, v) => (v === null || v === undefined ? '—' : m === 'metric1' ? v.toFixed(3) : `£${v.toFixed(1)}k`);

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function GrowthRatioAnalytics() {
  // State
  const [activeView, setActiveView] = useState('overview');
  const [selectedMetric, setSelectedMetric] = useState(null);
  const [selectedDivision, setSelectedDivision] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [vizMode, setVizMode] = useState('absolute');
  const [timeRange, setTimeRange] = useState('all');
  const [showStats, setShowStats] = useState(false);
  const [selectedYears, setSelectedYears] = useState([2019, 2024]);

  // Calculate all metrics
  const groupMetrics = useMemo(() => calculateMetrics(DATA.revenue, DATA.salesDistOpex, DATA.salesDistEmployees), []);

  const divisionMetrics = useMemo(() => {
    const result = {};
    Object.keys(DATA.divisions).forEach(div => {
      result[div] = calculateMetrics(DATA.divisions[div], DATA.divisionSalesDistOpex[div], DATA.divisionSalesDistEmp[div]);
    });
    return result;
  }, []);

  const regionMetrics = useMemo(() => {
    const result = {};
    Object.keys(DATA.regions).forEach(reg => {
      result[reg] = calculateMetrics(DATA.regions[reg], DATA.regionSalesDistOpex[reg], DATA.regionSalesDistEmp[reg]);
    });
    return result;
  }, []);

  // Filter by time range. Normalize against the full series first so the
  // 2019 base year is still available when a shorter range is selected.
  const filteredData = useMemo(() => {
    let data = vizMode === 'normalized' ? normalizeData(groupMetrics) : groupMetrics;
    if (timeRange === '3year') data = data.slice(-3);
    if (timeRange === '5year') data = data.slice(-5);
    return data;
  }, [groupMetrics, timeRange, vizMode]);

  // Statistics
  const stats = useMemo(() => ({
    metric1: calculateStats(groupMetrics, 'metric1'),
    metric2: calculateStats(groupMetrics, 'metric2'),
    metric3: calculateStats(groupMetrics, 'metric3'),
  }), [groupMetrics]);

  // Correlations
  const correlations = useMemo(() => {
    const valid = groupMetrics.filter(d => d.metric1 !== null);
    return {
      m1_m2: calculateCorrelation(valid.map(d => d.metric1), valid.map(d => d.metric2)),
      m1_m3: calculateCorrelation(valid.map(d => d.metric1), valid.map(d => d.metric3)),
      m2_m3: calculateCorrelation(valid.map(d => d.metric2), valid.map(d => d.metric3)),
    };
  }, [groupMetrics]);

  // Modal Component
  const MetricModal = ({ metric, onClose }) => {
    const info = METRIC_INFO[metric];
    const metricStats = stats[metric];
    const data = groupMetrics.filter(d => d[metric] !== null);
    const statsRange = `${data[0].year}-${data[data.length - 1].year}`;

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-slate-800 border border-slate-600 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
          <div className="sticky top-0 bg-slate-800 border-b border-slate-700 p-6 flex justify-between items-start z-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-4 h-4 rounded-full" style={{ background: COLORS[metric] }} />
                <h2 className="text-2xl font-bold">{info.name}</h2>
              </div>
              <div className="bg-slate-900 rounded-lg px-4 py-2 font-mono text-sm inline-block">
                {info.formula}
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-lg" aria-label="Close"><X size={24} /></button>
          </div>

          <div className="p-6 space-y-6">
            {/* Description */}
            <div>
              <h3 className="font-semibold mb-2 text-slate-300">Description</h3>
              <p className="text-slate-400">{info.description}</p>
            </div>

            {/* Interpretation Guide */}
            <div>
              <h3 className="font-semibold mb-3 text-slate-300">Interpretation Guide</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {Object.entries(info.interpretation).map(([key, val]) => (
                  <div key={key} className={`rounded-xl p-4 ${key === 'good' || key === 'optimal' ? 'bg-green-500/20 border border-green-500/30' : key === 'excellent' ? 'bg-blue-500/20 border border-blue-500/30' : 'bg-amber-500/20 border border-amber-500/30'}`}>
                    <div className="text-xs uppercase tracking-wide mb-1 opacity-70">{key}</div>
                    <div className="font-semibold">{val}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Statistics */}
            <div>
              <h3 className="font-semibold mb-3 text-slate-300">Statistical Summary ({statsRange})</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {[
                  { label: 'Mean', value: metricStats.mean },
                  { label: 'Median', value: metricStats.median },
                  { label: 'Std Dev', value: metricStats.std },
                  { label: 'Min', value: metricStats.min },
                  { label: 'Max', value: metricStats.max },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-slate-900 rounded-xl p-4">
                    <div className="text-xs text-slate-500 mb-1">{label}</div>
                    <div className="text-xl font-bold" style={{ color: COLORS[metric] }}>
                      {fmtMetric(metric, value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trend Chart */}
            <div>
              <h3 className="font-semibold mb-3 text-slate-300">Historical Trend</h3>
              <div className="bg-slate-900 rounded-xl p-4">
                <ResponsiveContainer width="100%" height={250}>
                  <ComposedChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="year" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => fmtMetric(metric, v)} />
                    <ReferenceLine y={metricStats.mean} stroke="#94a3b8" strokeDasharray="3 3" label={{ value: 'Mean', fill: '#94a3b8', fontSize: 10 }} />
                    <Bar dataKey={metric} name={info.name} radius={[4, 4, 0, 0]}>
                      {data.map((entry, i) => (
                        <Cell key={i} fill={entry[metric] >= metricStats.mean ? COLORS.positive : entry[metric] < 0 ? COLORS.negative : COLORS.warning} />
                      ))}
                    </Bar>
                    <Line type="monotone" dataKey={metric} name={`${info.name} trend`} stroke={COLORS[metric]} strokeWidth={3} dot={{ fill: COLORS[metric] }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Key Drivers */}
            <div>
              <h3 className="font-semibold mb-3 text-slate-300">Key Drivers</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {info.drivers.map((driver, i) => (
                  <div key={i} className="bg-slate-900 rounded-lg px-4 py-3 flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full" style={{ background: COLORS[metric] }} />
                    <span className="text-slate-300">{driver}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Year-by-Year Breakdown */}
            <div>
              <h3 className="font-semibold mb-3 text-slate-300">Year-by-Year Values</h3>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {data.map(d => (
                  <div key={d.year} className="bg-slate-900 rounded-lg p-3 text-center">
                    <div className="text-xs text-slate-500 mb-1">{d.year}</div>
                    <div className={`font-bold ${d[metric] >= metricStats.mean ? 'text-green-400' : d[metric] < 0 ? 'text-red-400' : 'text-amber-400'}`}>
                      {fmtMetric(metric, d[metric])}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Division/Region Detail Modal
  const DetailModal = ({ type, name, onClose }) => {
    const metrics = type === 'division' ? divisionMetrics[name] : regionMetrics[name];
    const color = type === 'division' ? COLORS.divisions[name] : COLORS.regions[name];
    const normalizedMetrics = normalizeData(metrics);
    const last = metrics[metrics.length - 1];

    const localStats = {
      metric1: calculateStats(metrics, 'metric1'),
      metric2: calculateStats(metrics, 'metric2'),
      metric3: calculateStats(metrics, 'metric3'),
    };

    const cagr = {
      revenue: calculateCAGR(metrics[0].revenue, last.revenue, metrics.length - 1),
      opex: calculateCAGR(metrics[0].opex, last.opex, metrics.length - 1),
    };

    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-slate-800 border border-slate-600 rounded-2xl max-w-5xl w-full max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
          <div className="sticky top-0 bg-slate-800 border-b border-slate-700 p-6 flex justify-between items-start z-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                {type === 'division' ? <Building2 size={24} style={{ color }} /> : <Globe size={24} style={{ color }} />}
                <h2 className="text-2xl font-bold">{name}</h2>
              </div>
              <p className="text-slate-400">{type === 'division' ? 'Division' : 'Regional'} Growth Ratio Analysis</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-lg" aria-label="Close"><X size={24} /></button>
          </div>

          <div className="p-6 space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 rounded-xl p-4">
                <div className="text-slate-500 text-sm mb-1">Revenue {last.year}</div>
                <div className="text-2xl font-bold" style={{ color }}>£{last.revenue.toFixed(1)}m</div>
                <div className="text-xs text-slate-500 mt-1">CAGR: {cagr.revenue?.toFixed(1)}%</div>
              </div>
              <div className="bg-slate-900 rounded-xl p-4">
                <div className="text-slate-500 text-sm mb-1">Avg Growth Ratio</div>
                <div className="text-2xl font-bold text-blue-400">{localStats.metric1.mean.toFixed(3)}</div>
                <div className="text-xs text-slate-500 mt-1">vs Group: {stats.metric1.mean.toFixed(3)}</div>
              </div>
              <div className="bg-slate-900 rounded-xl p-4">
                <div className="text-slate-500 text-sm mb-1">Avg Growth/Employee</div>
                <div className="text-2xl font-bold text-purple-400">£{localStats.metric2.mean.toFixed(1)}k</div>
                <div className="text-xs text-slate-500 mt-1">vs Group: £{stats.metric2.mean.toFixed(1)}k</div>
              </div>
              <div className="bg-slate-900 rounded-xl p-4">
                <div className="text-slate-500 text-sm mb-1">Avg Cost/Employee</div>
                <div className="text-2xl font-bold text-cyan-400">£{localStats.metric3.mean.toFixed(1)}k</div>
                <div className="text-xs text-slate-500 mt-1">vs Group: £{stats.metric3.mean.toFixed(1)}k</div>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* All 3 Metrics Trend */}
              <div className="bg-slate-900 rounded-xl p-4">
                <h4 className="font-semibold mb-3">All Metrics Trend</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={normalizedMetrics.slice(1)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="year" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => (typeof v === 'number' ? v.toFixed(1) : v)} />
                    <Legend />
                    <ReferenceLine y={100} stroke="#94a3b8" strokeDasharray="3 3" />
                    <Line type="monotone" dataKey="metric1Norm" name="Growth Ratio" stroke={COLORS.metric1} strokeWidth={2} dot />
                    <Line type="monotone" dataKey="metric2Norm" name="Growth/Emp" stroke={COLORS.metric2} strokeWidth={2} dot />
                    <Line type="monotone" dataKey="metric3Norm" name="Cost/Emp" stroke={COLORS.metric3} strokeWidth={2} dot />
                  </LineChart>
                </ResponsiveContainer>
                <div className="text-xs text-slate-500 text-center mt-2">Indexed to 2019 = 100</div>
              </div>

              {/* vs Group Comparison */}
              <div className="bg-slate-900 rounded-xl p-4">
                <h4 className="font-semibold mb-3">vs Group Average</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <RadarChart data={[
                    { metric: 'Growth Ratio', value: (localStats.metric1.mean / stats.metric1.mean) * 100, group: 100 },
                    { metric: 'Growth/Emp', value: (localStats.metric2.mean / stats.metric2.mean) * 100, group: 100 },
                    { metric: 'Cost/Emp', value: (localStats.metric3.mean / stats.metric3.mean) * 100, group: 100 },
                    { metric: 'Revenue CAGR', value: cagr.revenue ? (cagr.revenue / GROUP_REVENUE_CAGR) * 100 : 0, group: 100 },
                  ]}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="metric" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <PolarRadiusAxis stroke="#94a3b8" />
                    <Radar name="Group" dataKey="group" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.1} />
                    <Radar name={name} dataKey="value" stroke={color} fill={color} fillOpacity={0.3} />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Data Table */}
            <div>
              <h4 className="font-semibold mb-3">Year-by-Year Data</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-700">
                      <th className="text-left py-3 px-3">Year</th>
                      <th className="text-right py-3 px-3">Revenue</th>
                      <th className="text-right py-3 px-3">Growth</th>
                      <th className="text-right py-3 px-3">S&amp;D OpEx</th>
                      <th className="text-right py-3 px-3">S&amp;D Emp</th>
                      <th className="text-right py-3 px-3 text-blue-400">Growth Ratio</th>
                      <th className="text-right py-3 px-3 text-purple-400">Growth/Emp</th>
                      <th className="text-right py-3 px-3 text-cyan-400">Cost/Emp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.map(row => (
                      <tr key={row.year} className="border-b border-slate-700/50">
                        <td className="py-3 px-3 font-semibold">{row.year}</td>
                        <td className="text-right py-3 px-3">£{row.revenue.toFixed(1)}m</td>
                        <td className={`text-right py-3 px-3 ${row.revenueGrowth > 0 ? 'text-green-400' : row.revenueGrowth < 0 ? 'text-red-400' : 'text-slate-500'}`}>
                          {row.revenueGrowth !== null ? `${row.revenueGrowth > 0 ? '+' : ''}£${row.revenueGrowth.toFixed(1)}m` : '—'}
                        </td>
                        <td className="text-right py-3 px-3">£{row.opex.toFixed(1)}m</td>
                        <td className="text-right py-3 px-3">{row.emp}</td>
                        <td className={`text-right py-3 px-3 font-semibold ${row.metric1 > 0 ? 'text-green-400' : row.metric1 < 0 ? 'text-red-400' : 'text-slate-500'}`}>
                          {row.metric1 !== null ? row.metric1.toFixed(3) : '—'}
                        </td>
                        <td className={`text-right py-3 px-3 font-semibold ${row.metric2 > 0 ? 'text-green-400' : row.metric2 < 0 ? 'text-red-400' : 'text-slate-500'}`}>
                          {row.metric2 !== null ? `£${row.metric2.toFixed(1)}k` : '—'}
                        </td>
                        <td className="text-right py-3 px-3 font-semibold text-cyan-400">£{row.metric3.toFixed(1)}k</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const latestIdx = groupMetrics.length - 1;
  const compareD1 = groupMetrics.find(d => d.year === selectedYears[0]);
  const compareD2 = groupMetrics.find(d => d.year === selectedYears[1]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Modals */}
      {selectedMetric && <MetricModal metric={selectedMetric} onClose={() => setSelectedMetric(null)} />}
      {selectedDivision && <DetailModal type="division" name={selectedDivision} onClose={() => setSelectedDivision(null)} />}
      {selectedRegion && <DetailModal type="region" name={selectedRegion} onClose={() => setSelectedRegion(null)} />}

      {/* Header */}
      <div className="border-b border-slate-700 bg-slate-900/50 backdrop-blur sticky top-0 z-40">
        <div className="p-4 md:p-6">
          <div className="flex flex-col lg:flex-row justify-between lg:items-start gap-4 mb-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                BSI Growth Ratio Analytics
              </h1>
              <p className="text-slate-400 mt-1">Interactive Sales &amp; Distribution Efficiency Analysis • 2018-2024</p>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 flex items-center gap-2">
                <Calendar size={16} className="text-slate-400" />
                <select value={timeRange} onChange={e => setTimeRange(e.target.value)} className="bg-transparent text-sm cursor-pointer outline-none">
                  <option value="all" className="bg-slate-800">All Years</option>
                  <option value="5year" className="bg-slate-800">5 Year</option>
                  <option value="3year" className="bg-slate-800">3 Year</option>
                </select>
              </div>
              <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 flex items-center gap-2">
                <Filter size={16} className="text-slate-400" />
                <select value={vizMode} onChange={e => setVizMode(e.target.value)} className="bg-transparent text-sm cursor-pointer outline-none">
                  <option value="absolute" className="bg-slate-800">Absolute Values</option>
                  <option value="normalized" className="bg-slate-800">Normalized (2019=100)</option>
                </select>
              </div>
              <button
                onClick={() => setShowStats(!showStats)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${showStats ? 'bg-blue-500' : 'bg-slate-800 border border-slate-700'}`}
              >
                <Activity size={16} className="inline mr-2" />Statistics
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'trends', label: 'Trend Analysis', icon: TrendingUp },
              { id: 'divisions', label: 'By Division', icon: Building2 },
              { id: 'regions', label: 'By Region', icon: Globe },
              { id: 'correlations', label: 'Correlations', icon: GitBranch },
              { id: 'compare', label: 'Compare Years', icon: Layers },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveView(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                  activeView === id ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Icon size={16} />{label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6">
        {/* Statistics Panel */}
        {showStats && (
          <div className="mb-6 bg-slate-800/50 border border-slate-700 rounded-xl p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Activity size={18} /> Statistical Summary</h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {['metric1', 'metric2', 'metric3'].map(m => (
                <div key={m} className="space-y-2">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-3 h-3 rounded-full" style={{ background: COLORS[m] }} />
                    <span className="font-medium">{METRIC_INFO[m].name}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-2 text-xs">
                    {[
                      { l: 'Mean', v: stats[m].mean },
                      { l: 'Median', v: stats[m].median },
                      { l: 'Std', v: stats[m].std },
                      { l: 'Min', v: stats[m].min },
                      { l: 'Max', v: stats[m].max },
                    ].map(({ l, v }) => (
                      <div key={l} className="bg-slate-900 rounded p-2 text-center">
                        <div className="text-slate-500">{l}</div>
                        <div className="font-semibold" style={{ color: COLORS[m] }}>
                          {m === 'metric1' ? v.toFixed(3) : v.toFixed(1)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Clickable Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {['metric1', 'metric2', 'metric3'].map(m => {
            const info = METRIC_INFO[m];
            const latest = groupMetrics[latestIdx][m];
            const prev = groupMetrics[latestIdx - 1][m];
            const change = prev ? ((latest - prev) / Math.abs(prev)) * 100 : null;

            return (
              <div
                key={m}
                onClick={() => setSelectedMetric(m)}
                className="bg-slate-800 border border-slate-700 rounded-xl p-5 cursor-pointer hover:border-slate-500 hover:bg-slate-700/50 transition group"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: COLORS[m] }} />
                    <span className="font-semibold">{info.name}</span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-400 group-hover:text-white transition">
                    <Info size={14} />
                    <Maximize2 size={14} />
                  </div>
                </div>
                <div className="text-3xl font-bold mb-1" style={{ color: COLORS[m] }}>
                  {fmtMetric(m, latest)}
                </div>
                <div className="text-sm text-slate-400 mb-3">{info.formula}</div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">{groupMetrics[latestIdx].year} Value</span>
                  {change !== null && (
                    <span className={`text-xs font-semibold ${(m === 'metric3' ? change <= 0 : change >= 0) ? 'text-green-400' : 'text-red-400'}`}>
                      {change >= 0 ? '↑' : '↓'} {Math.abs(change).toFixed(1)}% YoY
                    </span>
                  )}
                </div>
                <div className="mt-3 h-12">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={groupMetrics.slice(1)}>
                      <Area type="monotone" dataKey={m} stroke={COLORS[m]} fill={COLORS[m]} fillOpacity={0.2} strokeWidth={2} isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            );
          })}
        </div>

        {/* OVERVIEW VIEW */}
        {activeView === 'overview' && (
          <div className="grid grid-cols-1 gap-6">
            {/* Main Trend Chart */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">All Metrics Trend {vizMode === 'normalized' && '(Normalized, 2019 = 100)'}</h3>
              <ResponsiveContainer width="100%" height={350}>
                <ComposedChart data={filteredData.filter(d => d.metric1 !== null)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="year" stroke="#94a3b8" />
                  <YAxis yAxisId="left" stroke="#94a3b8" />
                  <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => (typeof v === 'number' ? v.toFixed(vizMode === 'normalized' ? 1 : 3) : v)} />
                  <Legend />
                  {vizMode === 'normalized' ? (
                    <>
                      <ReferenceLine yAxisId="left" y={100} stroke="#94a3b8" strokeDasharray="3 3" />
                      <Line yAxisId="left" type="monotone" dataKey="metric1Norm" name="Growth Ratio (idx)" stroke={COLORS.metric1} strokeWidth={3} dot />
                      <Line yAxisId="left" type="monotone" dataKey="metric2Norm" name="Growth/Emp (idx)" stroke={COLORS.metric2} strokeWidth={3} dot />
                      <Line yAxisId="left" type="monotone" dataKey="metric3Norm" name="Cost/Emp (idx)" stroke={COLORS.metric3} strokeWidth={3} dot />
                    </>
                  ) : (
                    <>
                      <Bar yAxisId="left" dataKey="metric1" name="Growth Ratio" fill={COLORS.metric1} radius={[4, 4, 0, 0]} />
                      <Line yAxisId="right" type="monotone" dataKey="metric2" name="Growth/Emp (£k)" stroke={COLORS.metric2} strokeWidth={3} dot />
                      <Line yAxisId="right" type="monotone" dataKey="metric3" name="Cost/Emp (£k)" stroke={COLORS.metric3} strokeWidth={3} dot />
                    </>
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Data Table */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Complete Data Table</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-700">
                      <th className="text-left py-3 px-4">Year</th>
                      <th className="text-right py-3 px-4">Revenue</th>
                      <th className="text-right py-3 px-4">Rev Growth</th>
                      <th className="text-right py-3 px-4">S&amp;D OpEx</th>
                      <th className="text-right py-3 px-4">S&amp;D Emp</th>
                      <th className="text-right py-3 px-4 cursor-pointer hover:text-blue-400" onClick={() => setSelectedMetric('metric1')}>
                        <span className="flex items-center justify-end gap-1">Growth Ratio <Info size={12} /></span>
                      </th>
                      <th className="text-right py-3 px-4 cursor-pointer hover:text-purple-400" onClick={() => setSelectedMetric('metric2')}>
                        <span className="flex items-center justify-end gap-1">Growth/Emp <Info size={12} /></span>
                      </th>
                      <th className="text-right py-3 px-4 cursor-pointer hover:text-cyan-400" onClick={() => setSelectedMetric('metric3')}>
                        <span className="flex items-center justify-end gap-1">Cost/Emp <Info size={12} /></span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupMetrics.map((row, i) => (
                      <tr key={row.year} className={`border-b border-slate-700/50 ${i === latestIdx ? 'bg-slate-700/30' : ''}`}>
                        <td className="py-3 px-4 font-semibold">{row.year}</td>
                        <td className="text-right py-3 px-4">£{row.revenue.toFixed(1)}m</td>
                        <td className={`text-right py-3 px-4 ${row.revenueGrowth > 0 ? 'text-green-400' : row.revenueGrowth < 0 ? 'text-red-400' : 'text-slate-500'}`}>
                          {row.revenueGrowth !== null ? `${row.revenueGrowth > 0 ? '+' : ''}£${row.revenueGrowth.toFixed(1)}m` : '—'}
                        </td>
                        <td className="text-right py-3 px-4">£{row.opex.toFixed(1)}m</td>
                        <td className="text-right py-3 px-4">{row.emp.toLocaleString()}</td>
                        <td className={`text-right py-3 px-4 font-bold ${row.metric1 > 0 ? 'text-green-400' : row.metric1 < 0 ? 'text-red-400' : 'text-slate-500'}`}>
                          {row.metric1 !== null ? row.metric1.toFixed(3) : '—'}
                        </td>
                        <td className={`text-right py-3 px-4 font-bold ${row.metric2 > 0 ? 'text-green-400' : row.metric2 < 0 ? 'text-red-400' : 'text-slate-500'}`}>
                          {row.metric2 !== null ? `£${row.metric2.toFixed(1)}k` : '—'}
                        </td>
                        <td className="text-right py-3 px-4 font-bold text-cyan-400">£{row.metric3.toFixed(1)}k</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TRENDS VIEW */}
        {activeView === 'trends' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {['metric1', 'metric2', 'metric3'].map(m => (
              <div key={m} className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold" style={{ color: COLORS[m] }}>{METRIC_INFO[m].name}</h3>
                  <button onClick={() => setSelectedMetric(m)} className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
                    Details <Maximize2 size={12} />
                  </button>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                  <ComposedChart data={groupMetrics.slice(1)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="year" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => fmtMetric(m, v)} />
                    <ReferenceLine y={stats[m].mean} stroke="#94a3b8" strokeDasharray="3 3" label={{ value: 'Avg', fill: '#94a3b8', fontSize: 10 }} />
                    <Bar dataKey={m} name={METRIC_INFO[m].name} radius={[4, 4, 0, 0]}>
                      {groupMetrics.slice(1).map((entry, i) => (
                        <Cell key={i} fill={entry[m] >= stats[m].mean ? COLORS.positive : entry[m] < 0 ? COLORS.negative : COLORS.warning} />
                      ))}
                    </Bar>
                    <Line type="monotone" dataKey={m} name="Trend" stroke={COLORS[m]} strokeWidth={3} dot={{ fill: COLORS[m], strokeWidth: 2 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            ))}

            {/* YoY Changes */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Year-over-Year Changes</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={groupMetrics.slice(2).map((d, i) => {
                  const prev = groupMetrics[i + 1];
                  return {
                    year: d.year,
                    m1Change: prev.metric1 ? ((d.metric1 - prev.metric1) / Math.abs(prev.metric1)) * 100 : 0,
                    m2Change: prev.metric2 ? ((d.metric2 - prev.metric2) / Math.abs(prev.metric2)) * 100 : 0,
                    m3Change: ((d.metric3 - prev.metric3) / prev.metric3) * 100,
                  };
                })}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="year" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => `${v.toFixed(1)}%`} />
                  <Legend />
                  <ReferenceLine y={0} stroke="#94a3b8" />
                  <Bar dataKey="m1Change" name="Growth Ratio" fill={COLORS.metric1} />
                  <Bar dataKey="m2Change" name="Growth/Emp" fill={COLORS.metric2} />
                  <Bar dataKey="m3Change" name="Cost/Emp" fill={COLORS.metric3} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* DIVISIONS VIEW */}
        {activeView === 'divisions' && (
          <div className="space-y-6">
            {/* Division Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.keys(DATA.divisions).map(div => {
                const metrics = divisionMetrics[div];
                const latest = metrics[metrics.length - 1];
                const divStats = calculateStats(metrics, 'metric1');
                const color = COLORS.divisions[div];

                return (
                  <div
                    key={div}
                    onClick={() => setSelectedDivision(div)}
                    className="bg-slate-800 border border-slate-700 rounded-xl p-5 cursor-pointer hover:border-slate-500 transition group"
                    style={{ borderLeftWidth: '4px', borderLeftColor: color }}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-semibold text-sm">{div}</h4>
                      <Maximize2 size={14} className="text-slate-500 group-hover:text-white transition" />
                    </div>
                    <div className="text-2xl font-bold mb-2" style={{ color }}>
                      £{latest.revenue.toFixed(1)}m
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Avg Growth Ratio</span>
                        <span className={divStats.mean > 0 ? 'text-green-400' : 'text-red-400'}>{divStats.mean.toFixed(3)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">{latest.year} Growth/Emp</span>
                        <span className={latest.metric2 > 0 ? 'text-green-400' : 'text-red-400'}>
                          {latest.metric2 !== null ? `£${latest.metric2.toFixed(1)}k` : '—'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Cost/Emp</span>
                        <span className="text-cyan-400">£{latest.metric3.toFixed(1)}k</span>
                      </div>
                    </div>
                    <div className="mt-3 h-10">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={metrics.slice(1)}>
                          <Line type="monotone" dataKey="metric1" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Division Comparison Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {['metric1', 'metric2', 'metric3'].map(m => (
                <div key={m} className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                  <h4 className="font-semibold mb-3" style={{ color: COLORS[m] }}>{METRIC_INFO[m].name} by Division</h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={DATA.years.slice(1).map(y => ({
                      year: y,
                      ...Object.fromEntries(Object.keys(DATA.divisions).map(div => [div, divisionMetrics[div].find(d => d.year === y)?.[m] ?? null])),
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="year" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => fmtMetric(m, v)} />
                      <Legend />
                      {Object.keys(DATA.divisions).map(div => (
                        <Line
                          key={div}
                          dataKey={div}
                          name={div.split(' ')[0]}
                          stroke={COLORS.divisions[div]}
                          strokeWidth={2}
                          dot={{ fill: COLORS.divisions[div] }}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ))}
            </div>

            {/* Division Ranking Table */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Division Performance Ranking ({groupMetrics[latestIdx].year})</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-700">
                      <th className="text-left py-3 px-4">Division</th>
                      <th className="text-right py-3 px-4">Revenue</th>
                      <th className="text-right py-3 px-4">Growth</th>
                      <th className="text-right py-3 px-4">Growth Ratio</th>
                      <th className="text-right py-3 px-4">Growth/Emp</th>
                      <th className="text-right py-3 px-4">Cost/Emp</th>
                      <th className="text-right py-3 px-4">Efficiency Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(divisionMetrics)
                      .map(([name, metrics]) => ({ name, ...metrics[metrics.length - 1] }))
                      .sort((a, b) => (b.metric1 || 0) - (a.metric1 || 0))
                      .map((div, i) => (
                        <tr key={div.name} className="border-b border-slate-700/50 cursor-pointer hover:bg-slate-700/30" onClick={() => setSelectedDivision(div.name)}>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-500/20 text-yellow-400' : i === 1 ? 'bg-slate-400/20 text-slate-300' : i === 2 ? 'bg-amber-700/20 text-amber-600' : 'bg-slate-700'}`}>
                                {i + 1}
                              </span>
                              <div className="w-2 h-2 rounded-full" style={{ background: COLORS.divisions[div.name] }} />
                              {div.name}
                            </div>
                          </td>
                          <td className="text-right py-3 px-4">£{div.revenue.toFixed(1)}m</td>
                          <td className={`text-right py-3 px-4 ${div.revenueGrowth > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {div.revenueGrowth !== null ? `${div.revenueGrowth > 0 ? '+' : ''}£${div.revenueGrowth.toFixed(1)}m` : '—'}
                          </td>
                          <td className={`text-right py-3 px-4 font-bold ${div.metric1 > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {div.metric1 !== null ? div.metric1.toFixed(3) : '—'}
                          </td>
                          <td className={`text-right py-3 px-4 ${div.metric2 > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {div.metric2 !== null ? `£${div.metric2.toFixed(1)}k` : '—'}
                          </td>
                          <td className="text-right py-3 px-4 text-cyan-400">£{div.metric3.toFixed(1)}k</td>
                          <td className="text-right py-3 px-4 min-w-[100px]">
                            <div className="w-full bg-slate-700 rounded-full h-2">
                              <div
                                className="h-2 rounded-full"
                                style={{
                                  width: `${Math.max(0, Math.min(100, ((div.metric1 || 0) + 0.5) * 50))}%`,
                                  background: COLORS.divisions[div.name],
                                }}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* REGIONS VIEW */}
        {activeView === 'regions' && (
          <div className="space-y-6">
            {/* Region Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.keys(DATA.regions).map(reg => {
                const metrics = regionMetrics[reg];
                const latest = metrics[metrics.length - 1];
                const regStats = calculateStats(metrics, 'metric1');
                const color = COLORS.regions[reg];

                return (
                  <div
                    key={reg}
                    onClick={() => setSelectedRegion(reg)}
                    className="bg-slate-800 border border-slate-700 rounded-xl p-5 cursor-pointer hover:border-slate-500 transition group"
                    style={{ borderTopWidth: '4px', borderTopColor: color }}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <Globe size={20} style={{ color }} />
                        <h4 className="font-semibold">{reg}</h4>
                      </div>
                      <Maximize2 size={14} className="text-slate-500 group-hover:text-white transition" />
                    </div>
                    <div className="text-3xl font-bold mb-3" style={{ color }}>
                      £{latest.revenue.toFixed(1)}m
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-slate-900 rounded-lg p-2 text-center">
                        <div className="text-slate-500 mb-1">Avg Growth Ratio</div>
                        <div className={`font-semibold ${regStats.mean > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {regStats.mean.toFixed(3)}
                        </div>
                      </div>
                      <div className="bg-slate-900 rounded-lg p-2 text-center">
                        <div className="text-slate-500 mb-1">Growth/Emp</div>
                        <div className={`font-semibold ${latest.metric2 > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {latest.metric2 !== null ? `£${latest.metric2.toFixed(0)}k` : '—'}
                        </div>
                      </div>
                      <div className="bg-slate-900 rounded-lg p-2 text-center">
                        <div className="text-slate-500 mb-1">Cost/Emp</div>
                        <div className="font-semibold text-cyan-400">£{latest.metric3.toFixed(0)}k</div>
                      </div>
                    </div>
                    <div className="mt-4 h-16">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={metrics.slice(1)}>
                          <Area type="monotone" dataKey="metric1" stroke={color} fill={color} fillOpacity={0.2} strokeWidth={2} isAnimationActive={false} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Regional Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {['metric1', 'metric2', 'metric3'].map(m => (
                <div key={m} className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                  <h4 className="font-semibold mb-3" style={{ color: COLORS[m] }}>{METRIC_INFO[m].name} by Region</h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={DATA.years.slice(1).map(y => ({
                      year: y,
                      ...Object.fromEntries(Object.keys(DATA.regions).map(r => [r, regionMetrics[r].find(d => d.year === y)?.[m] ?? 0])),
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="year" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v => fmtMetric(m, v)} />
                      <Legend />
                      {Object.keys(DATA.regions).map(r => (
                        <Bar key={r} dataKey={r} fill={COLORS.regions[r]} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CORRELATIONS VIEW */}
        {activeView === 'correlations' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Correlation Matrix */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Metric Correlations</h3>
              {(() => {
                const matrix = {
                  metric1: { metric1: 1, metric2: correlations.m1_m2, metric3: correlations.m1_m3 },
                  metric2: { metric1: correlations.m1_m2, metric2: 1, metric3: correlations.m2_m3 },
                  metric3: { metric1: correlations.m1_m3, metric2: correlations.m2_m3, metric3: 1 },
                };
                const keys = ['metric1', 'metric2', 'metric3'];
                const short = { metric1: 'Growth Ratio', metric2: 'Growth/Emp', metric3: 'Cost/Emp' };
                return (
                  <div className="grid grid-cols-4 gap-2 text-sm">
                    <div />
                    {keys.map(k => (
                      <div key={k} className="text-center font-semibold text-xs" style={{ color: COLORS[k] }}>{short[k]}</div>
                    ))}
                    {keys.map(row => (
                      <React.Fragment key={row}>
                        <div className="font-semibold text-xs flex items-center" style={{ color: COLORS[row] }}>{short[row]}</div>
                        {keys.map(col => {
                          const v = matrix[row][col];
                          const cls = row === col ? 'bg-slate-600/50' : v > 0.5 ? 'bg-green-500/30' : v < -0.5 ? 'bg-red-500/30' : 'bg-slate-700';
                          return (
                            <div key={col} className={`rounded p-3 text-center font-bold ${cls}`}>{v.toFixed(2)}</div>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </div>
                );
              })()}
              <div className="mt-4 text-xs text-slate-500">
                <span className="inline-block w-3 h-3 rounded bg-green-500/30 mr-1"></span> Strong positive (&gt;0.5)
                <span className="inline-block w-3 h-3 rounded bg-red-500/30 mx-1 ml-4"></span> Strong negative (&lt;-0.5)
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Pearson correlation over {groupMetrics.length - 1} annual observations. With so few points, treat these as indicative only.
              </p>
            </div>

            {/* Scatter Plot */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Growth Ratio vs Cost/Employee</h3>
              <ResponsiveContainer width="100%" height={300}>
                <ScatterChart margin={{ top: 10, right: 20, bottom: 30, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis type="number" dataKey="metric3" name="Cost/Emp" domain={['auto', 'auto']} stroke="#94a3b8" label={{ value: 'Cost/Employee (£k)', position: 'bottom', fill: '#94a3b8' }} />
                  <YAxis type="number" dataKey="metric1" name="Growth Ratio" stroke="#94a3b8" label={{ value: 'Growth Ratio', angle: -90, position: 'left', fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const p = payload[0].payload;
                      return (
                        <div style={TOOLTIP_STYLE} className="px-3 py-2 text-xs">
                          <div className="font-semibold mb-1">{p.year}</div>
                          <div>Cost/Emp: £{p.metric3.toFixed(1)}k</div>
                          <div>Growth Ratio: {p.metric1.toFixed(3)}</div>
                        </div>
                      );
                    }}
                  />
                  <Scatter data={groupMetrics.slice(1)} fill={COLORS.metric1} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* COMPARE VIEW */}
        {activeView === 'compare' && (
          <div className="space-y-6">
            {/* Year Selector */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Select Years to Compare</h3>
              <div className="flex items-center gap-4">
                <select
                  value={selectedYears[0]}
                  onChange={e => setSelectedYears([parseInt(e.target.value, 10), selectedYears[1]])}
                  className="bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-lg font-semibold"
                >
                  {DATA.years.slice(1).map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <ArrowRight size={24} className="text-slate-500" />
                <select
                  value={selectedYears[1]}
                  onChange={e => setSelectedYears([selectedYears[0], parseInt(e.target.value, 10)])}
                  className="bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-lg font-semibold"
                >
                  {DATA.years.slice(1).map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            {/* Comparison Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['metric1', 'metric2', 'metric3'].map(m => {
                const d1 = compareD1;
                const d2 = compareD2;
                const change = d1[m] ? ((d2[m] - d1[m]) / Math.abs(d1[m])) * 100 : null;
                const absChange = d2[m] - d1[m];
                const good = m === 'metric3' ? change < 0 : change > 0;
                const bad = m === 'metric3' ? change > 0 : change < 0;

                return (
                  <div key={m} className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-3 h-3 rounded-full" style={{ background: COLORS[m] }} />
                      <h4 className="font-semibold">{METRIC_INFO[m].name}</h4>
                    </div>
                    <div className="flex justify-between items-end mb-4">
                      <div>
                        <div className="text-slate-500 text-sm">{selectedYears[0]}</div>
                        <div className="text-2xl font-bold">{fmtMetric(m, d1[m])}</div>
                      </div>
                      <ArrowRight className="text-slate-500 mb-2" />
                      <div className="text-right">
                        <div className="text-slate-500 text-sm">{selectedYears[1]}</div>
                        <div className="text-2xl font-bold" style={{ color: COLORS[m] }}>{fmtMetric(m, d2[m])}</div>
                      </div>
                    </div>
                    <div className={`text-center py-3 rounded-xl text-lg font-bold ${
                      change === null ? 'bg-slate-700' : good ? 'bg-green-500/20 text-green-400' : bad ? (m === 'metric3' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400') : 'bg-slate-700'
                    }`}>
                      {change !== null ? `${change >= 0 ? '+' : ''}${change.toFixed(1)}%` : '—'}
                    </div>
                    <div className="text-center text-sm text-slate-500 mt-2">
                      Absolute: {m === 'metric1' ? `${absChange >= 0 ? '+' : ''}${absChange.toFixed(3)}` : `${absChange >= 0 ? '+' : '-'}£${Math.abs(absChange).toFixed(1)}k`}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Full Comparison Table */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Full Comparison: {selectedYears[0]} vs {selectedYears[1]}</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-700">
                      <th className="text-left py-3 px-4">Metric</th>
                      <th className="text-right py-3 px-4">{selectedYears[0]}</th>
                      <th className="text-right py-3 px-4">{selectedYears[1]}</th>
                      <th className="text-right py-3 px-4">Change</th>
                      <th className="text-right py-3 px-4">% Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { key: 'revenue', label: 'Revenue', fmt: v => `£${v.toFixed(1)}m`, fmtDelta: v => `£${Math.abs(v).toFixed(1)}m` },
                      { key: 'revenueGrowth', label: 'Revenue Growth', fmt: v => `£${v.toFixed(1)}m`, fmtDelta: v => `£${Math.abs(v).toFixed(1)}m` },
                      { key: 'opex', label: 'S&D OpEx', fmt: v => `£${v.toFixed(1)}m`, fmtDelta: v => `£${Math.abs(v).toFixed(1)}m` },
                      { key: 'emp', label: 'S&D Employees', fmt: v => v.toLocaleString(), fmtDelta: v => Math.abs(v).toLocaleString() },
                      { key: 'metric1', label: 'Growth Ratio', fmt: v => v.toFixed(3), fmtDelta: v => Math.abs(v).toFixed(3), color: COLORS.metric1 },
                      { key: 'metric2', label: 'Growth/Employee', fmt: v => `£${v.toFixed(1)}k`, fmtDelta: v => `£${Math.abs(v).toFixed(1)}k`, color: COLORS.metric2 },
                      { key: 'metric3', label: 'Cost/Employee', fmt: v => `£${v.toFixed(1)}k`, fmtDelta: v => `£${Math.abs(v).toFixed(1)}k`, color: COLORS.metric3 },
                    ].map(({ key, label, fmt, fmtDelta, color }) => {
                      const v1 = compareD1[key];
                      const v2 = compareD2[key];
                      const change = v2 - v1;
                      const pctChange = v1 ? ((v2 - v1) / Math.abs(v1)) * 100 : null;

                      return (
                        <tr key={key} className="border-b border-slate-700/50">
                          <td className="py-3 px-4 font-medium" style={{ color }}>{label}</td>
                          <td className="text-right py-3 px-4">{v1 !== null ? fmt(v1) : '—'}</td>
                          <td className="text-right py-3 px-4 font-semibold">{v2 !== null ? fmt(v2) : '—'}</td>
                          <td className={`text-right py-3 px-4 ${change > 0 ? 'text-green-400' : change < 0 ? 'text-red-400' : ''}`}>
                            {Number.isFinite(change) ? `${change >= 0 ? '+' : '-'}${fmtDelta(change)}` : '—'}
                          </td>
                          <td className={`text-right py-3 px-4 font-semibold ${pctChange > 0 ? 'text-green-400' : pctChange < 0 ? 'text-red-400' : ''}`}>
                            {pctChange !== null ? `${pctChange >= 0 ? '+' : ''}${pctChange.toFixed(1)}%` : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      <footer className="text-center text-slate-500 text-sm p-6 border-t border-slate-700">
        BSI Growth Ratio Analytics • Interactive Analysis Platform • Data: 2018-2024
      </footer>
    </div>
  );
}
