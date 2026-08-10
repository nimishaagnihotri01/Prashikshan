import { Loader2 } from "lucide-react";
import Lottie from "lottie-react";
import { loadingAnimation } from "./lottieData.js";

function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="glass-panel flex items-center gap-3 rounded-xl p-5 text-slate-600">
      <div className="h-10 w-10">
        <Lottie animationData={loadingAnimation} loop autoplay aria-hidden="true" />
      </div>
      <Loader2 className="sr-only h-5 w-5 animate-spin text-primary" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export default LoadingSpinner;
