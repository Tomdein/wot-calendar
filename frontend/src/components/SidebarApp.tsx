// Redux
import type { RootState } from "@/store/store.tsx";
import { useAppSelector, useAppDispatch } from "@/hooks/redux";
import { showAdminPanelReducer, selectShowEventTypesPanel, showEventTypesPanelReducer } from "@/store/modals-slice.tsx";

// UI
import { useSidebar, Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarHeader, SidebarRail, SidebarSeparator } from "@/components/ui/sidebar.tsx"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.tsx"
import { ChevronDown, Settings, User, Calendar } from "lucide-react"

export default function SidebarApp(props: React.HTMLAttributes<HTMLDivElement>) {
    // Redux
    const dispatch = useAppDispatch();
    const [openAdminPanel, setOpenAdminPanel] = [useAppSelector((state: RootState) => state.modals.adminPanel), (open: boolean) => dispatch(showAdminPanelReducer(open))];
    const [openEventTypesPanel, setOpenEventTypesPanel] = [useAppSelector(selectShowEventTypesPanel), (open: boolean) => dispatch(showEventTypesPanelReducer(open))];

    const { open, setOpen } = useSidebar();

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
                            <SidebarGroupLabel asChild className="group-data-[collapsible=icon]:-mt-0 group-data-[collapsible=icon]:opacity-100 group-data-[collapsible=icon]:overflow-x-hidden text-ellipsis whitespace-nowrap group-data-[collapsible=icon]:w-[1.5rem] w-full duration-200 transition-[margin,opacity,width,overflow]">
                                <CollapsibleTrigger>
                                    Administration
                                    <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                                </CollapsibleTrigger>
                            </SidebarGroupLabel>
                            <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-slideUp data-[state=open]:animate-slideDown">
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
                                            <SidebarMenuButton asChild onClick={(e) => { e.preventDefault(); setOpenEventTypesPanel(!openEventTypesPanel) }}>
                                                <a href="#">
                                                    <Calendar />
                                                    <span>Event Type Management</span>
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

                    <SidebarSeparator className="shrink data-[orientation=horizontal]:w-(calc(100%)) mx-4" />

                </SidebarContent>
                <SidebarRail />
            </Sidebar>
        </div>
    );
}