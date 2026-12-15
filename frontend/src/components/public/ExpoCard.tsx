import { Link } from "react-router";
import { CalendarDays, MapPin } from "lucide-react";
import { formatDate, formatLocation } from "@/lib/format";
import type { Expo, Industry, Location } from "@/types/expo";

type ExpoCardProps = {
  expo: Expo;
  industry?: Industry;
  location?: Location;
};

function ExpoCard({ expo, industry, location }: ExpoCardProps) {
  return (
    <Link
      to={`/expos/${expo.id}`}
      className="flex flex-col rounded-xl border bg-background p-5 transition-shadow hover:shadow-md"
    >
      {industry?.name && (
        <span className="mb-3 w-fit rounded-full bg-muted px-3 py-1 text-xs font-medium">
          {industry.name}
        </span>
      )}

      <h3 className="text-lg font-semibold">
        {expo.title ?? `Exhibition #${expo.id}`}
      </h3>

      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
        {expo.description || "No description available."}
      </p>

      <div className="mt-4 space-y-1.5 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <CalendarDays className="size-4 shrink-0" />
          {formatDate(expo.date_of_opening)} -{" "}
          {formatDate(expo.date_of_closing)}
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0" />
          {formatLocation(location)}
        </p>
      </div>
    </Link>
  );
}

export default ExpoCard;
