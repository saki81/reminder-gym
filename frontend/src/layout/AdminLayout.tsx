
import { SidebarProvider } from "@/components/ui/sidebar";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";

type Props = {
    children: React.ReactNode
}

export default function AdminLayout ({ children }: Props) {
  return (
    <SidebarProvider>
    {/* <Toaster position="top-right" richColors /> */}

      <div className="flex h-svh w-full overflow-hidden ">

      <AdminSidebar />

      {/* right column */}
    <div className="flex flex-1 flex-col overflow-hidden">
          <AdminHeader />
         
         <main className="flex-1 overflow-y-auto p-4 lg:p-6 ">
            {children}
         </main>
        </div>
      </div> 
    </SidebarProvider>
  )
}
