import { useState } from "react";
import { CalendarDays } from "lucide-react";
import PublicLayout from "@/components/public/PublicLayout";
import ExpoCard from "@/components/public/ExpoCard";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useExpoData } from "@/hooks/useExpoData";

function PublicExpos() {
  const { expos, industries, locations, isLoading, hasError } = useExpoData();
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("all");

  const visibleExpos = expos.filter((expo) => {
    const matchesSearch = (expo.title ?? "")
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesIndustry =
      industry === "all" || String(expo.industry_id) === industry;

    return matchesSearch && matchesIndustry;
  });

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Exhibitions</h1>
          <p className="mt-1 text-muted-foreground">
            Find an exhibition and see what tickets are available.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            placeholder="Search by title..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <Select
            value={industry}
            onValueChange={(value) => setIndustry(value ?? "all")}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Filter by industry" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All industries</SelectItem>
              {industries.map((item) => (
                <SelectItem key={item.id} value={String(item.id)}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : hasError ? (
          <p className="text-sm text-destructive">
            Could not load the exhibitions. Please try again later.
          </p>
        ) : visibleExpos.length === 0 ? (
          <div className="rounded-xl border p-10 text-center">
            <CalendarDays className="mx-auto mb-3 size-8 text-muted-foreground" />
            <h2 className="font-semibold">No exhibitions found</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search or industry.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleExpos.map((expo) => (
              <ExpoCard
                key={expo.id}
                expo={expo}
                industry={industries.find((i) => i.id === expo.industry_id)}
                location={locations.find((l) => l.id === expo.location_id)}
              />
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

export default PublicExpos;
