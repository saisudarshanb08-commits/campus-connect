import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { CATEGORIES, LOCATIONS } from '../constants/campusData';

const DONUT_COLORS = ['#10b981', '#6366f1', '#94a3b8'];

export function AnalyticsModule({ reports }) {
  // 1. Most Frequently Lost Item Categories
  const categoryData = useMemo(() => {
    const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
    reports
      .filter((r) => r.type === 'Lost')
      .forEach((r) => {
        counts[r.category] = (counts[r.category] || 0) + 1;
      });
    return Object.entries(counts)
      .map(([name, count]) => ({
        name: name.replace(' & ', ' / '),
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [reports]);

  // 2. Campus Loss Hotspots by Location (Horizontal Bar)
  const locationData = useMemo(() => {
    const counts = Object.fromEntries(LOCATIONS.map((l) => [l, 0]));
    reports.forEach((r) => {
      counts[r.location] = (counts[r.location] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([location, reportsCount]) => ({ location, reports: reportsCount }))
      .sort((a, b) => b.reports - a.reports);
  }, [reports]);

  // 3. Monthly Lost vs Found Reporting Trends
  const monthlyData = useMemo(() => {
    const monthNames = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    // Baseline semester trend + live current month counts from reports
    const baseline = [
      { month: 'Jul', Lost: 11, Found: 8 },
      { month: 'Aug', Lost: 18, Found: 14 },
      { month: 'Sep', Lost: 24, Found: 19 },
      { month: 'Oct', Lost: 20, Found: 17 },
      { month: 'Nov', Lost: 15, Found: 13 },
    ];
    const currentLost = reports.filter((r) => r.type === 'Lost').length;
    const currentFound = reports.filter((r) => r.type === 'Found').length;
    return [
      ...baseline,
      { month: monthNames[5], Lost: currentLost, Found: currentFound },
    ];
  }, [reports]);

  // 4. Item Recovery Rate (Donut)
  const recoveryData = useMemo(() => {
    const recovered = reports.filter((r) => r.status === 'Recovered').length;
    const claimPending = reports.filter((r) => r.status === 'Claim Pending').length;
    const unclaimed = reports.filter(
      (r) => r.status === 'Open' || r.status === 'Potential Match'
    ).length;

    return [
      { name: 'Recovered', value: recovered },
      { name: 'Claim Pending', value: claimPending },
      { name: 'Unclaimed', value: unclaimed },
    ];
  }, [reports]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: Bar Chart - Most Frequently Lost Categories */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900">
          Most Frequently Lost Item Categories
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Distribution of lost reports by item category
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} margin={{ top: 10, right: 16, left: -16, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: '#475569' }}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={55}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="count" name="Lost Reports" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Horizontal Bar Chart - Campus Loss Hotspots */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900">
          Campus Loss Hotspots by Location
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Total lost &amp; found activity across campus zones
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={locationData}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 25, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis
                type="category"
                dataKey="location"
                width={120}
                tick={{ fontSize: 11, fill: '#334155' }}
              />
              <Tooltip />
              <Bar dataKey="reports" name="Total Reports" fill="#0d9488" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 3: Line Chart - Monthly Lost vs Found Trends */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900">
          Monthly Lost vs. Found Reporting Trends
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Semester-wide comparison of lost and found submissions
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData} margin={{ top: 10, right: 20, left: -12, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="Lost"
                stroke="#e11d48"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="Found"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 4: Donut Chart - Item Recovery Rate */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900">Item Recovery Rate</h3>
        <p className="text-xs text-slate-500 mb-4">
          Current resolution status across all campus reports
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={recoveryData}
                cx="50%"
                cy="48%"
                innerRadius={58}
                outerRadius={92}
                paddingAngle={4}
                dataKey="value"
              >
                {recoveryData.map((entry, idx) => (
                  <Cell key={entry.name} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
