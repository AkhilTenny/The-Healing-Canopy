
import React, { useEffect, useState, useMemo } from 'react'
import { useAdminApi } from '../../actions/adminApi'
import { useNavigate } from 'react-router-dom'

// Helper to categorize and label API endpoints
function parseEndpoint(id) {
  if (id.includes('/api/users/createOrder')) {
    return { category: 'Orders', label: 'Create Order', icon: '🛒' }
  }
  if (id.includes('/api/users/checkOrder')) {
    const uuid = id.split('/').pop()
    return { category: 'Orders', label: `Check Order`, icon: '📋', detail: uuid }
  }
  if (id.includes('/api/products/name/')) {
    const name = id.split('/').pop()
    return { category: 'Products', label: `Viewed: ${name.charAt(0).toUpperCase() + name.slice(1)}`, icon: '🌿' }
  }
  if (id.includes('/api/products')) {
    return { category: 'Products', label: 'Products API', icon: '📦' }
  }
  if (id.includes('/api/users')) {
    return { category: 'Users', label: id.split('/api/users/').pop() || 'User API', icon: '👤' }
  }
  return { category: 'Other', label: id, icon: '🔗' }
}

const CATEGORY_COLORS = {
  Orders: { bg: 'bg-amber-500', bgLight: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', ring: 'ring-amber-500/20' },
  Products: { bg: 'bg-emerald-500', bgLight: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-500/20' },
  Users: { bg: 'bg-blue-500', bgLight: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', ring: 'ring-blue-500/20' },
  Other: { bg: 'bg-gray-500', bgLight: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', ring: 'ring-gray-500/20' },
}

function UserAnalytics() {
  const [userStats, setUserStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const { getUserAnalytics } = useAdminApi();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getUserAnalytics();
        setUserStats(data);
      } catch (err) {
        console.log(err);
        setError(err.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [])

  // Process and categorize the data
  const { categorized, totalHits, maxCount, categories } = useMemo(() => {
    const processed = userStats.map(item => ({
      ...item,
      ...parseEndpoint(item._id),
    }));

    const total = processed.reduce((sum, item) => sum + item.count, 0);
    const max = Math.max(...processed.map(item => item.count), 1);

    const cats = {};
    processed.forEach(item => {
      if (!cats[item.category]) cats[item.category] = { count: 0, hits: 0 };
      cats[item.category].count++;
      cats[item.category].hits += item.count;
    });

    return { categorized: processed, totalHits: total, maxCount: max, categories: cats };
  }, [userStats]);

  // Filter by active category
  const filteredStats = activeCategory === 'All'
    ? categorized
    : categorized.filter(item => item.category === activeCategory);

  // Sort by count descending
  const sortedStats = [...filteredStats].sort((a, b) => b.count - a.count);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 text-lg">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Failed to Load</h2>
          <p className="text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="text-gray-500 hover:text-gray-700 mb-4 inline-flex items-center gap-1 text-sm font-medium transition-colors"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Playfair Display', serif" }}>
            User Analytics
          </h1>
          <p className="text-gray-500 mt-1">API endpoint visit tracking</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {/* Total Hits */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Total Hits</p>
            <p className="text-3xl font-bold text-gray-900">{totalHits}</p>
            <p className="text-xs text-gray-400 mt-1">{userStats.length} endpoints</p>
          </div>

          {/* Category Cards */}
          {Object.entries(categories).map(([cat, data]) => {
            const colors = CATEGORY_COLORS[cat] || CATEGORY_COLORS.Other;
            return (
              <div
                key={cat}
                className={`bg-white rounded-xl shadow-sm border ${colors.border} p-5 hover:shadow-md transition-shadow cursor-pointer ring-2 ${activeCategory === cat ? colors.ring : 'ring-transparent'}`}
                onClick={() => setActiveCategory(activeCategory === cat ? 'All' : cat)}
              >
                <p className={`text-xs font-semibold ${colors.text} uppercase tracking-wider mb-1`}>{cat}</p>
                <p className="text-3xl font-bold text-gray-900">{data.hits}</p>
                <p className="text-xs text-gray-400 mt-1">{data.count} endpoint{data.count > 1 ? 's' : ''}</p>
              </div>
            );
          })}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {['All', ...Object.keys(categories)].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                activeCategory === cat
                  ? 'bg-gray-900 text-white shadow-md'
                  : 'bg-white text-gray-600 hover:bg-gray-200 border border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Endpoints Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <div className="col-span-1">#</div>
            <div className="col-span-5">Endpoint</div>
            <div className="col-span-4">Activity</div>
            <div className="col-span-2 text-right">Hits</div>
          </div>

          {/* Table Body */}
          {sortedStats.length === 0 ? (
            <div className="px-6 py-12 text-center text-gray-400">
              <div className="text-4xl mb-3">📊</div>
              <p>No analytics data available yet.</p>
            </div>
          ) : (
            sortedStats.map((item, index) => {
              const colors = CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other;
              const barWidth = (item.count / maxCount) * 100;

              return (
                <div
                  key={item._id}
                  className="grid grid-cols-12 gap-4 px-6 py-4 items-center border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors"
                >
                  {/* Rank */}
                  <div className="col-span-1 text-sm font-mono text-gray-400">
                    {index + 1}
                  </div>

                  {/* Endpoint Info */}
                  <div className="col-span-5 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-base">{item.icon}</span>
                      <span className="font-semibold text-gray-800 text-sm truncate">{item.label}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${colors.bgLight} ${colors.text}`}>
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-mono truncate pl-7" title={item._id}>{item._id}</p>
                    {item.detail && (
                      <p className="text-[10px] text-gray-300 font-mono truncate pl-7" title={item.detail}>ID: {item.detail}</p>
                    )}
                  </div>

                  {/* Bar Chart */}
                  <div className="col-span-4 flex items-center">
                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${colors.bg} transition-all duration-700 ease-out`}
                        style={{ width: `${barWidth}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Count */}
                  <div className="col-span-2 text-right">
                    <span className="text-lg font-bold text-gray-900">{item.count}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Info */}
        <div className="mt-6 text-center text-xs text-gray-400">
          Showing {sortedStats.length} of {userStats.length} tracked endpoints
        </div>

      </div>
    </div>
  )
}

export default UserAnalytics