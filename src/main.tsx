import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"

import "./index.css"
import App from "./App.tsx"
import { ThemeProvider } from "@/components/theme-provider.tsx"
import { AppProvider } from "@/context/AppContext.tsx"
import { ToastProvider } from "@/components/ui/toast.tsx"
import { Direction } from "radix-ui"
import { TooltipProvider } from "@/components/ui/tooltip.tsx"

const queryClient = new QueryClient()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider defaultTheme="light">
          <Direction.Provider dir="rtl">
            <TooltipProvider delayDuration={300}>
              <AppProvider>
                <ToastProvider>
                  <App />
                </ToastProvider>
              </AppProvider>
            </TooltipProvider>
          </Direction.Provider>
        </ThemeProvider>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>
)
