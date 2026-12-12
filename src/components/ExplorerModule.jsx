import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  LayoutGrid,
  List,
  MapPin,
  Calendar,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CATEGORIES, COLOURS, LOCATIONS } from '../constants/campusData';
import { ColourSwatch, StatusBadge, TypeBadge } from './StatusBadge';

export function ExplorerModule({ reports, onViewMatchesForReport, onClaimReport }) {
  const reduceMotion = useReducedMotion();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [colourFilter, setColourFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (typeFilter !== 'All' && r.type !== typeFilter) return false;
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
      if (colourFilter !== 'All' && r.colour !== colourFilter) return false;
      if (locationFilter !== 'All' && r.location !== locationFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (dateFrom && r.date < dateFrom) return false;
      if (dateTo && r.date > dateTo) return false;

      if (q) {
        const hay = `${r.id} ${r.itemName} ${r.description} ${r.location} ${r.category} ${r.colour}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    reports,
    search,
    typeFilter,
    categoryFilter,
    colourFilter,
    locationFilter,
    statusFilter,
    dateFrom,
    dateTo,
  ]);

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('All');
    setCategoryFilter('All');
    setColourFilter('All');
    setLocationFilter('All');
    setStatusFilter('All');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="space-y-5">
      {/* Search & Filter Bar */}
      <div className="saas-card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#717171] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by item name, ID (e.g. L-101), location, or keyword..."
              className="w-full pl-10 pr-4 py-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#4CAF4F]"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-md border border-gray-200 p-1 bg-[#F5F7FA]">
              {['All', 'Lost', 'Found'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1 rounded text-xs font-semibold transition ${
                    typeFilter === t
                      ? 'bg-[#4CAF4F] text-white shadow-sm'
                      : 'text-[#717171] hover:text-[#4D4D4D]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-md border border-gray-200 p-1 bg-[#F5F7FA]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded ${
                  viewMode === 'grid' ? 'bg-white text-[#4CAF4F] shadow-sm' : 'text-[#717171]'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded ${
                  viewMode === 'list' ? 'bg-white text-[#4CAF4F] shadow-sm' : 'text-[#717171]'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-2.5 py-2 rounded-md border border-gray-200 text-xs bg-white text-[#4D4D4D]"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={colourFilter}
            onChange={(e) => setColourFilter(e.target.value)}
            className="px-2.5 py-2 rounded-md border border-gray-200 text-xs bg-white text-[#4D4D4D]"
          >
            <option value="All">All Colours</option>
            {COLOURS.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-2.5 py-2 rounded-md border border-gray-200 text-xs bg-white text-[#4D4D4D]"
          >
            <option value="All">All Locations</option>
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-2 rounded-md border border-gray-200 text-xs bg-white text-[#4D4D4D]"
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Potential Match">Potential Match</option>
            <option value="Claim Pending">Claim Pending</option>
            <option value="Recovered">Recovered</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            title="From Date"
            className="px-2.5 py-2 rounded-md border border-gray-200 text-xs bg-white text-[#4D4D4D]"
          />

          <div className="flex gap-1.5">
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              title="To Date"
              className="flex-1 min-w-0 px-2.5 py-2 rounded-md border border-gray-200 text-xs bg-white text-[#4D4D4D]"
            />
            <button
              type="button"
              onClick={resetFilters}
              title="Reset Filters"
              className="btn-secondary px-2.5 py-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-[#717171] px-1">
        <span>
          Showing <strong className="text-[#4D4D4D]">{filtered.length}</strong> of{' '}
          {reports.length} campus reports
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="saas-card p-12 text-center">
          <p className="text-sm font-semibold text-[#4D4D4D]">No matching reports found</p>
          <p className="text-xs text-[#717171] mt-1">
            Try clearing one or more filters to broaden your search.
          </p>
          <button
            onClick={resetFilters}
            className="btn-secondary mt-4 px-4 py-2 text-xs"
          >
            Reset All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item, index) => (
            <motion.div
              key={item.id}
              className="saas-card p-5 hover:shadow-md transition flex flex-col justify-between"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={reduceMotion ? undefined : { duration: 0.32, delay: Math.min(index * 0.045, 0.27) }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-[#717171]">{item.id}</span>
                    <TypeBadge type={item.type} />
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.itemName}
                    className="w-full h-36 object-cover rounded-md mb-3 border border-gray-100"
                  />
                )}

                <h3 className="text-base font-bold text-[#4D4D4D] leading-snug">
                  {item.itemName}
                </h3>
                <p className="text-xs font-semibold text-[#4CAF4F] mt-0.5">{item.category}</p>
                <p className="text-xs text-[#717171] mt-2 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>

                <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#717171]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#4CAF4F]" />
                    {item.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#4CAF4F]" />
                    {item.date}
                  </span>
                  <ColourSwatch colourName={item.colour} />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2">
                {item.status !== 'Recovered' && (
                  <button
                    onClick={() => onViewMatchesForReport(item.id)}
                    className="btn-secondary flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    View Matches
                  </button>
                )}
                {item.type === 'Found' &&
                  (item.status === 'Open' || item.status === 'Potential Match') && (
                    <button
                      onClick={() => onClaimReport(item)}
                      className="btn-primary flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Claim This Item
                    </button>
                  )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="saas-card overflow-hidden divide-y divide-gray-100">
          {filtered.map((item, index) => (
            <motion.div
              key={item.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F5F7FA]/70"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={reduceMotion ? undefined : { duration: 0.32, delay: Math.min(index * 0.045, 0.27) }}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#717171]">{item.id}</span>
                  <TypeBadge type={item.type} />
                  <StatusBadge status={item.status} />
                  <span className="text-xs text-[#717171]">• {item.category}</span>
                </div>
                <h3 className="text-sm font-bold text-[#4D4D4D] mt-1">{item.itemName}</h3>
                <p className="text-xs text-[#717171] mt-0.5 line-clamp-1">{item.description}</p>
                <div className="flex flex-wrap items-center gap-4 mt-1.5 text-xs text-[#717171]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#4CAF4F]" /> {item.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#4CAF4F]" /> {item.date}
                  </span>
                  <ColourSwatch colourName={item.colour} />
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {item.status !== 'Recovered' && (
                  <button
                    onClick={() => onViewMatchesForReport(item.id)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    View Matches
                  </button>
                )}
                {item.type === 'Found' &&
                  (item.status === 'Open' || item.status === 'Potential Match') && (
                    <button
                      onClick={() => onClaimReport(item)}
                      className="btn-primary px-3 py-1.5 text-xs"
                    >
                      Claim This Item
                    </button>
                  )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
