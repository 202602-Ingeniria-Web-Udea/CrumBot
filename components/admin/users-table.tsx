'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { IconTrash } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export type UserRow = {
  id: string;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'USER';
  conversationCount: number;
  createdAt: string;
};

const roleItems = [
  { value: 'USER', label: 'Usuario' },
  { value: 'ADMIN', label: 'Administrador' },
];

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function UsersTable({ users, currentUserId }: { users: UserRow[]; currentUserId: string }) {
  const router = useRouter();
  const [updatingUserId, setUpdatingUserId] = React.useState<string | null>(null);
  const [userToDelete, setUserToDelete] = React.useState<UserRow | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  async function handleRoleChange(user: UserRow, role: string) {
    setUpdatingUserId(user.id);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
      });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error ?? 'No fue posible cambiar el rol.');
        return;
      }
      toast.success(`${user.fullName} ahora es ${role === 'ADMIN' ? 'administrador' : 'usuario'}.`);
      router.refresh();
    } catch {
      toast.error('No fue posible conectar con el servidor.');
    } finally {
      setUpdatingUserId(null);
    }
  }

  async function handleDelete() {
    if (!userToDelete) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/users/${userToDelete.id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.error ?? 'No fue posible eliminar el usuario.');
        return;
      }
      toast.success('Usuario eliminado.');
      setUserToDelete(null);
      router.refresh();
    } catch {
      toast.error('No fue posible conectar con el servidor.');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Correo</TableHead>
            <TableHead>Registro</TableHead>
            <TableHead className='text-center'>Conversaciones</TableHead>
            <TableHead>Rol</TableHead>
            <TableHead className='text-right'>Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => {
            const isCurrentUser = user.id === currentUserId;
            return (
              <TableRow key={user.id}>
                <TableCell className='font-medium'>
                  {user.fullName}
                  {isCurrentUser && <span className='ml-1 text-xs text-muted-foreground'>(tú)</span>}
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{formatDate(user.createdAt)}</TableCell>
                <TableCell className='text-center'>{user.conversationCount}</TableCell>
                <TableCell>
                  <div className='flex items-center gap-2'>
                    <Select
                      items={roleItems}
                      value={user.role}
                      onValueChange={(role) => role && role !== user.role && handleRoleChange(user, role)}
                      disabled={isCurrentUser || updatingUserId === user.id}
                    >
                      <SelectTrigger size='sm' className='w-36' aria-label={`Rol de ${user.fullName}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {roleItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    {updatingUserId === user.id && <Spinner />}
                  </div>
                </TableCell>
                <TableCell className='text-right'>
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon-sm'
                    aria-label={`Eliminar a ${user.fullName}`}
                    disabled={isCurrentUser}
                    onClick={() => setUserToDelete(user)}
                    className='text-muted-foreground hover:text-destructive'
                  >
                    <IconTrash />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <Dialog open={userToDelete !== null} onOpenChange={(isOpen) => !isOpen && setUserToDelete(null)}>
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Eliminar usuario</DialogTitle>
            <DialogDescription>
              Se borrará la cuenta de {userToDelete?.fullName} con todas sus conversaciones. No se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button type='button' variant='outline' />}>Cancelar</DialogClose>
            <Button type='button' variant='destructive' onClick={handleDelete} disabled={isDeleting}>
              {isDeleting && <Spinner />}
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
