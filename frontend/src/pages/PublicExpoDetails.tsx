import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import PublicLayout from "@/components/public/PublicLayout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import { formatLocation, formatPrice } from "@/lib/format";
import type { Expo, Industry, Location, TicketType } from "@/types/expo";

type PageData = {
  expo: Expo;
  industry?: Industry;
  location?: Location;
  ticketTypes: TicketType[];
};

function PublicExpoDetails() {
  const { expoId } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState<PageData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [expo, industries, locations, ticketTypes] = await Promise.all([
          apiRequest<Expo>(`/expos/${expoId}`),
          apiRequest<Industry[]>("/industries/"),
          apiRequest<Location[]>("/locations/"),
          apiRequest<TicketType[]>("/ticket-types/"),
        ]);

        setData({
          expo,
          industry: industries.find((item) => item.id === expo.industry_id),
          location: locations.find((item) => item.id === expo.location_id),
          ticketTypes: ticketTypes.filter((type) => type.expo_id === expo.id),
        });
      } catch {
        // A missing expo is shown as "not found" below.
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, [expoId]);

  function renderBuyButton() {
    if (!user) {
      return (
        <Button nativeButton={false} render={<Link to="/login" />}>
          Log in to buy tickets
        </Button>
      );
    }

    if (user.role === "visitor") {
      return (
        <Button
          nativeButton={false}
          render={<Link to={`/dashboard/expos/${expoId}`} />}
        >
          Buy tickets
        </Button>
      );
    }

    return (
      <Button
        variant="outline"
        nativeButton={false}
        render={<Link to={`/dashboard/expos/${expoId}`} />}
      >
        Open in dashboard
      </Button>
    );
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <Link
          to="/expos"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          All exhibitions
        </Link>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : !data ? (
          <p>This exhibition could not be found.</p>
        ) : (
          <>
            <div className="space-y-3">
              {data.industry?.name && (
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
                  {data.industry.name}
                </span>
              )}
              <h1 className="text-3xl font-bold tracking-tight">
                {data.expo.title ?? `Exhibition #${data.expo.id}`}
              </h1>
              <p className="text-muted-foreground">
                {data.expo.description || "No description available."}
              </p>
            </div>

            <div className="grid gap-4 rounded-xl border p-5 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">Opens</p>
                <p className="font-medium">
                  {new Date(data.expo.date_of_opening).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Closes</p>
                <p className="font-medium">
                  {new Date(data.expo.date_of_closing).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Opening hours</p>
                <p className="font-medium">
                  {data.expo.work_hours_opening || "-"} -{" "}
                  {data.expo.work_hours_closing || "-"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="font-medium">{formatLocation(data.location)}</p>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Tickets</h2>

              {data.ticketTypes.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No tickets are on sale for this exhibition yet.
                </p>
              ) : (
                <div className="divide-y rounded-xl border">
                  {data.ticketTypes.map((type) => (
                    <div
                      key={type.id}
                      className="flex flex-wrap items-center justify-between gap-2 p-4"
                    >
                      <div>
                        <p className="font-medium">{type.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Valid for {type.valid_days_count}{" "}
                          {type.valid_days_count === 1 ? "day" : "days"}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-semibold">
                          {formatPrice(type.price)}
                        </p>
                        <p
                          className={`text-sm ${
                            type.tickets_left === 0
                              ? "text-destructive"
                              : "text-muted-foreground"
                          }`}
                        >
                          {type.tickets_left === 0
                            ? "Sold out"
                            : `${type.tickets_left} left`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {data.ticketTypes.length > 0 && renderBuyButton()}
            </div>
          </>
        )}
      </div>
    </PublicLayout>
  );
}

export default PublicExpoDetails;
