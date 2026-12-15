import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { router } from "./app/router";
import { TooltipProvider } from "./components/ui/tooltip";
import { useAuthStore } from "./features/auth/store";
import { queryClient } from "./lib/query-client";
import "./index.css";

// Restore the session from the refresh cookie while the first screen renders.
void useAuthStore.getState().bootstrap();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
      <Toaster position="top-center" />
    </QueryClientProvider>
  </StrictMode>,
);
