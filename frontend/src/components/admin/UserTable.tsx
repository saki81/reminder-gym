import { useState } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../ui/table";
import { Card } from "../ui/card";

import { ConfirmDialog } from "../shared/ConfirmDialog";
import { EmptyState } from "../shared/EmptyState";
import { Loader } from "../shared/Loader";

import type { AdminUser, GetUsersParams } from "@/types";
import { useAllUsers } from "@/hooks/admin/useAllUsers";
import { useActivateUser } from "@/hooks/admin/useActivateUser";
import { useDeactivateUser } from "@/hooks/admin/useDeactivateUser";
import { useDeleteUser } from "@/hooks/admin/useDeleteUser";


const PAGE_SIZE = 12;

interface UserTableProps {
  onViewDetails: (userId: string) => void;
}


export const UserTable = ({ onViewDetails }: UserTableProps) => {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [role, setRole] = useState<string>("all");
    const [status, setStatus] = useState<string>("all");
    const [pendingId, setPendingId] = useState<string | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<{
        id: string;
        label: string;
    } | null>(null);

    const params: GetUsersParams = {
        page,
        limit: PAGE_SIZE,
        search: search || undefined,
        status: status !== "all" ? status : undefined,
        role: role !== "all" ? role : undefined,
    };

    const { data, isLoading, isFetching, isError } = useAllUsers(params);
    const { mutate: activateUser} = useActivateUser();
    const { mutate: deactivateUser} = useDeactivateUser();
    const { mutate: deleteUser, isPending: isDeleting } = useDeleteUser();

    const toggleUser = (user: AdminUser) => {
        setPendingId(user.id);
        const mutate = user.isActive ? deactivateUser : activateUser;
         mutate(user.id, { onSettled: () => setPendingId(null) })
    }

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleRoleChange = (value: string | null) => {
       if (!value) return;
         setRole(value);
         setPage(1);
    };

    const getRoleLabel = (user: AdminUser) => {
       if (user.isPlatformAdmin) return "Platform Admin";
       if (user.gyms.some((g) => g.role === "OWNER")) return "Owner";
       if (user.gyms.some((g) => g.role === "STAFF")) return "Staff";
        return "No gym";
    };

   
    const handleStatusChange = (value: string | null) => {
      if (!value) return
      setStatus(value);
      setPage(1);
    }

    const canDelete = (user: AdminUser) =>
         !user.isPlatformAdmin && !user.gyms.some((g) => g.role === "OWNER");

    const handleConfirmDelete = () => {
     if (!deleteTarget) return;
 
      deleteUser(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null);
      },
    });
  };
      
    return (
     <Card className="p-0">
      {/* Filters */}
      <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="Pretraga po imenu ili emailu..."
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="max-w-xs"
        />
 
        <Select value={status} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-full sm:w-74">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className="w-full sm:w-74">
            <SelectItem value="all">Svi statusi</SelectItem>
            <SelectItem value="active">Aktivni</SelectItem>
            <SelectItem value="inactive">Neaktivni</SelectItem>
          </SelectContent>
        </Select>

        <Select value={role} onValueChange={handleRoleChange}>
          <SelectTrigger className="w-full sm:w-74">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className="w-full sm:w-74">
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="OWNER">Owners</SelectItem>
            <SelectItem value="STAFF">Staff</SelectItem>
          </SelectContent>
        </Select>
      </div>
 
      {/* Loading state */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader />
        </div>
      )}
 
      {/* Error state */}
      {isError && !isLoading && (
        <div className="py-12">
          <EmptyState
            title="Greška pri učitavanju korisnika"
            description="Pokušaj da osvežiš stranicu ili probaj ponovo kasnije."
          />
        </div>
      )}
 
      {/* Empty state */}
      {!isLoading && !isError && data?.users.length === 0 && (
        <div className="py-12">
          <EmptyState
            title="Nema pronađenih korisnika"
            description="Pokušaj da promeniš filtere ili pretragu."
          />
        </div>
      )}
 
      {/* Table */}
      {!isLoading && !isError && data && data.users.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Verified</TableHead>
              <TableHead>Gyms</TableHead>
              <TableHead>Create</TableHead>
              <TableHead className="text-left w-5">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground">{user.email}</TableCell>
                <TableCell>
                    <Badge variant="outline">{getRoleLabel(user)}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={user.isActive ? "default" : "secondary"}>
                    {user.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={user.emailVerified ? "outline" : "secondary"}>
                    {user.emailVerified ? "Yes" : "No"}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {user.gyms.length === 0
                    ? "—"
                    : user.gyms.map((g) => g.gymName).join(", ")}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(user.createdAt).toLocaleDateString("sr-Latn-BA")}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onViewDetails(user.id)}>
                      Details
                    </Button>
                    {user.isActive ? (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pendingId === user.id}
                        onClick={() => toggleUser(user)}
                      >
                        Deactivate
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={pendingId === user.id}
                        onClick={() => toggleUser(user)}
                        className="border-green-300 text-green-700 hover:bg-green-50"
                      >
                        Aktiviraj
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!canDelete(user)}
                      onClick={() =>
                        setDeleteTarget({ id: user.id, label: user.name ?? user.email })
                      }
                      className="border-destructive/40 text-destructive hover:bg-destructive/10"
                    >
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
 
      {/* Pagination */}
      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t px-4 py-3 text-sm text-muted-foreground">
          <span>
            Page {data.pagination.page} od {data.pagination.totalPages}
            {isFetching ? " · refreshing..." : ""}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!data.pagination.hasPreviousPage}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!data.pagination.hasNextPage}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
 
      {/* Shared confirm dialog */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete user"
        description={`Are you sure you want to delete the user? ${deleteTarget?.label ?? ""}? This action is irreversible.`}
        confirmLabel="Delete"
        pendingLabel="Deleting..."
        cancelLabel="Cancel"
        variant="destructive"
        isPending={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </Card>
  );

}
