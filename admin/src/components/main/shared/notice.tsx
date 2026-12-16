import { Alert, AlertDescription } from "@/components/ui/alert";

export interface NoticeState {
  tone: "success" | "error";
  text: string;
}

/** Feedback after an action. Errors use the destructive variant, successes use info. */
export default function Notice({ notice }: { notice: NoticeState | null }) {
  if (!notice) return null;
  return (
    <Alert variant={notice.tone === "error" ? "destructive" : "info"} className="mb-4">
      <AlertDescription>{notice.text}</AlertDescription>
    </Alert>
  );
}
