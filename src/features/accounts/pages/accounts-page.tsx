import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { StatusPill } from "@/components/ui/status-pill";
import { ApiError } from "@/lib/api";
import { accountKeys, addAccount, fetchAccounts, fetchBanks, removeAccount, setDefaultAccount } from "../api";
import { maskAccount, type PayoutAccount } from "../types";

const schema = z.object({
  bankCode: z.string().min(1, "Choose your bank"),
  accountNumber: z.string().regex(/^\d{10}$/, "Enter the 10-digit account number"),
});
type Values = z.infer<typeof schema>;

function AddAccountForm({ onAdded }: { onAdded: () => void }) {
  const queryClient = useQueryClient();
  const banks = useQuery({ queryKey: accountKeys.banks, queryFn: fetchBanks, staleTime: 60 * 60 * 1000 });
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { bankCode: "", accountNumber: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      const account = await addAccount(values);
      await queryClient.invalidateQueries({ queryKey: accountKeys.all });
      toast.success(account?.accountName ? `Added ${account.accountName}` : "Bank account added");
      reset();
      onAdded();
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "We couldn't add this account. Try again.";
      setError(message);
      toast.error(message);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-md space-y-5">
      {error && <Alert tone="error">{error}</Alert>}
      {banks.isError && <Alert tone="error">We couldn't load the list of banks. Reload the page to try again.</Alert>}

      <Field label="Bank" error={errors.bankCode?.message}>
        {(p) => (
          <NativeSelect {...p} disabled={banks.isPending} {...register("bankCode")}>
            <option value="">{banks.isPending ? "Loading banks…" : "Choose your bank"}</option>
            {banks.data?.map((b) => (
              <option key={b.code} value={b.code}>
                {b.name}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>

      <Field
        label="Account number"
        error={errors.accountNumber?.message}
        hint="We check the account name with your bank before saving it."
      >
        {(p) => (
          <Input {...p} inputMode="numeric" maxLength={10} autoComplete="off" placeholder="0123456789" {...register("accountNumber")} />
        )}
      </Field>

      <Button type="submit" size="lg" loading={isSubmitting}>
        Verify and add account
      </Button>
    </form>
  );
}

export function AccountsPage() {
  const queryClient = useQueryClient();
  const { data, isPending, isError, error } = useQuery({ queryKey: accountKeys.all, queryFn: fetchAccounts });
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<PayoutAccount | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: accountKeys.all });

  const makeDefault = useMutation({
    mutationFn: (a: PayoutAccount) => setDefaultAccount(a.id),
    onSuccess: async () => {
      await refresh();
      toast.success("Default account updated");
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "We couldn't change the default account."),
  });

  const remove = useMutation({
    mutationFn: (a: PayoutAccount) => removeAccount(a.id),
    onSuccess: async () => {
      setRemoving(null);
      await refresh();
      toast.success("Account removed");
    },
    onError: (e) => {
      setRemoving(null);
      toast.error(e instanceof ApiError ? e.message : "We couldn't remove this account.");
    },
  });

  const accounts = data ?? [];
  const showForm = adding || (data !== undefined && accounts.length === 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Bank accounts</h1>
          <p className="mt-1 max-w-prose text-ink-soft">
            Payouts and withdrawals are sent to your default account. It must be in your own name.
          </p>
        </div>
        {!showForm && <Button onClick={() => setAdding(true)}>Add account</Button>}
      </div>

      <div className="mt-8">
        {isPending && (
          <div role="status" aria-busy className="space-y-3">
            <span className="sr-only">Loading your bank accounts</span>
            <div className="h-20 animate-pulse rounded-control bg-mint" />
          </div>
        )}
        {isError && <Alert tone="error">{error.message}</Alert>}

        {accounts.length > 0 && (
          <ul className="divide-y divide-line border-y border-line">
            {accounts.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-lg font-bold">{a.accountName}</h2>
                    {a.isDefault && <StatusPill tone="good">Default</StatusPill>}
                    {!a.readyForPayout && <StatusPill tone="wait">Not ready for payouts</StatusPill>}
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">
                    {a.bankName} · <span className="tabular">{maskAccount(a.accountNumber)}</span>
                  </p>
                </div>
                <div className="flex gap-2.5">
                  {!a.isDefault && (
                    <Button variant="outline" size="sm" loading={makeDefault.isPending && makeDefault.variables?.id === a.id} onClick={() => makeDefault.mutate(a)}>
                      Make default
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" className="text-danger hover:bg-danger-bg" onClick={() => setRemoving(a)}>
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {data && accounts.length === 0 && (
          <div className="mb-6 rounded-panel bg-mint px-6 py-5">
            <h2 className="font-display text-lg font-bold">Add the account you want to be paid into</h2>
            <p className="mt-1 text-ink-soft">You need one before you can withdraw savings or collect a circle payout.</p>
          </div>
        )}

        {showForm && (
          <section aria-label="Add a bank account" className={accounts.length > 0 ? "mt-8" : ""}>
            {accounts.length > 0 && <h2 className="mb-4 font-display text-xl font-bold">Add an account</h2>}
            <AddAccountForm onAdded={() => setAdding(false)} />
            {accounts.length > 0 && (
              <Button variant="ghost" className="mt-3" onClick={() => setAdding(false)}>
                Cancel
              </Button>
            )}
          </section>
        )}
      </div>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Remove this account?"
        description={
          removing
            ? `${removing.accountName} at ${removing.bankName} will no longer be used for payouts. Past payouts are not affected.`
            : ""
        }
        confirmLabel="Remove"
        loading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing)}
      />
    </div>
  );
}
