import { useId, type ReactNode } from "react";
import { Label } from "./label";

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
  children: (props: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactNode;
};

// Label, control, hint and error wired together so screen readers read them as one.
export function Field({ label, error, hint, children }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": note ? noteId : undefined,
      })}
      {note && (
        <p id={noteId} className={error ? "text-sm text-danger" : "text-sm text-ink-soft"}>
          {note}
        </p>
      )}
    </div>
  );
}
