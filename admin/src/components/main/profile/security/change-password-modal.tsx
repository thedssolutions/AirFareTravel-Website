"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { EyeCloseIcon, EyeIcon } from "@/icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { changePasswordSchema } from "./schema";
import type { ChangePasswordFormData, ChangePasswordModalProps } from "./types";

export default function ChangePasswordModal({
  isOpen,
  onOpenChange,
  onSubmitSuccess,
}: ChangePasswordModalProps) {
  const [visible, setVisible] = useState({ current: false, next: false, confirm: false });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    }
  }, [isOpen, reset]);

  const onSubmit = async (data: ChangePasswordFormData) => {
    await onSubmitSuccess?.(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] rounded-3xl p-6 sm:max-w-146 sm:p-10">
        <DialogHeader className="gap-2 pe-14 text-start">
          <DialogTitle className="text-xl sm:text-2xl font-semibold text-gray-800 dark:text-white/90">
            Change Password
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500 dark:text-gray-400">
            Use a strong password to protect your account
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <Field data-invalid={Boolean(errors.currentPassword)} className="gap-1.5">
            <FieldLabel>Current Password</FieldLabel>
            <InputGroup>
              <InputGroupInput type={visible.current ? "text" : "password"} {...register("currentPassword")} placeholder="Enter current password" aria-invalid={errors.currentPassword ? "true" : undefined} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton size="icon-xs" onClick={() => setVisible((state) => ({ ...state, current: !state.current }))} aria-label={visible.current ? "Hide current password" : "Show current password"}>
                  {visible.current ? <EyeIcon /> : <EyeCloseIcon />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <FieldError errors={[errors.currentPassword]} />
          </Field>

          <Field data-invalid={Boolean(errors.newPassword)} className="gap-1.5">
            <FieldLabel>New Password</FieldLabel>
            <InputGroup>
              <InputGroupInput type={visible.next ? "text" : "password"} {...register("newPassword")} placeholder="Enter new password" aria-invalid={errors.newPassword ? "true" : undefined} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton size="icon-xs" onClick={() => setVisible((state) => ({ ...state, next: !state.next }))} aria-label={visible.next ? "Hide new password" : "Show new password"}>
                  {visible.next ? <EyeIcon /> : <EyeCloseIcon />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <FieldError errors={[errors.newPassword]} />
          </Field>

          <Field data-invalid={Boolean(errors.confirmPassword)} className="gap-1.5">
            <FieldLabel>Confirm Password</FieldLabel>
            <InputGroup>
              <InputGroupInput type={visible.confirm ? "text" : "password"} {...register("confirmPassword")} placeholder="Confirm new password" aria-invalid={errors.confirmPassword ? "true" : undefined} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton size="icon-xs" onClick={() => setVisible((state) => ({ ...state, confirm: !state.confirm }))} aria-label={visible.confirm ? "Hide confirm password" : "Show confirm password"}>
                  {visible.confirm ? <EyeIcon /> : <EyeCloseIcon />}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <FieldError errors={[errors.confirmPassword]} />
          </Field>

          <DialogFooter className="mx-0 mb-0 gap-3 p-0 pt-2 sm:justify-end">
            <DialogClose
              render={
                <Button variant="outline" type="button">
                  Close
                </Button>
              }
            />
            <Button type="submit" disabled={isSubmitting}>
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
