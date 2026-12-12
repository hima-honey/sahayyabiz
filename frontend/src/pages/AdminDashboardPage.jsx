import React, { useEffect, useState } from 'react';
import {
  Users,
  Compass,
  FileText,
  MessageSquareHeart,
  ShieldCheck,
  Plus,
  Trash2,
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import SampleBadge from '../components/SampleBadge';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboardPage() {
  const { isAdmin, demoLogin } = useAuth();
  const [data, setData] = useState(null);
  const [opportunities, setOpportunities] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [newOpp, setNewOpp] = useState({
    title: '',
    category: 'Food & Spices',
    startup_cost_min: 2000,
    startup_cost_max: 6000,
    monthly_income_min: 7000,
    monthly_income_max: 15000,
    summary: '',
  });
  const [newSup, setNewSup] = useState({
    name: '',
    category: 'Packaging & Containers',
    city: '',
    moq: '25 units',
    price_range: '₹15–₹30',
  });
  const [msg, setMsg] = useState('');

  const loadAdminData = async () => {
    if (!isAdmin) return;
    try {
      const [dash, oppRes, supRes] = await Promise.all([
        apiRequest('/api/dashboard/admin'),
        apiRequest('/api/opportunities'),
        apiRequest('/api/suppliers'),
      ]);
      setData(dash);
      setOpportunities(oppRes.opportunities || []);
      setSuppliers(supRes.suppliers || []);
    } catch (err) {
      setMsg(err.message);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [isAdmin]);

  const handleAddOpp = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/opportunities', {
        method: 'POST',
        body: JSON.stringify(newOpp),
      });
      setNewOpp({
        title: '',
        category: 'Food & Spices',
        startup_cost_min: 2000,
        startup_cost_max: 6000,
        monthly_income_min: 7000,
        monthly_income_max: 15000,
        summary: '',
      });
      setMsg('New opportunity added to MongoDB catalog.');
      loadAdminData();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleDeleteOpp = async (id) => {
    try {
      await apiRequest(`/api/opportunities/${id}`, { method: 'DELETE' });
      loadAdminData();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleAddSupplier = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/suppliers', {
        method: 'POST',
        body: JSON.stringify({ ...newSup, products: [newSup.category] }),
      });
      setNewSup({
        name: '',
        category: 'Packaging & Containers',
        city: '',
        moq: '25 units',
        price_range: '₹15–₹30',
      });
      setMsg('New sample supplier added.');
      loadAdminData();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const handleDeleteSupplier = async (id) => {
    try {
      await apiRequest(`/api/suppliers/${id}`, { method: 'DELETE' });
      loadAdminData();
    } catch (err) {
      setMsg(err.message);
    }
  };

  if (!isAdmin) {
    return (
      <div>
        <PageHeader
          eyebrow="Operations Portal"
          title="Admin Dashboard"
          description="Platform administrators can manage livelihood opportunities, sample suppliers, schemes, and view platform activity."
        />
        <section className="py-16">
          <div className="mx-auto max-w-xl px-4 text-center">
            <div className="card-surface p-8">
              <ShieldCheck className="mx-auto h-10 w-10 text-terracotta-600" />
              <h2 className="mt-3 font-display text-2xl font-bold text-forest-950">
                Admin Access Required
              </h2>
              <p className="mt-2 text-sm text-forest-950/75">
                Sign in with the Demo Admin account to inspect analytics and manage catalog records
                in MongoDB.
              </p>
              <button
                type="button"
                onClick={() => demoLogin('admin')}
                className="btn-primary mt-6"
              >
                <ShieldCheck className="h-4 w-4" /> Sign In as Demo Admin
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const m = data?.metrics || {};

  return (
    <div>
      <PageHeader
        eyebrow="Platform Operations & Analytics"
        sampleLabel="Live MongoDB State"
        title="Admin Dashboard"
        description="Monitor user activity, manage business opportunities and sample suppliers, and oversee mentor requests."
      />

      <section className="py-10">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          {msg && (
            <div className="rounded-xl border border-forest-800/30 bg-forest-50 px-4 py-3 text-sm font-medium text-forest-900">
              {msg}
            </div>
          )}

          {/* KPI Metrics */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={Users} label="Registered Users" value={m.total_users ?? 0} />
            <StatCard
              icon={Compass}
              label="Opportunities"
              value={m.total_opportunities ?? 0}
              accent="orange"
            />
            <StatCard icon={FileText} label="Business Plans" value={m.total_plans ?? 0} />
            <StatCard
              icon={MessageSquareHeart}
              label="AI Companion Turns"
              value={m.total_ai_turns ?? 0}
              accent="orange"
            />
          </div>

          {/* Manage Opportunities + Suppliers */}
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Add & Manage Opportunities */}
            <div className="card-surface p-6">
              <h2 className="font-display text-xl font-bold text-forest-950">
                Manage Business Opportunities
              </h2>
              <form onSubmit={handleAddOpp} className="mt-4 space-y-3 rounded-xl bg-cream-100 p-4">
                <input
                  type="text"
                  required
                  value={newOpp.title}
                  onChange={(e) => setNewOpp({ ...newOpp, title: e.target.value })}
                  placeholder="Opportunity title"
                  className="input-field"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={newOpp.category}
                    onChange={(e) => setNewOpp({ ...newOpp, category: e.target.value })}
                    placeholder="Category"
                    className="input-field"
                  />
                  <input
                    type="number"
                    value={newOpp.startup_cost_min}
                    onChange={(e) =>
                      setNewOpp({ ...newOpp, startup_cost_min: Number(e.target.value) })
                    }
                    placeholder="Min Startup ₹"
                    className="input-field"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newOpp.summary}
                  onChange={(e) => setNewOpp({ ...newOpp, summary: e.target.value })}
                  placeholder="Short description..."
                  className="input-field"
                />
                <button type="submit" className="btn-primary py-2 text-xs">
                  <Plus className="h-3.5 w-3.5" /> Add Opportunity
                </button>
              </form>

              <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
                {opportunities.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between rounded-xl bg-cream-50 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-forest-950">{o.title}</p>
                      <p className="text-forest-950/60">{o.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteOpp(o.id)}
                      className="rounded-lg p-1.5 text-forest-950/50 hover:bg-terracotta-50 hover:text-terracotta-700"
                      aria-label="Delete opportunity"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Add & Manage Suppliers */}
            <div className="card-surface p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-forest-950">
                  Manage Sample Suppliers
                </h2>
                <SampleBadge label="Sample Catalog" />
              </div>
              <form onSubmit={handleAddSupplier} className="mt-4 space-y-3 rounded-xl bg-cream-100 p-4">
                <input
                  type="text"
                  required
                  value={newSup.name}
                  onChange={(e) => setNewSup({ ...newSup, name: e.target.value })}
                  placeholder="Supplier name (mark Sample)"
                  className="input-field"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={newSup.city}
                    onChange={(e) => setNewSup({ ...newSup, city: e.target.value })}
                    placeholder="City / Hub"
                    className="input-field"
                  />
                  <input
                    type="text"
                    value={newSup.moq}
                    onChange={(e) => setNewSup({ ...newSup, moq: e.target.value })}
                    placeholder="Min order"
                    className="input-field"
                  />
                </div>
                <button type="submit" className="btn-accent py-2 text-xs">
                  <Plus className="h-3.5 w-3.5" /> Add Sample Supplier
                </button>
              </form>

              <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
                {suppliers.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl bg-cream-50 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-forest-950">{s.name}</p>
                      <p className="text-forest-950/60">
                        {s.city} • MOQ: {s.moq}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSupplier(s.id)}
                      className="rounded-lg p-1.5 text-forest-950/50 hover:bg-terracotta-50 hover:text-terracotta-700"
                      aria-label="Delete supplier"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Users & Recent Activity */}
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="card-surface p-6">
              <h2 className="font-display text-xl font-bold text-forest-950">Recent Users</h2>
              <div className="mt-4 space-y-2.5">
                {(data?.users || []).map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between rounded-xl bg-cream-50 px-4 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-forest-950">{u.name}</p>
                      <p className="text-forest-950/60">
                        {u.email || u.phone} • {u.location || 'India'}
                      </p>
                    </div>
                    <span className="rounded-full bg-forest-100 px-2.5 py-0.5 font-bold uppercase text-forest-900">
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-surface p-6">
              <h2 className="font-display text-xl font-bold text-forest-950">
                Recent Mentor Requests & Plans
              </h2>
              <div className="mt-4 space-y-2.5">
                {(data?.recent_bookings || []).map((b) => (
                  <div key={b.id} className="rounded-xl bg-cream-50 px-4 py-2.5 text-xs">
                    <p className="font-bold text-forest-950">
                      {b.requester_name} → {b.mentor_name}
                    </p>
                    <p className="text-forest-950/70">{b.question}</p>
                  </div>
                ))}
                {(data?.recent_plans || []).map((p) => (
                  <div key={p.id} className="rounded-xl bg-cream-50 px-4 py-2.5 text-xs">
                    <p className="font-bold text-forest-950">Plan: {p.business_name}</p>
                    <p className="text-forest-950/70">
                      {p.category} • Budget ₹{Number(p.startup_budget || 0).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
