"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { EyeCloseIcon, EyeIcon } from "@/icons";
import { Link, useRouter } from "@/i18n/navigation";
import { ApiError, bootstrapAdmin } from "@/lib/api-client";
import { useState } from "react";

type SetupForm = {
  name: string;
  email: string;
  phone: string;
  password: string;
  setupKey: string;
};

const initialForm: SetupForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  setupKey: "",
};

export default function SetupAdminForm() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showSetupKey, setShowSetupKey] = useState(false);

  function updateField(field: keyof SetupForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const { setupKey, ...account } = form;
      const user = await bootstrapAdmin(account, setupKey);
      if (user.role !== "admin") {
        setError("The server did not create an admin account.");
        return;
      }
      router.replace("/");
    } catch (reason) {
      setError(reason instanceof ApiError ? reason.message : "Could not create the admin account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-6">
        <h1 className="mb-2 text-title-sm font-semibold text-gray-800 sm:text-title-md dark:text-white/90">
          Set up the first admin
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          This one-time form works only while no admin account exists. Get the setup key from the server operator.
        </p>
      </div>

      <form className="space-y-4" onSubmit={submit}>
        <Field>
          <FieldLabel>Admin name</FieldLabel>
          <Input
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>Phone</FieldLabel>
          <Input
            type="tel"
            autoComplete="tel"
            required
            minLength={7}
            maxLength={30}
            value={form.phone}
            onChange={(event) => updateField("phone", event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>Password</FieldLabel>
          <InputGroup>
            <InputGroupInput type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} maxLength={72} value={form.password} onChange={(event) => updateField("password", event.target.value)} />
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeIcon /> : <EyeCloseIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel>Admin setup key</FieldLabel>
          <InputGroup>
            <InputGroupInput type={showSetupKey ? "text" : "password"} autoComplete="off" required minLength={32} value={form.setupKey} onChange={(event) => updateField("setupKey", event.target.value)} />
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" onClick={() => setShowSetupKey((value) => !value)} aria-label={showSetupKey ? "Hide setup key" : "Show setup key"}>
                {showSetupKey ? <EyeIcon /> : <EyeCloseIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>

        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <Button className="w-full" size="lg" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating admin…" : "Create admin account"}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
        Already set up?{" "}
        <Link href="/signin" className="text-brand-500 hover:text-brand-600 dark:text-brand-400">
          Sign in
        </Link>
      </p>
    </div>
  );
}
