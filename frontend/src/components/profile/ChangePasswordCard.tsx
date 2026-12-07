import { useState } from "react";
import type { UseFormSetError } from "react-hook-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChangePasswordForm,
  type ChangePasswordFormValues,
} from "@/components/profile/ChangePasswordForm";
import { useChangePassword } from "@/hooks/auth/useChangePassword";
import { applyFieldErrors } from "@/hooks/shared/useFieldErrors";

export const ChangePasswordCard = () => {
  const changePassword = useChangePassword();

  // promjena ključa prazni formu nakon uspješne promjene lozinke
  const [formKey, setFormKey] = useState(0);

  const handleSubmit = (
    data: ChangePasswordFormValues,
    setError: UseFormSetError<ChangePasswordFormValues>
  ) => {
    changePassword.mutate(
      { currentPassword: data.currentPassword, newPassword: data.newPassword },
      {
        onSuccess: () => setFormKey((key) => key + 1),
        onError: (error) => applyFieldErrors(error, setError),
      }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Password</CardTitle>
        <CardDescription>
          Choose a new password. You stay logged in on this device.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <ChangePasswordForm
          key={formKey}
          onSubmit={handleSubmit}
          isPending={changePassword.isPending}
        />
      </CardContent>
    </Card>
  );
};