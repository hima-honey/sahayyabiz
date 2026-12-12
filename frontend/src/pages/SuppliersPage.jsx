import React, { useEffect, useState } from 'react';
import { Store, Truck, Package, Search, Send } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SampleBadge from '../components/SampleBadge';
import SpeakButton from '../components/SpeakButton';
import Modal from '../components/Modal';
import { apiRequest, getGuestKey } from '../utils/api';

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('All');
  const [search, setSearch] = useState('');
  const [activeSupplier, setActiveSupplier] = useState(null);
  const [quoteForm, setQuoteForm] = useState({ item_needed: '', quantity: '', notes: '' });
  const [statusMsg, setStatusMsg] = useState('');

  const loadSuppliers = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCat !== 'All') params.set('category', selectedCat);
      if (search.trim()) params.set('q', search.trim());
      const data = await apiRequest(`/api/suppliers?${params.toString()}`);
      setSuppliers(data.suppliers || []);
      setCategories(data.categories || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, [selectedCat]);

  const handleSubmitQuote = async (e) => {
    e.preventDefault();
    if (!activeSupplier) return;
    try {
      await apiRequest('/api/suppliers/quote-requests', {
        method: 'POST',
        body: JSON.stringify({
          guest_key: getGuestKey(),
          supplier_id: activeSupplier.id,
          supplier_name: activeSupplier.name,
          ...quoteForm,
        }),
      });
      setStatusMsg(`Sample quote inquiry logged for ${activeSupplier.name}! View it in your Dashboard.`);
      setActiveSupplier(null);
      setQuoteForm({ item_needed: '', quantity: '', notes: '' });
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Raw Materials & Packaging"
        sampleLabel="Sample Supplier Directory — Illustrative Only"
        title="Supplier Discovery"
        description="Compare sample wholesale raw-material hubs, minimum order quantities (MOQ), and cash-on-delivery options. These sample entries demonstrate how group-buying reduces input costs."
        speakText="Supplier Discovery lists illustrative wholesale material sources, minimum order quantities, and payment terms so women can pool orders and save."
      />

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="card-surface p-5">
            <div className="grid gap-4 md:grid-cols-3 md:items-end">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase text-forest-900/70">
                  Search Material or City
                </label>
                <div className="mt-1.5 flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-forest-900/45" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="e.g., glass jars, cotton, ragi, jute, soap base"
                      className="input-field pl-9"
                    />
                  </div>
                  <button type="button" onClick={loadSuppliers} className="btn-primary py-2">
                    Search
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-forest-900/70">
                  Material Category
                </label>
                <select
                  value={selectedCat}
                  onChange={(e) => setSelectedCat(e.target.value)}
                  className="input-field mt-1.5"
                >
                  <option value="All">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {statusMsg && (
            <div className="mt-4 rounded-xl border border-forest-800/30 bg-forest-50 px-4 py-3 text-sm font-medium text-forest-900">
              {statusMsg}
            </div>
          )}

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {suppliers.map((sup) => (
              <div key={sup.id} className="card-surface flex flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <SampleBadge label="Sample Supplier Listing" />
                    <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold text-forest-900">
                      {sup.category}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-forest-950">{sup.name}</h3>
                  <p className="mt-1 text-xs font-medium text-forest-800">{sup.city}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(sup.products || []).map((p) => (
                      <span
                        key={p}
                        className="rounded-lg border border-cream-300 bg-cream-50 px-2.5 py-1 text-xs font-medium text-forest-950"
                      >
                        {p}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-cream-100 p-3.5 text-xs">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-terracotta-700" />
                      <div>
                        <span className="block text-forest-950/60">Min Order (MOQ)</span>
                        <span className="font-bold text-forest-950">{sup.moq}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 text-forest-800" />
                      <div>
                        <span className="block text-forest-950/60">Delivery & Price</span>
                        <span className="font-bold text-forest-950">
                          {sup.price_range} ({sup.delivery_days})
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-forest-950/65">
                    <strong>Payment:</strong> {sup.payment_terms} • {sup.contact_note}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-cream-200 pt-4">
                  <SpeakButton
                    id={`sup-${sup.id}`}
                    text={`${sup.name} in ${sup.city}. Supplies ${(sup.products || []).join(', ')}. Minimum order ${sup.moq}.`}
                    compact
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSupplier(sup);
                      setQuoteForm({
                        item_needed: sup.products?.[0] || '',
                        quantity: sup.moq || '',
                        notes: '',
                      });
                    }}
                    className="btn-primary py-2 px-4 text-xs"
                  >
                    <Store className="h-3.5 w-3.5" />
                    <span>Request Sample Quote</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(activeSupplier)}
        onClose={() => setActiveSupplier(null)}
        title={`Sample Quote Request: ${activeSupplier?.name || ''}`}
      >
        <form onSubmit={handleSubmitQuote} className="space-y-4">
          <p className="rounded-xl bg-terracotta-50 p-3 text-xs text-terracotta-700">
            Note: This logs a demonstration quote request in MongoDB for planning practice.
          </p>
          <div>
            <label className="block text-xs font-semibold uppercase text-forest-900/70">
              Material Needed
            </label>
            <input
              type="text"
              required
              value={quoteForm.item_needed}
              onChange={(e) => setQuoteForm({ ...quoteForm, item_needed: e.target.value })}
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-forest-900/70">
              Quantity
            </label>
            <input
              type="text"
              value={quoteForm.quantity}
              onChange={(e) => setQuoteForm({ ...quoteForm, quantity: e.target.value })}
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-forest-900/70">
              Delivery Village / Group Order Notes
            </label>
            <textarea
              rows={3}
              value={quoteForm.notes}
              onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
              placeholder="e.g., Pooling order with 2 SHG members, prefer UPI on delivery"
              className="input-field mt-1"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            <Send className="h-4 w-4" /> Submit Sample Inquiry
          </button>
        </form>
      </Modal>
    </div>
  );
}
