import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { ExpoStats } from "@/types/expo";

type ExpoStatsPanelProps = {
  expoId: number;
};

function percent(part: number, whole: number) {
  return whole === 0 ? 0 : Math.round((part / whole) * 100);
}

function ExpoStatsPanel({ expoId }: ExpoStatsPanelProps) {
  const [stats, setStats] = useState<ExpoStats | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    apiRequest<ExpoStats>(`/expos/${expoId}/stats`)
      .then(setStats)
      .catch(() => setHasError(true));
  }, [expoId]);

  if (hasError) {
    return (
      <p className="text-sm text-destructive">Could not load the statistics.</p>
    );
  }

  if (!stats) {
    return (
      <p className="text-sm text-muted-foreground">Loading statistics...</p>
    );
  }

  const tiles = [
    {
      label: "Tickets sold",
      value: `${stats.tickets_sold} of ${stats.tickets_total}`,
    },
    { label: "Revenue", value: formatPrice(stats.revenue) },
    {
      label: "Sold",
      value: `${percent(stats.tickets_sold, stats.tickets_total)}%`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-lg bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">{tile.label}</p>
            <p className="text-2xl font-bold">{tile.value}</p>
          </div>
        ))}
      </div>

      {stats.ticket_types.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No ticket types yet. Add one on the Ticket Types page.
        </p>
      ) : (
        <div className="space-y-4">
          {stats.ticket_types.map((type) => {
            const share = percent(type.sold, type.quantity);

            return (
              <div key={type.id} className="space-y-1.5">
                <div className="flex flex-wrap justify-between gap-x-4 text-sm">
                  <span className="font-medium">{type.name}</span>
                  <span className="text-muted-foreground">
                    {type.sold} of {type.quantity} sold ·{" "}
                    {formatPrice(type.revenue)}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-[#f4511e]"
                    style={{ width: `${share}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ExpoStatsPanel;
