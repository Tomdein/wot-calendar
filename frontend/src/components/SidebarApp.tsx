import { useSidebar, Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader, SidebarRail } from "@/components/ui/sidebar.tsx"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.tsx"
import { ChevronDown, Settings, User, Calendar } from "lucide-react"

export default function SidebarApp({ openAdminPanel, setOpenAdminPanel, ...props }: React.ClassAttributes<HTMLDivElement> & React.HTMLAttributes<HTMLDivElement> & {
    openAdminPanel: boolean
    setOpenAdminPanel: (value: boolean) => void
}) {
    const { setOpen } = useSidebar();

    return (
        <div className="**:data-[slot=sidebar-gap]:w-(--sidebar-width-icon)">
            <Sidebar
                className="border-sidebar-border"
                side="right"
                collapsible="icon"
                variant="sidebar"
                {...props}
                onMouseEnter={(e) => {
                    // Prevent clicks inside the sidebar from closing the admin panel
                    e.stopPropagation();
                    setOpen(true);
                }}
                onMouseLeave={(e) => {
                    // Prevent clicks inside the sidebar from closing the admin panel
                    e.stopPropagation();
                    setOpen(false);
                }}
            >

                <SidebarContent>
                    <Collapsible defaultOpen className="group/collapsible">
                        <SidebarGroup>
                            <SidebarGroupLabel asChild>
                                <CollapsibleTrigger>
                                    Administration
                                    <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                                </CollapsibleTrigger>
                            </SidebarGroupLabel>
                            <CollapsibleContent>
                                <SidebarGroupContent>
                                    <SidebarMenu>
                                        <SidebarMenuItem>
                                            <SidebarMenuButton asChild onClick={(e) => { e.preventDefault(); setOpenAdminPanel(!openAdminPanel) }}>
                                                <a href="#">
                                                    <User />
                                                    <span>User & Team Management</span>
                                                </a>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                        <SidebarMenuItem>
                                            <SidebarMenuButton asChild>
                                                <a href="#" className="cursor-not-allowed opacity-50" onClick={(e) => { e.preventDefault(); }}>
                                                    <Calendar />
                                                    <span>Event Management</span>
                                                </a>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                        <SidebarMenuItem>
                                            <SidebarMenuButton asChild>
                                                <a href="#" className="cursor-not-allowed opacity-50" onClick={(e) => { e.preventDefault(); }}>
                                                    <Settings />
                                                    <span>Settings</span>
                                                </a>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </CollapsibleContent>
                        </SidebarGroup>
                    </Collapsible>
                </SidebarContent>
                <SidebarRail />
            </Sidebar>
        </div>
    );
}