import type { TravelOffer } from "@/lib/catalog-api";

function priceText(offer: TravelOffer): string {
  if (offer.price <= 0) return "Price on request";
  return `${offer.currency} ${offer.price.toLocaleString()} ${offer.priceUnit.replaceAll("_", " ")}`;
}

export default function SearchResults({
  offers,
  onChoose,
}: {
  offers: TravelOffer[];
  onChoose: (offer: TravelOffer) => void;
}) {
  return (
    <section aria-label="Available travel options" className="mt-6 space-y-3">
      <h3 className="text-lg font-bold">Travel options ({offers.length})</h3>
      {offers.map((offer) => (
        <article key={offer._id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="font-semibold">{offer.name}</h4>
            <p className="mt-1 text-sm text-slate-600">{offer.summary}</p>
            <p className="mt-2 text-sm font-semibold text-ink">{priceText(offer)}</p>
          </div>
          <button type="button" className="btn-primary shrink-0" onClick={() => onChoose(offer)}>
            Request this option
          </button>
        </article>
      ))}
    </section>
  );
}
