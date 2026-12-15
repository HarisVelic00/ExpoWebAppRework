import { useState } from "react";
import { Link } from "react-router";
import { CalendarSearch, Ticket, UserPlus } from "lucide-react";
import PublicLayout from "@/components/public/PublicLayout";
import ExpoCard from "@/components/public/ExpoCard";
import { Button } from "@/components/ui/button";
import { useExpoData } from "@/hooks/useExpoData";

const steps = [
  {
    icon: CalendarSearch,
    title: "Browse",
    text: "Look through upcoming exhibitions by industry and location.",
  },
  {
    icon: UserPlus,
    title: "Create an account",
    text: "Sign up for free as a visitor, or as an organizer to host your own.",
  },
  {
    icon: Ticket,
    title: "Get your ticket",
    text: "Pick a ticket type and the day you want to visit.",
  },
];

function Home() {
  const { expos, industries, locations, isLoading } = useExpoData();

  const [now] = useState(() => Date.now());
  const upcoming = expos
    .filter((expo) => new Date(expo.date_of_closing).getTime() >= now)
    .sort(
      (a, b) =>
        new Date(a.date_of_opening).getTime() -
        new Date(b.date_of_opening).getTime(),
    )
    .slice(0, 3);

  return (
    <PublicLayout>
      <section className="relative">
        <img
          src="/images/expo-building.jpg"
          alt="Modern exhibition centre illuminated at dusk"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/55" />

        <div className="relative mx-auto max-w-6xl px-4 py-20 text-white sm:px-6 sm:py-32">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            Discover. Connect. Experience.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/80">
            Find exhibitions and industry events, and get your tickets in a few
            clicks.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link to="/expos" />}
            >
              Browse exhibitions
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-transparent text-white hover:bg-white/10 hover:text-white"
              nativeButton={false}
              render={<Link to="/register" />}
            >
              Create an account
            </Button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight">
            Upcoming exhibitions
          </h2>
          <Link
            to="/expos"
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            See all
          </Link>
        </div>

        {isLoading ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading...</p>
        ) : upcoming.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">
            There are no upcoming exhibitions right now.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((expo) => (
              <ExpoCard
                key={expo.id}
                expo={expo}
                industry={industries.find((i) => i.id === expo.industry_id)}
                location={locations.find((l) => l.id === expo.location_id)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="bg-muted/40 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight">How it works</h2>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <div key={step.title} className="space-y-2">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-background shadow-xs">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export default Home;
