import { useState } from "react";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { UserGroupIcon, UsersIcon } from '@heroicons/react/24/solid';
import TeamManagement from "./TeamManagement";
import UserManagement from "./UserManagement";

export default function AdminPanel() {
    const [selectedTab, setSelectedTab] = useState(0);

    const tabs = [
        {
            id: 0,
            name: "Teams",
            icon: UserGroupIcon,
            component: TeamManagement
        },
        {
            id: 1,
            name: "Users",
            icon: UsersIcon,
            component: UserManagement
        }
    ];

    return (
        <div className="bg-gray-900 text-white p-6 rounded-lg">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white mb-2">Administration Panel</h1>
                <p className="text-gray-400">Manage teams and users for your calendar application</p>
            </div>

            <TabGroup selectedIndex={selectedTab} onChange={setSelectedTab}>
                <TabList className="flex space-x-1 rounded-xl bg-gray-800 p-1 mb-6">
                    {tabs.map((tab) => {
                        const IconComponent = tab.icon;
                        return (
                            <Tab
                                key={tab.id}
                                className={({ selected }) =>
                                    `w-full rounded-lg py-2.5 px-4 text-sm font-medium leading-5 transition-all duration-200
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

                <TabPanels>
                    {tabs.map((tab) => {
                        const ComponentToRender = tab.component;
                        return (
                            <TabPanel
                                key={tab.id}
                                className="rounded-xl bg-gray-800 p-6 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                            >
                                <ComponentToRender />
                            </TabPanel>
                        );
                    })}
                </TabPanels>
            </TabGroup>
        </div>
    );
}
