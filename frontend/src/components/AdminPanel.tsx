import { useIsMobile } from "@/hooks/use-mobile.ts";

// Redux
import type { RootState } from "@/store/store.tsx";
import { useAppSelector, useAppDispatch } from "@/hooks/redux";
import { showAdminPanelReducer } from "@/store/modals-slice.tsx";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs.tsx"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet.tsx"
import { Separator } from "@/components/ui/separator.tsx";

import { UserGroupIcon, UsersIcon } from '@heroicons/react/24/solid';

import TeamManagement from "@/components/teams/TeamManagement";
import UserManagement from "@/components/users/UserManagement";

export default function AdminPanel() {
    const dispatch = useAppDispatch();
    const [open, setOpen] = [useAppSelector((state: RootState) => state.modals.adminPanel), (open: boolean) => dispatch(showAdminPanelReducer(open))];

    const tabs = [
        {
            id: 0,
            name: "Teams",
            icon: UserGroupIcon,
            component: TeamManagement,
            props: { variant: "scroll", size: "medium", isMobile: true }
        },
        {
            id: 1,
            name: "Users",
            icon: UsersIcon,
            component: UserManagement,
            props: { variant: "scroll", size: "medium", isMobile: true }
        }
    ];

    const isMobile = useIsMobile();
    const side = isMobile ? "bottom" : "left";

    return (
        <Sheet open={open} onOpenChange={(open) => setOpen(open)}>
            <SheetContent side={side} className={`bg-background border-none ${!isMobile && "sm:max-w-fit"}`}>
                <div className="bg-background text-white p-6 rounded mx-auto w-full max-w-2xl">
                    <SheetHeader className="px-0">
                        <SheetTitle>Administration Panel</SheetTitle>
                        <SheetDescription>Manage teams and users for your calendar application</SheetDescription>
                    </SheetHeader>

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-primary" />

                    <Tabs defaultValue="teams">
                        <TabsList className="flex justify-stretch space-x-4 rounded p-1 my-4 !bg-transparent !h-auto">
                            {tabs.map((tab) => {
                                const IconComponent = tab.icon;
                                return (
                                    <TabsTrigger
                                        value={String(tab.id)}
                                        className={`
                                            grow py-2.5 px-4 !rounded
                                            leading-5
                                            flex items-center justify-center gap-2
                                            focus-visible:!ring-ring
                                            data-[state=active]:!bg-blue data-[state=active]:!text-primary-foreground data-[state=active]:!shadow
                                            data-[state=inactive]:!text-secondary-foreground hover:data-[state=inactive]:!text-primary-foreground
                                            data-[state=inactive]:!bg-transparent hover:data-[state=inactive]:!bg-secondary

                                            relative
                                            before:absolute before:my-2 before:-inset-2
                                            first:before:border-x before:border-r before:border-primary
                                            `}
                                    >
                                        <IconComponent className="w-5 h-5" />
                                        {tab.name}
                                    </TabsTrigger>
                                );
                            })}
                        </TabsList>

                        <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-primary mb-4" />

                        {tabs.map((tab) => {
                            const ComponentToRender = tab.component;
                            return (
                                <TabsContent value={String(tab.id)} className="focus-visible:!ring-ring">
                                    <ComponentToRender {...tab.props} />
                                </TabsContent>
                            );
                        })}
                    </Tabs>
                </div>
            </SheetContent>
        </Sheet>
    );
}
