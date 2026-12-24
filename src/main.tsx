import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { INITIAL_DATA_ID, type InitialData } from "../shared/queries";
import { router } from "./app/router";
import "./index.css";
import { RequestError } from "./shared/api";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: (count, error) => count < 2 && !(error instanceof RequestError && error.status >= 400 && error.status < 500),
    },
  },
});

const embedded = document.getElementById(INITIAL_DATA_ID)?.textContent;
if (embedded) for (const { key, data } of JSON.parse(embedded) as InitialData) queryClient.setQueryData(key, data);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
