import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import type { Expo, Industry, Location } from "@/types/expo";

// Loads everything the public pages need. These endpoints don't require a login.
export function useExpoData() {
  const [expos, setExpos] = useState<Expo[]>([]);
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest<Expo[]>("/expos/"),
      apiRequest<Industry[]>("/industries/"),
      apiRequest<Location[]>("/locations/"),
    ])
      .then(([expoData, industryData, locationData]) => {
        setExpos(expoData);
        setIndustries(industryData);
        setLocations(locationData);
      })
      .catch(() => setHasError(true))
      .finally(() => setIsLoading(false));
  }, []);

  return { expos, industries, locations, isLoading, hasError };
}
