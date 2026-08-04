"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { COST_FIELDS, formatMoney, getTotalCost } from "@/lib/concerts";

const EMPTY_FORM = {
  concert_name: "",
  artist: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  distance_from_home: "",
  hours_at_event: "",
  ticket_cost: "",
  ticket_fees: "",
  parking_cost: "",
  food_drink_cost: "",
  merchandise_cost: "",
  lodging_cost: "",
  travel_cost: "",
  other_cost: "",
  fun_rating: "7",
  notes: "",
};

function moneyValue(raw: string): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function AddConcertForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const liveTotal = useMemo(
    () =>
      getTotalCost({
        ticket_cost: moneyValue(form.ticket_cost),
        ticket_fees: moneyValue(form.ticket_fees),
        parking_cost: moneyValue(form.parking_cost),
        food_drink_cost: moneyValue(form.food_drink_cost),
        merchandise_cost: moneyValue(form.merchandise_cost),
        lodging_cost: moneyValue(form.lodging_cost),
        travel_cost: moneyValue(form.travel_cost),
        other_cost: moneyValue(form.other_cost),
      }),
    [form],
  );

  function update(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setError("You need to be logged in to save a concert.");
      setLoading(false);
      return;
    }

    const funRating = Number(form.fun_rating);
    if (!Number.isInteger(funRating) || funRating < 1 || funRating > 10) {
      setError("Fun rating must be a whole number from 1 to 10.");
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase.from("concerts").insert({
      user_id: user.id,
      concert_name: form.concert_name.trim(),
      artist: form.artist.trim(),
      venue: form.venue.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      concert_date: form.concert_date,
      distance_from_home: moneyValue(form.distance_from_home),
      hours_at_event: moneyValue(form.hours_at_event),
      ticket_cost: moneyValue(form.ticket_cost),
      ticket_fees: moneyValue(form.ticket_fees),
      parking_cost: moneyValue(form.parking_cost),
      food_drink_cost: moneyValue(form.food_drink_cost),
      merchandise_cost: moneyValue(form.merchandise_cost),
      lodging_cost: moneyValue(form.lodging_cost),
      travel_cost: moneyValue(form.travel_cost),
      other_cost: moneyValue(form.other_cost),
      fun_rating: funRating,
      notes: form.notes.trim() || null,
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setForm(EMPTY_FORM);
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Add Concert</h1>
          <p className="text-sm opacity-70">
            Fill in the details. Total cost updates as you type.
          </p>
        </div>
        <div className="stat bg-base-100 shadow rounded-box py-2 px-4 min-w-[10rem]">
          <div className="stat-title text-xs">Live total</div>
          <div className="stat-value text-2xl text-primary">
            {formatMoney(liveTotal)}
          </div>
        </div>
      </div>

      {success && (
        <div role="alert" className="alert alert-success">
          <span>Concert saved! Add another anytime.</span>
        </div>
      )}
      {error && (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <section className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title text-lg">Concert details</h2>
          <p className="text-sm opacity-70 -mt-1 mb-2">
            Where and when you went to the show.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Concert name"
              required
              value={form.concert_name}
              onChange={(v) => update("concert_name", v)}
              placeholder="Summer Stadium Tour"
              helper="A short name you’ll recognize later"
            />
            <Field
              label="Artist or band"
              required
              value={form.artist}
              onChange={(v) => update("artist", v)}
              placeholder="The Band Name"
            />
            <Field
              label="Venue"
              required
              value={form.venue}
              onChange={(v) => update("venue", v)}
              placeholder="Red Rocks Amphitheatre"
            />
            <Field
              label="City"
              required
              value={form.city}
              onChange={(v) => update("city", v)}
            />
            <Field
              label="State"
              required
              value={form.state}
              onChange={(v) => update("state", v)}
              placeholder="CO"
            />
            <Field
              label="Concert date"
              required
              type="date"
              value={form.concert_date}
              onChange={(v) => update("concert_date", v)}
            />
            <Field
              label="Distance from home (miles)"
              type="number"
              min="0"
              step="0.1"
              value={form.distance_from_home}
              onChange={(v) => update("distance_from_home", v)}
              helper="About how far you traveled one way"
            />
            <Field
              label="Hours at the event"
              type="number"
              min="0"
              step="0.1"
              required
              value={form.hours_at_event}
              onChange={(v) => update("hours_at_event", v)}
              helper="Used for cost-per-hour on the dashboard"
            />
          </div>
        </div>
      </section>

      <section className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title text-lg">Costs</h2>
          <p className="text-sm opacity-70 -mt-1 mb-2">
            Enter 0 if a category didn’t apply.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {COST_FIELDS.map((field) => (
              <Field
                key={field.key}
                label={field.label}
                type="number"
                min="0"
                step="0.01"
                value={form[field.key]}
                onChange={(v) => update(field.key, v)}
                prefix="$"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title text-lg">Fun rating</h2>
          <p className="text-sm opacity-70 -mt-1 mb-2">
            How much fun was it? 1 = Terrible Time · 10 = Best Time Ever
          </p>
          <div className="flex flex-col gap-3">
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={form.fun_rating}
              onChange={(e) => update("fun_rating", e.target.value)}
              className="range range-primary"
            />
            <div className="flex justify-between text-xs opacity-60 px-1">
              <span>1 Terrible Time</span>
              <span className="font-bold text-base text-primary">
                {form.fun_rating}
              </span>
              <span>10 Best Time Ever</span>
            </div>
          </div>
        </div>
      </section>

      <section className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title text-lg">Notes</h2>
          <textarea
            className="textarea textarea-bordered w-full min-h-28"
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            placeholder="Favorite song, who you went with, anything you want to remember…"
          />
        </div>
      </section>

      <div className="flex flex-wrap gap-3 justify-end">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            setForm(EMPTY_FORM);
            setError(null);
            setSuccess(false);
          }}
        >
          Clear form
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Saving…" : "Save concert"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  placeholder,
  helper,
  min,
  step,
  prefix,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  helper?: string;
  min?: string;
  step?: string;
  prefix?: string;
}) {
  return (
    <label className="form-control w-full">
      <span className="label-text font-medium mb-1.5">{label}</span>
      <div className={prefix ? "join w-full" : ""}>
        {prefix && (
          <span className="join-item btn btn-sm pointer-events-none no-animation">
            {prefix}
          </span>
        )}
        <input
          type={type}
          required={required}
          min={min}
          step={step}
          placeholder={placeholder}
          className={`input input-bordered w-full ${prefix ? "join-item" : ""}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {helper && (
        <span className="label-text-alt opacity-60 mt-1">{helper}</span>
      )}
    </label>
  );
}
