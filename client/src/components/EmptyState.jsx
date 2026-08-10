import { Inbox } from "lucide-react";
import Lottie from "lottie-react";
import { Card } from "./ui.jsx";
import { emptyStateAnimation } from "./lottieData.js";

function EmptyState({ title = "No records found", message }) {
  return (
    <Card hover={false} className="border-dashed border-slate-300/30 p-8 text-center">
      <div className="mx-auto h-24 w-24">
        <Lottie animationData={emptyStateAnimation} loop autoplay aria-hidden="true" />
      </div>
      <span className="sr-only">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-slate-950">{title}</h2>
      {message && <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">{message}</p>}
    </Card>
  );
}

export default EmptyState;
