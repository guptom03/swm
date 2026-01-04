import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarTrigger,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Recycle } from "lucide-react";
import type { ReactNode } from "react";

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar
          collapsible="icon"
          variant="sidebar"
          className="group-data-[collapsible=icon]:border-r"
        >
          {children}
        </Sidebar>
        <SidebarInset className="flex flex-col">
          <SidebarHeader className="h-12 border-b flex items-center p-2">
            <SidebarTrigger />
            <div className="flex-1 flex items-center justify-center gap-2 group-data-[collapsible=icon]:hidden font-headline font-bold text-lg text-primary">
              <Recycle className="w-6 h-6" />
              <h1>WasteWise AI</h1>
            </div>
          </SidebarHeader>
          <div className="flex-1 relative">
            <div className="absolute inset-0">
               {/* This div will be a sibling to the sidebar content, and will contain the map */}
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
