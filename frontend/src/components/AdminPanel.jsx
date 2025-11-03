import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile.ts";

import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet.tsx"
import { Separator } from "@/components/ui/separator.tsx";

import { UserGroupIcon, UsersIcon } from '@heroicons/react/24/solid';

import TeamManagement from "@/components/TeamManagement";
import UserManagement from "@/components/UserManagement";

export default function AdminPanel({ open, setOpen }) {
    const [selectedTab, setSelectedTab] = useState(0);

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

                    <TabGroup selectedIndex={selectedTab} onChange={setSelectedTab}>
                        <TabList className="flex space-x-1 rounded p-1 pt-4 mb-4">
                            {tabs.map((tab) => {
                                const IconComponent = tab.icon;
                                return (
                                    <Tab
                                        key={tab.id}
                                        className={({ selected }) =>
                                            `w-full rounded py-2.5 px-4 text-sm font-medium leading-5 transition-all duration-200
                            ${selected
                                                ? "bg-blue-600 text-white shadow"
                                                : "text-gray-300 hover:bg-gray-700 hover:text-white"
                                            }
                                    flex items-center justify-center gap-2`
                                        }
                                    >
                                        <IconComponent className="w-5 h-5" />
                                        {tab.name}
                                    </Tab>
                                );
                            })}
                        </TabList>

                        <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-primary mb-4" />

                        <TabPanels>
                            {tabs.map((tab) => {
                                const ComponentToRender = tab.component;
                                return (
                                    <TabPanel
                                        key={tab.id}
                                        className="rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                                    >
                                        <ComponentToRender {...tab.props} />
                                    </TabPanel>
                                );
                            })}
                        </TabPanels>
                    </TabGroup>
                </div>
            </SheetContent>
        </Sheet>
    );
}
