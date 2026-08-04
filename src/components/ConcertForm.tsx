"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  COST_FIELDS,
  formatMoney,
  getTotalCost,
  type Concert,
} from "@/lib/concerts";
import { PageEnter } from "@/components/motion";

export type ConcertFormValues = {
  concert_name: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: string;
  hours_at_event: string;
  ticket_cost: string;
  ticket_fees: string;
  parking_cost: string;
  food_drink_cost: string;
  merchandise_cost: string;
  lodging_cost: string;
  travel_cost: string;
  other_cost: string;
  fun_rating: string;
  notes: string;
};

export const EMPTY_CONCERT_FORM: ConcertFormValues = {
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

export function concertToFormValues(concert: Concert): ConcertFormValues {
  return {
    concert_name: concert.concert_name,
    artist: concert.artist,
    venue: concert.venue,
    city: concert.city,
    state: concert.state,
    concert_date: concert.concert_date,
    distance_from_home: String(concert.distance_from_home ?? ""),
    hours_at_event: String(concert.hours_at_event ?? ""),
    ticket_cost: String(concert.ticket_cost ?? ""),
    ticket_fees: String(concert.ticket_fees ?? ""),
    parking_cost: String(concert.parking_cost ?? ""),
    food_drink_cost: String(concert.food_drink_cost ?? ""),
    merchandise_cost: String(concert.merchandise_cost ?? ""),
    lodging_cost: String(concert.lodging_cost ?? ""),
    travel_cost: String(concert.travel_cost ?? ""),
    other_cost: String(concert.other_cost ?? ""),
    fun_rating: String(concert.fun_rating ?? 7),
    notes: concert.notes ?? "",
  };
}

function moneyValue(raw: string): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function toPayload(form: ConcertFormValues) {
  return {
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
    fun_rating: Number(form.fun_rating),
    notes: form.notes.trim() || null,
  };
}

type ConcertFormProps =
  | { mode: "create" }
  | { mode: "edit"; concert: Concert };

export function ConcertForm(props: ConcertFormProps) {
  const router = useRouter();
  const isEdit = props.mode === "edit";
  const [form, setForm] = useState<ConcertFormValues>(
    isEdit ? concertToFormValues(props.concert) : EMPTY_CONCERT_FORM,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  function update(field: keyof ConcertFormValues, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const funRating = Number(form.fun_rating);
    if (!Number.isInteger(funRating) || funRating < 1 || funRating > 10) {
      setError("Fun rating must be a whole number from 1 to 10.");
      setLoading(false);
      return;
    }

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

    const payload = toPayload(form);

    if (isEdit) {
      const { error: updateError } = await supabase
        .from("concerts")
        .update(payload)
        .eq("id", props.concert.id)
        .eq("user_id", user.id);

      if (updateError) {
        setError(updateError.message || "Something went wrong. Try again.");
        toast.error("Couldn’t update concert", {
          description: "Something went wrong. Try again.",
        });
        setLoading(false);
        return;
      }

      toast.success("Concert updated!");
      setLoading(false);
      router.push("/concerts");
      router.refresh();
      return;
    }

    const { error: insertError } = await supabase.from("concerts").insert({
      ...payload,
      user_id: user.id,
    });

    if (insertError) {
      setError(insertError.message || "Something went wrong. Try again.");
      toast.error("Couldn’t save concert", {
        description: "Something went wrong. Try again.",
      });
      setLoading(false);
      return;
    }

    setForm(EMPTY_CONCERT_FORM);
    setLoading(false);
    toast.success("Concert saved!", {
      description: "Add another anytime from this form.",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <PageEnter>
      <form onSubmit={handleSubmit} className="page-section">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="page-title">
              {isEdit ? "Edit Concert" : "Add Concert"}
            </h1>
            <p className="page-subtitle">
              {isEdit
                ? "Update the details, costs, or fun rating for this show."
                : "Fill in the details. Total cost updates as you type."}
            </p>
          </div>
          <div className="stat bg-base-100 border border-base-300/40 shadow-sm rounded-box py-2 px-4 min-w-[10rem] sticky top-20 z-30">
            <div className="stat-title text-xs">Live total</div>
            <div className="stat-value text-2xl text-primary tracking-tight">
              {formatMoney(liveTotal)}
            </div>
          </div>
        </div>

        {error && (
          <div role="alert" className="alert alert-error">
            <span>{error}</span>
          </div>
        )}

        <section className="app-card">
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

        <section className="app-card">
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

        <section className="app-card">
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

        <section className="app-card">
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

        <div className="sticky bottom-20 sm:bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-box border border-base-300/40 bg-base-100/95 backdrop-blur-md p-3 shadow-md">
          <div className="text-sm">
            <span className="opacity-60">Total · </span>
            <span className="font-bold text-primary">
              {formatMoney(liveTotal)}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {isEdit ? (
              <Link href="/concerts" className="btn btn-ghost">
                Cancel
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setForm(EMPTY_CONCERT_FORM);
                  setError(null);
                }}
              >
                Clear form
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading && (
                <span className="loading loading-spinner loading-sm" />
              )}
              {loading
                ? "Saving…"
                : isEdit
                  ? "Save changes"
                  : "Save concert"}
            </button>
          </div>
        </div>
      </form>
    </PageEnter>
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
      <div className={prefix ? "join w-full" : "w-full"}>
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
          className={`input input-bordered w-full min-h-11 ${prefix ? "join-item" : ""}`}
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
