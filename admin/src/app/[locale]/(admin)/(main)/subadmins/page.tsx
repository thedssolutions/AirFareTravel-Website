"use client";

import { useEffect, useState } from "react";
import PageBreadcrumb from "@/components/common/page-breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  createSubadmin,
  deleteSubadmin,
  listSubadmins,
  resetSubadminPassword,
  updateSubadmin,
  type AdminPermission,
  type Subadmin,
} from "@/lib/api-client";

const permissionOptions: { value: AdminPermission; label: string }[] = [
  { value: "dashboard", label: "Dashboard" },
  { value: "inventory", label: "Inventory / Travel Catalog" },
  { value: "customerAccounts", label: "Customer Accounts" },
  { value: "enquiries", label: "Enquiries" },
  { value: "bookingRequests", label: "Booking Requests" },
  { value: "websiteCms", label: "Website CMS" },
  { value: "userProfile", label: "Profile" },
];

export default function SubadminsPage() {
  const [items, setItems] = useState<Subadmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editing, setEditing] = useState<Subadmin | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [permissions, setPermissions] = useState<AdminPermission[]>([]);

  async function load() {
    setLoading(true);
    try {
      setItems(await listSubadmins());
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load sub-admin accounts.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  function startCreate() {
    setEditing(null);
    setForm({ name: "", email: "", phone: "", password: "" });
    setPermissions([]);
    setError("");
    setSuccess("");
  }

  function startEdit(item: Subadmin) {
    setEditing(item);
    setForm({ name: item.name, email: item.email, phone: item.phone, password: "" });
    setPermissions(item.permissions);
    setError("");
    setSuccess("");
  }

  function togglePermission(permission: AdminPermission) {
    setPermissions((current) =>
      current.includes(permission)
        ? current.filter((value) => value !== permission)
        : [...current, permission],
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (editing) {
        await updateSubadmin(editing.id, {
          name: form.name,
          email: form.email,
          phone: form.phone,
          permissions,
        });
        if (form.password) await resetSubadminPassword(editing.id, form.password);
        setSuccess("Sub-admin updated successfully.");
      } else {
        await createSubadmin({ ...form, permissions });
        setSuccess("Sub-admin account created successfully.");
      }
      startCreate();
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save sub-admin.");
    }
  }

  async function remove(item: Subadmin) {
    if (!window.confirm(`Delete sub-admin ${item.name}?`)) return;
    try {
      await deleteSubadmin(item.id);
      setSuccess("Sub-admin deleted.");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete sub-admin.");
    }
  }

  return (
    <div>
      <PageBreadcrumb pageTitle="Sub-Admins" />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="p-5 lg:p-6 xl:col-span-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                {editing ? "Edit Sub-Admin" : "Create Sub-Admin"}
              </h2>
              <p className="mt-1 text-sm text-gray-500">Choose exactly where this account can work.</p>
            </div>
            {editing && <Button variant="outline" size="sm" onClick={startCreate}>New</Button>}
          </div>

          <form onSubmit={submit} className="space-y-4">
            <Field><FieldLabel>Name</FieldLabel><Input required minLength={2} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></Field>
            <Field><FieldLabel>Email</FieldLabel><Input type="email" required value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} /></Field>
            <Field><FieldLabel>Phone</FieldLabel><Input type="tel" required value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} /></Field>
            <Field>
              <FieldLabel>{editing ? "New password (optional)" : "Password"}</FieldLabel>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  required={!editing}
                  minLength={8}
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  className="pr-12"
                />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 end-2 my-auto text-gray-500" aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </Field>

            <div>
              <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Sidebar and module access</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {permissionOptions.map((option) => (
                  <label key={option.value} className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700">
                    <input type="checkbox" checked={permissions.includes(option.value)} onChange={() => togglePermission(option.value)} />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            {success && <p role="status" className="text-sm text-green-600">{success}</p>}
            <Button type="submit" className="w-full">{editing ? "Save Changes" : "Create Sub-Admin"}</Button>
          </form>
        </Card>

        <Card className="p-5 lg:p-6 xl:col-span-7">
          <h2 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">Sub-Admin Accounts</h2>
          {loading ? (
            <p className="text-sm text-gray-500">Loading…</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-700">
                  <tr><th className="py-3 pr-3">Name</th><th className="py-3 pr-3">Access</th><th className="py-3">Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-3"><p className="font-medium text-gray-800 dark:text-white/90">{item.name}</p><p className="text-xs text-gray-500">{item.email}</p></td>
                      <td className="py-3 pr-3 text-xs text-gray-600 dark:text-gray-300">{item.permissions.length ? item.permissions.join(", ") : "No access"}</td>
                      <td className="py-3">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => startEdit(item)}>Edit</Button>
                          <Button size="sm" variant="outline" onClick={() => void remove(item)} className="text-red-600">Delete</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!items.length && <tr><td colSpan={3} className="py-8 text-center text-gray-500">No sub-admin accounts yet.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
