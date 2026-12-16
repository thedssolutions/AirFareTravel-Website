"use client";

import { useState } from "react";
import {
  buildTravelCatalogCsv,
  parseTravelCatalogCsv,
  TRAVEL_CSV_COLUMNS,
  type TravelCsvInput,
  type TravelCsvSummary,
} from "@/lib/travel-catalog-csv";
import {
  listTravelCatalog,
  saveTravelOffer,
  TRAVEL_SERVICES,
  type TravelOffer,
} from "@/services/admin/travel";

type ConflictMode = "skip" | "update";
type ExistingOffers = Map<string, TravelOffer>;

const fieldClass =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900";

function offerKey(service: string, slug: string): string {
  return `${service}:${slug.toLowerCase()}`;
}

async function loadExistingOffers(): Promise<ExistingOffers> {
  const lists = await Promise.all(
    TRAVEL_SERVICES.map((service) => listTravelCatalog(service)),
  );
  return new Map(
    lists.flat().map((offer) => [offerKey(offer.service, offer.slug), offer]),
  );
}

function downloadCsv(fileName: string, content: string): void {
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function TravelCatalogImportExport() {
  const [summary, setSummary] = useState<TravelCsvSummary | null>(null);
  const [existing, setExisting] = useState<ExistingOffers>(new Map());
  const [existingLoaded, setExistingLoaded] = useState(false);
  const [fileName, setFileName] = useState("");
  const [mode, setMode] = useState<ConflictMode>("skip");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [rowErrors, setRowErrors] = useState<string[]>([]);

  async function handleFile(file?: File) {
    setSummary(null);
    setRowErrors([]);
    setNotice("");
    setError("");
    setExistingLoaded(false);
    if (!file) return;

    setBusy(true);
    setFileName(file.name);
    try {
      const parsed = parseTravelCatalogCsv(await file.text());
      setSummary(parsed);
      const currentOffers = await loadExistingOffers();
      setExisting(currentOffers);
      setExistingLoaded(true);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not read the file or load the travel catalog.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function importOffers() {
    if (!summary || !existingLoaded) return;
    setBusy(true);
    setError("");
    setNotice("");
    setRowErrors([]);

    let created = 0;
    let updated = 0;
    let skipped = 0;
    const failures: string[] = [];
    for (const row of summary.rows) {
      const item = row.item;
      if (!item) continue;

      const current = existing.get(offerKey(item.service, item.input.slug));
      if (current && mode === "skip") {
        skipped += 1;
        continue;
      }

      try {
        await saveTravelOffer(item.service, item.input, current?._id);
        if (current) updated += 1;
        else created += 1;
      } catch (reason) {
        failures.push(
          `Row ${row.rowNumber} (${item.service}/${item.input.slug}): ${reason instanceof Error ? reason.message : "Save failed."}`,
        );
      }
    }

    setRowErrors(failures);
    if (failures.length > 0) {
      setError(
        `Import partially completed: created ${created}, updated ${updated}, skipped ${skipped}, failed ${failures.length}.`,
      );
    } else {
      setNotice(`Created ${created}, updated ${updated}, skipped ${skipped}.`);
    }
    setSummary(null);
    setBusy(false);
  }

  async function exportOffers() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const lists = await Promise.all(
        TRAVEL_SERVICES.map((service) => listTravelCatalog(service)),
      );
      const items: TravelCsvInput[] = lists.flat().map((offer) => ({
        service: offer.service,
        input: {
          slug: offer.slug,
          name: offer.name,
          summary: offer.summary,
          price: offer.price,
          currency: offer.currency,
          priceUnit: offer.priceUnit,
          ...(offer.imageUrl ? { imageUrl: offer.imageUrl } : {}),
          attributes: offer.attributes,
          active: offer.active,
        },
      }));
      const date = new Date().toISOString().slice(0, 10);
      downloadCsv(`travel-catalog-${date}.csv`, buildTravelCatalogCsv(items));
      setNotice(`Exported ${items.length} travel offers.`);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not export the travel catalog.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Travel catalog CSV
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Import and export customer-facing offers. Imports are saved through
            the same API as the Travel Catalog.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm font-medium text-gray-700 dark:text-gray-300">
            CSV file
            <input
              className={fieldClass}
              type="file"
              accept=".csv,text/csv"
              disabled={busy}
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />
          </label>
          <button
            type="button"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-700"
            disabled={busy}
            onClick={() =>
              downloadCsv(
                "travel-catalog-template.csv",
                buildTravelCatalogCsv([]),
              )
            }
          >
            Download CSV template
          </button>
          <button
            type="button"
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            disabled={busy}
            onClick={() => void exportOffers()}
          >
            {busy ? "Working…" : "Export all offers"}
          </button>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Columns: {TRAVEL_CSV_COLUMNS.join(", ")}. The `attributes` column must
          contain a JSON object matching the selected service.
        </p>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300"
        >
          {notice}
        </p>
      )}
      {rowErrors.length > 0 && (
        <ul
          role="alert"
          className="space-y-1 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300"
        >
          {rowErrors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      {summary && (
        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {fileName}: {summary.rows.length} rows, {summary.validCount}{" "}
              valid, {summary.errorCount} with errors.
            </p>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              Existing offers
              <select
                className={fieldClass}
                value={mode}
                onChange={(event) =>
                  setMode(event.target.value as ConflictMode)
                }
              >
                <option value="skip">Skip</option>
                <option value="update">Update</option>
              </select>
            </label>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="w-full min-w-[700px] text-start text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  {["Row", "Service", "Slug", "Name", "Result"].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="px-3 py-2 text-start font-medium"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {summary.rows.slice(0, 100).map((row) => (
                  <tr
                    key={row.rowNumber}
                    className="border-t border-gray-200 dark:border-gray-800"
                  >
                    <td className="px-3 py-2">{row.rowNumber}</td>
                    <td className="px-3 py-2">{row.item?.service ?? "—"}</td>
                    <td className="px-3 py-2">{row.item?.input.slug ?? "—"}</td>
                    <td className="px-3 py-2">{row.item?.input.name ?? "—"}</td>
                    <td className="px-3 py-2">
                      {row.errors.length ? (
                        <span className="text-red-600">
                          {row.errors.join("; ")}
                        </span>
                      ) : (
                        <span className="text-green-600">Ready</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            disabled={busy || !existingLoaded || summary.validCount === 0}
            onClick={() => void importOffers()}
          >
            {busy ? "Importing…" : `Import ${summary.validCount} valid offers`}
          </button>
        </section>
      )}
    </div>
  );
}
