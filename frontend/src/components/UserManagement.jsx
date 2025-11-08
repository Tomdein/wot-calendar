import { useState, useEffect } from "react";
import { useSelector } from "react-redux";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";

// RTK Query hooks
import { useGetUsersQuery } from "@/store/api.tsx";

import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogDescription } from "@/components/ui/dialog.tsx";
import { Separator } from "@/components/ui/separator.tsx";
import { ScrollArea } from "@/components/ui/scroll-area.tsx"

import { TrashIcon, PencilSquareIcon, PlusIcon } from '@heroicons/react/24/solid';

import { API_URL } from "@/utils/const";

const UserManagementVariants = cva("", {
    variants: {
        variant: {
            fullpage: null,
            scroll: "flex flex-col",
        },
        isMobile: {
            true: "w-full",
            false: null,
        },
    },
    compoundVariants: [
        {
            variant: "scroll",
            size: "tiny",
            className: "max-h-[20vh]",
        },
        {
            variant: "scroll",
            size: "small",
            className: "max-h-[30vh]",
        },
        {
            variant: "scroll",
            size: "medium",
            className: "max-h-[40vh]",
        },
        {
            variant: "scroll",
            size: "large",
            className: "max-h-[50vh]",
        },
        {
            variant: "scroll",
            size: "fullscreen",
            className: "max-h-screen",
        },
    ],
    defaultVariants: {
        variant: "fullpage",
        size: "fullscreen",
        isMobile: false,
    },
});

export default function UserManagement({ variant = "fullpage", size = "fullscreen", isMobile = false, className = "", ...props }) {
    const nick = useSelector(state => state.auth.nick);
    const { data: users = [], isLoading: isLoadingUsers, refetch: refetchUsers } = useGetUsersQuery();
    const [loading, setLoading] = useState(false);

    // Modal states
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    // Form states
    const [formData, setFormData] = useState({
        nick: ""
    });

    const handleCreateUser = async () => {
        if (!formData.nick.trim()) return;

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/users`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    auth: { nick },
                    payload: {
                        nick: formData.nick.trim()
                    }
                }),
            });

            if (response.ok) {
                refetchUsers();
                setShowCreateModal(false);
                setFormData({ nick: "" });
            } else {
                const error = await response.json();
                alert(error.detail || "Failed to create user");
            }
        } catch (error) {
            console.error("Failed to create user:", error);
            alert("Failed to create user");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateUser = async () => {
        if (!formData.nick.trim() || !selectedUser) return;

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/users/${selectedUser.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    auth: { nick },
                    payload: {
                        nick: formData.nick.trim()
                    }
                }),
            });

            if (response.ok) {
                refetchUsers();
                setShowEditModal(false);
                setSelectedUser(null);
                setFormData({ nick: "" });
            } else {
                const error = await response.json();
                alert(error.detail || "Failed to update user");
            }
        } catch (error) {
            console.error("Failed to update user:", error);
            alert("Failed to update user");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (user) => {
        if (!confirm(`Are you sure you want to delete user "${user.nick}"?`)) return;

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/users/${user.id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    auth: { nick }
                }),
            });

            if (response.ok) {
                refetchUsers();
            } else {
                const error = await response.json();
                alert(error.detail || "Failed to delete user");
            }
        } catch (error) {
            console.error("Failed to delete user:", error);
            alert("Failed to delete user");
        } finally {
            setLoading(false);
        }
    };

    const openEditModal = (user) => {
        setSelectedUser(user);
        setFormData({
            nick: user.nick
        });
        setShowEditModal(true);
    };

    let ScrollOrDiv;
    switch (variant) {
        case "fullpage":
            ScrollOrDiv = "div";
            break;
        case "scroll":
            ScrollOrDiv = ScrollArea;
            break;
        default:
            console.warn(`Unknown variant "${variant}" for UserManagement component. Defaulting to "div".`);
            ScrollOrDiv = "div";
    }

    return (
        <div
            className={cn("space-y-6", className)}
            data-variant={variant}
            data-size={size}
            data-slot="user-management"

            {...props}>
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">User Management</h2>
                <Button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-green hover:bg-green-accent rounded text-white transition-colors"
                >
                    <PlusIcon className="w-4 h-4" />
                    Create User
                </Button>
            </div>

            {/* Users List */}
            {
                isLoadingUsers ? (
                    <div className="p-4 bg-secondary rounded text-center animate-pulse">Loading users...</div>
                ) : (
                    <div className="bg-primary rounded overflow-hidden">
                        <div className="px-6 py-4 bg-secondary border-b border-tertiary">
                            <h3 className="text-lg font-medium text-foreground">Users ({users.length})</h3>
                        </div>
                        {/* <ScrollOrDiv className="h-30 [&_.UserManagement-User:not(:last-child)]:border-b [&_.UserManagement-User:not(:last-child)]:border-gray-700"> */}
                        <ScrollOrDiv className={UserManagementVariants({ variant, size, isMobile })}>
                            {users.map((user) => (
                                <div key={user.id} className="UserManagement-User pl-6 py-4 flex items-center justify-between hover:bg-secondary/50 transition-colors">
                                    <div className="min-w-0 flex items-center gap-4 overflow-x-hidden">
                                        <div className="w-8 min-w-8 h-8 bg-blue rounded-full flex items-center justify-center text-white font-medium">
                                            {user.nick.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <h4 className="text-primary-foreground font-medium overflow-x-hidden text-ellipsis">{user.nick}</h4>
                                            <p className="text-secondary-foreground text-sm">ID: {user.id}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 mr-2">
                                        <Button
                                            onClick={() => openEditModal(user)}
                                            className="!px-2 !py-1 text-secondary-foreground hover:text-primary-foreground bg-transparent hover:bg-transparent transition-colors"
                                            title="Edit User"
                                        >
                                            <PencilSquareIcon className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            onClick={() => handleDeleteUser(user)}
                                            className="!px-2 !py-1 text-red hover:text-red-accent bg-transparent hover:bg-transparent transition-colors"
                                            title="Delete User"
                                            disabled={loading}
                                        >
                                            <TrashIcon className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            {users.length === 0 && (
                                <div className="px-6 py-8 text-center text-secondary-foreground">
                                    No users found. Create your first user!
                                </div>
                            )}
                        </ScrollOrDiv >
                    </div>
                )}

            {/* Create User Modal */}
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogContent className="!bg-primary rounded p-6 w-full max-w-2xl border-none">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-foreground">Create New User</DialogTitle>
                        <DialogDescription className="text-secondary-foreground">
                            Fill in the details below to create a new user.
                        </DialogDescription>
                    </DialogHeader>

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-secondary" />

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-primary-foreground mb-1">Username/Nick</label>
                            <Input
                                type="text"
                                value={formData.nick}
                                onChange={(e) => setFormData({ ...formData, nick: e.target.value })}
                                className="w-full px-3 py-2 bg-secondary rounded text-primary-foreground focus:outline-none focus:ring-1 focus:!ring-secondary-foreground"
                                placeholder="Enter username"
                            />
                            <p className="text-xs text-secondary-foreground mt-1">
                                Username must be unique and 1-64 characters long
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                        <Button
                            onClick={() => setShowCreateModal(false)}
                            className="flex-1 px-4 py-2 bg-secondary hover:bg-tertiary rounded text-foreground transition-colors"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleCreateUser}
                            disabled={loading || !formData.nick.trim()}
                            className="flex-1 px-4 py-2 bg-green hover:bg-green-accent rounded-md text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Creating..." : "Create"}
                        </Button>
                    </div>

                    {/* <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button type="submit">Save changes</Button>
                    </DialogFooter> */}
                </DialogContent>
            </Dialog>

            {/* Edit User Modal */}
            <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
                <DialogContent className="!bg-primary rounded p-6 w-full max-w-2xl border-none">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-foreground">Edit User - {selectedUser?.nick}</DialogTitle>
                        <DialogDescription className="text-secondary-foreground">
                            Update the details below to edit the user.
                        </DialogDescription>
                    </DialogHeader>

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-secondary" />

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-primary-foreground mb-1">Username/Nick</label>
                            <Input
                                type="text"
                                value={formData.nick}
                                onChange={(e) => setFormData({ ...formData, nick: e.target.value })}
                                className="w-full px-3 py-2 bg-secondary border border-secondary-foreground rounded-md text-primary-foreground focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Enter username"
                            />
                            <p className="text-xs text-secondary-foreground mt-1">
                                Username must be unique and 1-64 characters long
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-2">
                        <Button
                            onClick={() => setShowEditModal(false)}
                            className="flex-1 px-4 py-2 bg-secondary hover:bg-tertiary rounded-md text-foreground transition-colors"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateUser}
                            disabled={loading || !formData.nick.trim()}
                            className="flex-1 px-4 py-2 bg-blue hover:bg-blue-accent rounded-md text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Updating..." : "Update"}
                        </Button>
                    </div>

                    {/* <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Cancel</Button>
                        </DialogClose>
                        <Button type="submit">Save changes</Button>
                    </DialogFooter> */}
                </DialogContent>
            </Dialog>
        </div>
    );
}

UserManagement.displayName = "UserManagement";
