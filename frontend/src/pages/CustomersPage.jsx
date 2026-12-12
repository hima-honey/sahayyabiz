import React, { useEffect, useState } from 'react';
import { Handshake, Plus, MapPin, Send, Store } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SampleBadge from '../components/SampleBadge';
import SpeakButton from '../components/SpeakButton';
import Modal from '../components/Modal';
import { apiRequest, getGuestKey } from '../utils/api';

export default function CustomersPage() {
  const [listings, setListings] = useState([]);
  const [tab, setTab] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [pitchListing, setPitchListing] = useState(null);
  const [pitchMessage, setPitchMessage] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [newListing, setNewListing] = useState({
    listing_type: 'seller_showcase',
    title: '',
    organization: '',
    location: '',
    category: 'Food & Spices',
    quantity_needed: '',
    target_budget: '',
    description: '',
  });

  const loadListings = async () => {
    try {
      const params = new URLSearchParams();
      if (tab !== 'All') params.set('type', tab);
      const data = await apiRequest(`/api/customers?${params.toString()}`);
      setListings(data.listings || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadListings();
  }, [tab]);

  const handleCreateListing = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/customers', {
        method: 'POST',
        body: JSON.stringify(newListing),
      });
      setShowAddModal(false);
      setNewListing({
        listing_type: 'seller_showcase',
        title: '',
        organization: '',
        location: '',
        category: 'Food & Spices',
        quantity_needed: '',
        target_budget: '',
        description: '',
      });
      setStatusMsg('Your product showcase listing has been published!');
      loadListings();
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  const handleSendPitch = async (e) => {
    e.preventDefault();
    if (!pitchListing) return;
    try {
      await apiRequest('/api/customers/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          guest_key: getGuestKey(),
          listing_id: pitchListing.id,
          listing_title: pitchListing.title,
          message: pitchMessage,
        }),
      });
      setPitchListing(null);
      setPitchMessage('');
      setStatusMsg('Your inquiry / pitch has been logged to your Dashboard!');
    } catch (err) {
      setStatusMsg(err.message);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Buyer & Showcase Network"
        sampleLabel="Includes Sample Buyer Leads"
        title="Customer Connect"
        description="Browse local institutional buyer leads—like hostels, schools, and neighborhood stores—or publish your own micro-business product card for local discovery."
        speakText="Customer Connect helps you find local bulk buyers and showcase your homemade products without middlemen."
        rightContent={
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn-accent"
          >
            <Plus className="h-4 w-4" /> List Your Product
          </button>
        }
      />

      <section className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'All', label: 'All Listings' },
              { id: 'buyer_lead', label: 'Buyer Leads (Bulk Demand)' },
              { id: 'seller_showcase', label: 'Women Seller Showcases' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  tab === t.id
                    ? 'bg-forest-900 text-white'
                    : 'border border-cream-300 bg-white text-forest-950 hover:bg-cream-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {statusMsg && (
            <div className="mt-4 rounded-xl border border-forest-800/30 bg-forest-50 px-4 py-3 text-sm font-medium text-forest-900">
              {statusMsg}
            </div>
          )}

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <article key={item.id} className="card-surface flex flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        item.listing_type === 'buyer_lead'
                          ? 'bg-forest-100 text-forest-900'
                          : 'bg-terracotta-100 text-terracotta-700'
                      }`}
                    >
                      {item.listing_type === 'buyer_lead' ? 'Buyer Need' : 'Seller Offer'}
                    </span>
                    {item.is_sample && <SampleBadge label="Sample Lead" />}
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-forest-950">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-forest-800">{item.organization}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-forest-950/60">
                    <MapPin className="h-3.5 w-3.5" /> {item.location} • {item.category}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-forest-950/75">
                    {item.description}
                  </p>

                  <div className="mt-4 space-y-1 rounded-xl bg-cream-100 p-3 text-xs">
                    <p>
                      <strong>Volume:</strong> {item.quantity_needed}
                    </p>
                    <p>
                      <strong>Price / Budget:</strong> {item.target_budget}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-cream-200 pt-4">
                  <SpeakButton
                    id={`cust-${item.id}`}
                    text={`${item.title}. ${item.organization} in ${item.location}. ${item.description}. Budget ${item.target_budget}.`}
                    compact
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPitchListing(item);
                      setPitchMessage(
                        item.listing_type === 'buyer_lead'
                          ? `Namaste, I can supply fresh sample packs for "${item.title}". Please share preferred trial date.`
                          : `Interested in ordering from "${item.title}".`
                      );
                    }}
                    className="btn-primary py-2 px-3.5 text-xs"
                  >
                    <Handshake className="h-3.5 w-3.5" />
                    <span>{item.listing_type === 'buyer_lead' ? 'Send Offer' : 'Connect'}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Add Showcase Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Publish Your Product or Service"
      >
        <form onSubmit={handleCreateListing} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold uppercase text-forest-900/70">
              Product / Service Title *
            </label>
            <input
              type="text"
              required
              value={newListing.title}
              onChange={(e) => setNewListing({ ...newListing, title: e.target.value })}
              placeholder="e.g., Fresh Homemade Sambar Masala (200g)"
              className="input-field mt-1"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-forest-900/70">
                Unit / Business Name
              </label>
              <input
                type="text"
                value={newListing.organization}
                onChange={(e) => setNewListing({ ...newListing, organization: e.target.value })}
                placeholder="e.g., Asha Spice Kitchen"
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-forest-900/70">
                Town / Village
              </label>
              <input
                type="text"
                value={newListing.location}
                onChange={(e) => setNewListing({ ...newListing, location: e.target.value })}
                className="input-field mt-1"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-forest-900/70">
                Order Size / Capacity
              </label>
              <input
                type="text"
                value={newListing.quantity_needed}
                onChange={(e) => setNewListing({ ...newListing, quantity_needed: e.target.value })}
                placeholder="e.g., 5 to 50 packs/week"
                className="input-field mt-1"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-forest-900/70">
                Price Rate
              </label>
              <input
                type="text"
                value={newListing.target_budget}
                onChange={(e) => setNewListing({ ...newListing, target_budget: e.target.value })}
                placeholder="e.g., ₹85 per 200g pack"
                className="input-field mt-1"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-forest-900/70">
              Description
            </label>
            <textarea
              rows={3}
              value={newListing.description}
              onChange={(e) => setNewListing({ ...newListing, description: e.target.value })}
              className="input-field mt-1"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            <Store className="h-4 w-4" /> Publish Listing
          </button>
        </form>
      </Modal>

      {/* Send Pitch Modal */}
      <Modal
        open={Boolean(pitchListing)}
        onClose={() => setPitchListing(null)}
        title={`Connect: ${pitchListing?.title || ''}`}
      >
        <form onSubmit={handleSendPitch} className="space-y-4">
          <textarea
            rows={4}
            required
            value={pitchMessage}
            onChange={(e) => setPitchMessage(e.target.value)}
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full">
            <Send className="h-4 w-4" /> Send Message
          </button>
        </form>
      </Modal>
    </div>
  );
}
