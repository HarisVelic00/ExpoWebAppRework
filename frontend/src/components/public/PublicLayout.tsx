import type { ReactNode } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

type PublicLayoutProps = {
  children: ReactNode;
};

function PublicLayout({ children }: PublicLayoutProps) {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link to="/" className="text-xl font-bold tracking-tight">
              Expo<span className="text-[#f4511e]">Web</span>
            </Link>

            <Link
              to="/expos"
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Exhibitions
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Button nativeButton={false} render={<Link to="/dashboard" />}>
                Dashboard
              </Button>
            ) : (
              <>
                <Button
                  variant="ghost"
                  nativeButton={false}
                  render={<Link to="/login" />}
                >
                  Log in
                </Button>
                <Button nativeButton={false} render={<Link to="/register" />}>
                  Sign up
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        ExpoWebApp © 2026
      </footer>
    </div>
  );
}

export default PublicLayout;
