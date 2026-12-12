import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Save, Calculator } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SpeakButton from '../components/SpeakButton';
import { apiRequest, getGuestKey } from '../utils/api';

export default function PricingPage() {
  const guestKey = getGuestKey();

  const [productName, setProductName] = useState('Homemade Mango Pickle (250g Jar)');
  const [unitLabel, setUnitLabel] = useState('jar');
  const [batchUnits, setBatchUnits] = useState(20);
  const [materials, setMaterials] = useState([
    { name: 'Raw Mangoes & Salt', cost: 450 },
    { name: 'Cold-Pressed Mustard Oil & Spices', cost: 520 },
  ]);
  const [packagingCost, setPackagingCost] = useState(360);
  const [transportCost, setTransportCost] = useState(120);
  const [overheadCost, setOverheadCost] = useState(90);
  const [labourHours, setLabourHours] = useState(4);
  const [hourlyWage, setHourlyWage] = useState(80);
  const [wastagePct, setWastagePct] = useState(5);
  const [marginPct, setMarginPct] = useState(30);
  const [monthlyUnitsEst, setMonthlyUnitsEst] = useState(180);

  const [result, setResult] = useState(null);
  const [savedItems, setSavedItems] = useState([]);
  const [msg, setMsg] = useState('');

  const runCalculation = async () => {
    try {
      const data = await apiRequest('/api/pricing/calculate', {
        method: 'POST',
        body: JSON.stringify({
          batch_units: batchUnits,
          materials,
          packaging_cost: packagingCost,
          transport_cost: transportCost,
          overhead_cost: overheadCost,
          labour_hours: labourHours,
          hourly_wage: hourlyWage,
          wastage_pct: wastagePct,
          profit_margin_pct: marginPct,
          monthly_units_est: monthlyUnitsEst,
        }),
      });
      setResult(data.calculation);
    } catch (err) {
      setMsg(err.message);
    }
  };

  const loadSaved = async () => {
    try {
      const data = await apiRequest(`/api/pricing/saved?guest_key=${encodeURIComponent(guestKey)}`);
      setSavedItems(data.items || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    runCalculation();
  }, [
    batchUnits,
    materials,
    packagingCost,
    transportCost,
    overheadCost,
    labourHours,
    hourlyWage,
    wastagePct,
    marginPct,
    monthlyUnitsEst,
  ]);

  useEffect(() => {
    loadSaved();
  }, []);

  const handleSave = async () => {
    if (!productName.trim()) return;
    try {
      await apiRequest('/api/pricing/saved', {
        method: 'POST',
        body: JSON.stringify({
          guest_key: guestKey,
          product_name: productName,
          unit_label: unitLabel,
          batch_units: batchUnits,
          materials,
          packaging_cost: packagingCost,
          transport_cost: transportCost,
          overhead_cost: overheadCost,
          labour_hours: labourHours,
          hourly_wage: hourlyWage,
          wastage_pct: wastagePct,
          profit_margin_pct: marginPct,
          monthly_units_est: monthlyUnitsEst,
        }),
      });
      setMsg('Pricing calculation saved!');
      loadSaved();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const addMaterial = () => setMaterials([...materials, { name: '', cost: 0 }]);
  const updateMaterial = (idx, key, val) => {
    setMaterials(materials.map((m, i) => (i === idx ? { ...m, [key]: val } : m)));
  };
  const removeMaterial = (idx) => setMaterials(materials.filter((_, i) => i !== idx));

  const voiceSummary = result
    ? `For ${productName}, your total batch cost for ${result.batch_units} ${unitLabel}s is ${result.total_batch_cost} rupees, which is ${result.unit_cost} rupees per ${unitLabel}. Recommended retail price is ${result.retail_unit_price} rupees, giving ${result.profit_per_unit} rupees profit per ${unitLabel}.`
    : '';

  return (
    <div>
      <PageHeader
        eyebrow="Unit Economics & Margin Tool"
        title="Smart Pricing Calculator"
        description="Protect your livelihood by counting every hidden cost—packaging, transport, wastage, and your own labour hours—before setting your selling price."
        speakText={voiceSummary || 'Smart Pricing Calculator'}
      />

      <section className="py-10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Inputs */}
          <div className="card-surface p-6 lg:col-span-7 space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase text-forest-900/70">
                  Product / Service Name
                </label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="input-field mt-1.5"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-forest-900/70">
                  Units per Batch ({unitLabel})
                </label>
                <input
                  type="number"
                  min={1}
                  value={batchUnits}
                  onChange={(e) => setBatchUnits(Math.max(1, Number(e.target.value)))}
                  className="input-field mt-1.5"
                />
              </div>
            </div>

            {/* Materials */}
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-forest-950">
                  Raw Materials for This Batch
                </h2>
                <button
                  type="button"
                  onClick={addMaterial}
                  className="inline-flex items-center gap-1 rounded-lg bg-cream-100 px-3 py-1.5 text-xs font-semibold text-forest-900 hover:bg-cream-200"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Item
                </button>
              </div>
              <div className="mt-3 space-y-2.5">
                {materials.map((m, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={m.name}
                      onChange={(e) => updateMaterial(idx, 'name', e.target.value)}
                      placeholder="Material name"
                      className="input-field flex-1"
                    />
                    <input
                      type="number"
                      min={0}
                      value={m.cost}
                      onChange={(e) => updateMaterial(idx, 'cost', Number(e.target.value))}
                      placeholder="₹ Cost"
                      className="input-field w-28"
                    />
                    {materials.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMaterial(idx)}
                        className="rounded-lg p-2 text-forest-950/50 hover:bg-terracotta-50 hover:text-terracotta-700"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Overheads & Labour */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-forest-900/70">
                  Packaging & Labels (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={packagingCost}
                  onChange={(e) => setPackagingCost(Number(e.target.value))}
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest-900/70">
                  Transport / Delivery (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={transportCost}
                  onChange={(e) => setTransportCost(Number(e.target.value))}
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest-900/70">
                  Gas / Electricity (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={overheadCost}
                  onChange={(e) => setOverheadCost(Number(e.target.value))}
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest-900/70">
                  Your Work Hours
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={labourHours}
                  onChange={(e) => setLabourHours(Number(e.target.value))}
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest-900/70">
                  Fair Wage / Hour (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={hourlyWage}
                  onChange={(e) => setHourlyWage(Number(e.target.value))}
                  className="input-field mt-1"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-forest-900/70">
                  Wastage Buffer (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={wastagePct}
                  onChange={(e) => setWastagePct(Number(e.target.value))}
                  className="input-field mt-1"
                />
              </div>
            </div>

            {/* Sliders */}
            <div className="grid gap-5 rounded-2xl bg-cream-100 p-4 sm:grid-cols-2">
              <div>
                <div className="flex justify-between text-xs font-bold text-forest-950">
                  <span>Target Profit Margin</span>
                  <span className="text-terracotta-700">{marginPct}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={80}
                  value={marginPct}
                  onChange={(e) => setMarginPct(Number(e.target.value))}
                  className="mt-2 w-full accent-terracotta-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold text-forest-950">
                  <span>Expected Monthly Sales</span>
                  <span className="text-forest-900">{monthlyUnitsEst} {unitLabel}s</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={1000}
                  step={10}
                  value={monthlyUnitsEst}
                  onChange={(e) => setMonthlyUnitsEst(Number(e.target.value))}
                  className="mt-2 w-full accent-forest-900"
                />
              </div>
            </div>
          </div>

          {/* Live Output */}
          <div className="space-y-5 lg:col-span-5">
            {result && (
              <div className="card-surface bg-forest-950 p-6 text-cream-50">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta-500">
                    <Calculator className="h-4 w-4" /> Live Price Recommendation
                  </span>
                  <SpeakButton id="pricing-readout" text={voiceSummary} compact label="Hear Summary" />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-forest-900 p-4">
                    <p className="text-xs text-cream-200/75">True Cost / {unitLabel}</p>
                    <p className="mt-1 font-display text-2xl font-bold text-white">
                      ₹{result.unit_cost}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-terracotta-600 p-4">
                    <p className="text-xs text-white/85">Retail Price / {unitLabel}</p>
                    <p className="mt-1 font-display text-2xl font-bold text-white">
                      ₹{result.retail_unit_price}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-forest-800 bg-forest-900/70 px-4 py-3 text-xs">
                  <span>Wholesale Price (Shops / Hostels)</span>
                  <span className="font-bold text-cream-50">₹{result.wholesale_unit_price} / {unitLabel}</span>
                </div>

                <div className="mt-5 space-y-2 border-t border-forest-800 pt-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-cream-200/75">Raw Materials</span>
                    <span className="font-semibold">₹{result.materials_total}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-cream-200/75">Packaging + Transport + Fuel</span>
                    <span className="font-semibold">
                      ₹{result.packaging_total + result.transport_total + result.overhead_total}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-cream-200/75">Your Paid Labour Value</span>
                    <span className="font-semibold">₹{result.labour_total}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-cream-200/75">Wastage Buffer ({wastagePct}%)</span>
                    <span className="font-semibold">₹{result.wastage_buffer}</span>
                  </div>
                  <div className="flex justify-between border-t border-forest-800 pt-2 text-sm font-bold text-white">
                    <span>Monthly Profit Estimate ({result.monthly_units_est} {unitLabel}s)</span>
                    <span className="text-terracotta-500">
                      ₹{result.projected_monthly_profit.toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-bold text-forest-950 hover:bg-cream-100"
                >
                  <Save className="h-4 w-4" />
                  <span>Save This Price Sheet</span>
                </button>
                {msg && <p className="mt-3 text-center text-xs text-cream-200">{msg}</p>}
              </div>
            )}

            {savedItems.length > 0 && (
              <div className="card-surface p-5">
                <h3 className="font-display text-lg font-bold text-forest-950">
                  Saved Price Sheets ({savedItems.length})
                </h3>
                <div className="mt-3 space-y-2.5">
                  {savedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl bg-cream-50 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-forest-950">{item.product_name}</p>
                        <p className="text-forest-950/65">
                          Cost: ₹{item.result?.unit_cost} • Retail: ₹{item.result?.retail_unit_price}
                        </p>
                      </div>
                      <span className="font-bold text-forest-800">
                        +₹{item.result?.profit_per_unit}/{item.unit_label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
