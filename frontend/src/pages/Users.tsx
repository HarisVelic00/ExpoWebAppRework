import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth, type User } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api";
import { formatDate } from "@/lib/format";

type UserRow = User & {
  is_active: boolean;
  created_at: string;
};

const roles = ["visitor", "organizer", "admin"];

function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [userToDelete, setUserToDelete] = useState<UserRow | null>(null);

  useEffect(() => {
    apiRequest<UserRow[]>("/users/")
      .then(setUsers)
      .catch((error) => {
        toast.error(
          error instanceof Error ? error.message : "Failed to load users.",
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

  async function changeRole(userId: number, role: string) {
    try {
      const updated = await apiRequest<UserRow>(`/users/${userId}/role`, {
        method: "PATCH",
        body: { role },
      });

      setUsers((current) =>
        current.map((item) => (item.id === userId ? updated : item)),
      );
      toast.success("Role updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update the role.",
      );
    }
  }

  async function deleteUser(userId: number) {
    try {
      await apiRequest<void>(`/users/${userId}`, { method: "DELETE" });

      setUsers((current) => current.filter((item) => item.id !== userId));
      toast.success("User deleted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete the user.",
      );
    }
  }

  const query = search.trim().toLowerCase();
  const visibleUsers = users.filter(
    (item) =>
      item.username.toLowerCase().includes(query) ||
      item.full_name.toLowerCase().includes(query) ||
      item.email.toLowerCase().includes(query),
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Users</h2>
          <p className="text-sm text-muted-foreground">
            Change roles or remove accounts.
          </p>
        </div>

        <Input
          placeholder="Search by name, username or email..."
          className="max-w-md"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading users...</p>
        ) : visibleUsers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No users found.</p>
        ) : (
          <div className="divide-y rounded-xl border bg-background">
            {visibleUsers.map((item) => {
              const isYou = item.id === currentUser?.id;

              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {item.full_name}
                      {isYou && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          (you)
                        </span>
                      )}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      @{item.username} · {item.email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Joined {formatDate(item.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Select
                      value={item.role}
                      disabled={isYou}
                      onValueChange={(value) => {
                        if (value) changeRole(item.id, value);
                      }}
                    >
                      <SelectTrigger className="w-36 capitalize">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {roles.map((role) => (
                          <SelectItem
                            key={role}
                            value={role}
                            className="capitalize"
                          >
                            {role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Button
                      variant="outline"
                      size="icon"
                      disabled={isYou}
                      onClick={() => setUserToDelete(item)}
                      aria-label={`Delete ${item.username}`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AlertDialog
        open={userToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setUserToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this user?</AlertDialogTitle>
            <AlertDialogDescription>
              {userToDelete?.full_name} will be removed. Users who already have
              expos or tickets cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (userToDelete) {
                  deleteUser(userToDelete.id);
                  setUserToDelete(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}

export default Users;
