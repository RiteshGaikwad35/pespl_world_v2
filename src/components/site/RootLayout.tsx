import { Suspense, lazy } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { SiteFooter, SiteHeader } from "./SiteLayout";
import { ErrorBoundary } from "./ErrorBoundary";
import { PageLoader } from "./PageLoader";
import { ScrollManager } from "./ScrollManager";
import { AnalyticsLoader } from "./AnalyticsLoader";
import { WhatsAppButton } from "./WhatsAppButton";

const ChatBot = lazy(() => import("./ChatBot"));

/** App shell: header + page + footer. Header/footer read site settings, so they sit inside Suspense too. */
export default function RootLayout() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary resetKey={pathname}>
      <Suspense fallback={<PageLoader />}>
        <ScrollManager />
        <AnalyticsLoader />
        <SiteHeader />
        <main>
          <ErrorBoundary resetKey={pathname}>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
        <SiteFooter />
        <WhatsAppButton />
        <Suspense fallback={null}>
          <ChatBot />
        </Suspense>
      </Suspense>
      <Toaster richColors />
    </ErrorBoundary>
  );
}
