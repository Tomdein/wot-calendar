import { useState, useEffect } from "react";
import { useSelector } from "react-redux";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogDescription } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator.tsx";
import { ScrollArea } from "@/components/ui/scroll-area"

import { TrashIcon, PencilSquareIcon, PlusIcon, UserPlusIcon, XMarkIcon } from '@heroicons/react/24/solid';

import { API_URL } from "../utils/const";

const TeamManagementVariants = cva("", {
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

export default function TeamManagement({ variant = "fullpage", size = "fullscreen", isMobile = false, className = "", ...props }) {
    const nick = useSelector(state => state.auth.nick);
    const [teams, setTeams] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    // Modal states
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showMembersModal, setShowMembersModal] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [teamMembers, setTeamMembers] = useState([]);

    // Form states
    const [formData, setFormData] = useState({
        name: "",
        color: "#3B82F6"
    });

    useEffect(() => {
        fetchTeams();
        fetchUsers();
    }, []);

    const fetchTeams = async () => {
        try {
            const response = await fetch(`${API_URL}/teams`);
            const data = await response.json();
            if (data.status === "success") {
                setTeams(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch teams:", error);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await fetch(`${API_URL}/users`);
            const data = await response.json();
            if (data.status === "success") {
                setUsers(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch users:", error);
        }
    };

    const fetchTeamMembers = async (teamId) => {
        try {
            const response = await fetch(`${API_URL}/teams/${teamId}/members`);
            const data = await response.json();
            if (data.status === "success") {
                setTeamMembers(data.data);
            }
        } catch (error) {
            console.error("Failed to fetch team members:", error);
        }
    };

    const handleCreateTeam = async () => {
        if (!formData.name.trim()) return;

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/teams`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    auth: { nick },
                    payload: {
                        name: formData.name.trim(),
                        color: formData.color
                    }
                }),
            });

            if (response.ok) {
                await fetchTeams();
                setShowCreateModal(false);
                setFormData({ name: "", color: "#3B82F6" });
            } else {
                const error = await response.json();
                alert(error.detail || "Failed to create team");
            }
        } catch (error) {
            console.error("Failed to create team:", error);
            alert("Failed to create team");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateTeam = async () => {
        if (!formData.name.trim() || !selectedTeam) return;

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/teams/${selectedTeam.id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    auth: { nick },
                    payload: {
                        name: formData.name.trim(),
                        color: formData.color
                    }
                }),
            });

            if (response.ok) {
                await fetchTeams();
                setShowEditModal(false);
                setSelectedTeam(null);
                setFormData({ name: "", color: "#3B82F6" });
            } else {
                const error = await response.json();
                alert(error.detail || "Failed to update team");
            }
        } catch (error) {
            console.error("Failed to update team:", error);
            alert("Failed to update team");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTeam = async (team) => {
        if (!confirm(`Are you sure you want to delete team "${team.name}"?`)) return;

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/teams/${team.id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    auth: { nick }
                }),
            });

            if (response.ok) {
                await fetchTeams();
            } else {
                const error = await response.json();
                alert(error.detail || "Failed to delete team");
            }
        } catch (error) {
            console.error("Failed to delete team:", error);
            alert("Failed to delete team");
        } finally {
            setLoading(false);
        }
    };

    const handleAddMember = async (userId) => {
        if (!selectedTeam) return;

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/teams/${selectedTeam.id}/members`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    auth: { nick },
                    payload: {
                        user_id: userId,
                        team_id: selectedTeam.id,
                        role: "member"
                    }
                }),
            });

            if (response.ok) {
                await fetchTeamMembers(selectedTeam.id);
            } else {
                const error = await response.json();
                alert(error.detail || "Failed to add member");
            }
        } catch (error) {
            console.error("Failed to add member:", error);
            alert("Failed to add member");
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveMember = async (userId) => {
        if (!selectedTeam) return;

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/teams/${selectedTeam.id}/members/${userId}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    auth: { nick }
                }),
            });

            if (response.ok) {
                await fetchTeamMembers(selectedTeam.id);
            } else {
                const error = await response.json();
                alert(error.detail || "Failed to remove member");
            }
        } catch (error) {
            console.error("Failed to remove member:", error);
            alert("Failed to remove member");
        } finally {
            setLoading(false);
        }
    };

    const openEditModal = (team) => {
        setSelectedTeam(team);
        setFormData({
            name: team.name,
            color: team.color
        });
        setShowEditModal(true);
    };

    const openMembersModal = (team) => {
        setSelectedTeam(team);
        setShowMembersModal(true);
        fetchTeamMembers(team.id);
    };

    const availableUsers = users.filter(user =>
        !teamMembers.some(member => member.id === user.id)
    );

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
            data-slot="team-management"

            {...props}>
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">Team Management</h2>
                <Button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-white transition-colors"
                >
                    <PlusIcon className="w-4 h-4" />
                    Create Team
                </Button>
            </div>

            {/* Teams List */}
            <div className="bg-gray-800 rounded overflow-hidden">
                <div className="px-6 py-4 bg-gray-700 border-b border-gray-600">
                    <h3 className="text-lg font-medium text-white">Teams ({teams.length})</h3>
                </div>
                <ScrollOrDiv className={TeamManagementVariants({ variant, size, isMobile })}>
                    {teams.map((team) => (
                        <div key={team.id} className="TeamManagement-Team pl-6 py-4 flex items-center justify-between bg-transparent hover:bg-gray-700 transition-colors">
                            <div className="min-w-0 flex items-center gap-4 overflow-x-hidden">
                                <div
                                    className="w-6 min-w-6 h-6 rounded border-2 border-gray-400/50"
                                    style={{ backgroundColor: team.color }}
                                />
                                <div className="min-w-0">
                                    <h4 className="text-white font-medium overflow-x-hidden text-ellipsis">{team.name}</h4>
                                    <p className="text-gray-400 text-sm">ID: {team.id}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 mr-2">
                                <Button
                                    onClick={() => openMembersModal(team)}
                                    className="!px-2 !py-1 text-blue hover:text-blue-accent bg-transparent hover:bg-transparent transition-colors"
                                    title="Manage Members"
                                >
                                    <UserPlusIcon className="w-4 h-4" />
                                </Button>
                                <Button
                                    onClick={() => openEditModal(team)}
                                    className="!px-2 !py-1 text-secondary-foreground hover:text-primary-foreground bg-transparent hover:bg-transparent transition-colors"
                                    title="Edit Team"
                                >
                                    <PencilSquareIcon className="w-4 h-4" />
                                </Button>
                                <Button
                                    onClick={() => handleDeleteTeam(team)}
                                    className="!px-2 !py-1 text-red hover:text-red-accent bg-transparent hover:bg-transparent transition-colors"
                                    title="Delete Team"
                                    disabled={loading}
                                >
                                    <TrashIcon className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                    {teams.length === 0 && (
                        <div className="px-6 py-8 text-center text-gray-400">
                            No teams found. Create your first team!
                        </div>
                    )}
                </ScrollOrDiv>
            </div>

            {/* Create Team Modal */}
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogContent className="bg-gray-800 rounded p-6 w-full max-w-2xl border-none">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-white">Create New Team</DialogTitle>
                        <DialogDescription>
                            Fill in the details below to create a new team.
                        </DialogDescription>
                    </DialogHeader>

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-secondary" />

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Team Name</label>
                            <Input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Enter team name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Team Color</label>
                            <div className="flex items-center gap-2">
                                <Input
                                    type="color"
                                    value={formData.color}
                                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                    className="w-12 h-8 rounded border border-gray-600 bg-gray-700"
                                />
                                <Input
                                    type="text"
                                    value={formData.color}
                                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                        <Button
                            onClick={() => setShowEditModal(false)}
                            className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded text-white  bg-transparent hover:bg-tertiary transition-colors"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateTeam}
                            disabled={loading || !formData.name.trim()}
                            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white  bg-transparent hover:bg-tertiary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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

            {/* Edit Team Modal */}
            <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
                <DialogContent className="bg-gray-800 rounded p-6 w-full max-w-2xl border-none">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-white"> Edit Team - {selectedTeam?.name}</DialogTitle>
                        <DialogDescription>
                            Edit the details of the team below.
                        </DialogDescription>
                    </DialogHeader>

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-secondary" />

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Team Name</label>
                            <Input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Enter team name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Team Color</label>
                            <div className="flex items-center gap-2">
                                <Input
                                    type="color"
                                    value={formData.color}
                                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                    className="w-12 h-8 rounded border border-gray-600 bg-gray-700"
                                />
                                <Input
                                    type="text"
                                    value={formData.color}
                                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                        <Button
                            onClick={() => setShowEditModal(false)}
                            className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded text-white  bg-transparent hover:bg-tertiary transition-colors"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateTeam}
                            disabled={loading || !formData.name.trim()}
                            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white  bg-transparent hover:bg-tertiary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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

            {/* Team Members Modal */}
            <Dialog open={showMembersModal} onOpenChange={setShowMembersModal}>
                <DialogContent className="bg-gray-800 rounded p-6 w-full max-w-2xl border-none">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-white"> Manage Members - {selectedTeam?.name}</DialogTitle>
                        <DialogDescription>
                            Add or remove members from the team.
                        </DialogDescription>
                    </DialogHeader>

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-secondary" />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="text-white font-medium mb-3">Current Members ({teamMembers.length})</h3>
                            <div className="bg-gray-700 rounded max-h-64 overflow-y-auto">
                                {teamMembers.map((member) => (
                                    <div key={member.id} className="px-4 py-3 flex items-center justify-between border-b border-gray-600 last:border-b-0">
                                        <span className="text-white">{member.nick || member.name}</span>
                                        <Button
                                            onClick={() => handleRemoveMember(member.id)}
                                            className="p-1 text-red-400 hover:text-red-300  bg-transparent hover:bg-tertiary transition-colors"
                                            disabled={loading}
                                        >
                                            <XMarkIcon className="w-4 h-4 stroke-current stroke-2" />
                                        </Button>
                                    </div>
                                ))}
                                {teamMembers.length === 0 && (
                                    <div className="px-4 py-6 text-center text-gray-400">
                                        No members in this team
                                    </div>
                                )}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-white font-medium mb-3">Add Members ({availableUsers.length})</h3>
                            <div className="bg-gray-700 rounded max-h-64 overflow-y-auto">
                                {availableUsers.map((user) => (
                                    <div key={user.id} className="px-4 py-3 flex items-center justify-between border-b border-gray-600 last:border-b-0">
                                        <span className="text-white">{user.nick}</span>
                                        <Button
                                            onClick={() => handleAddMember(user.id)}
                                            className="p-1 text-green-400 hover:text-green-300  bg-transparent hover:bg-tertiary transition-colors"
                                            disabled={loading}
                                        >
                                            <PlusIcon className="w-4 h-4 stroke-current stroke-2" />
                                        </Button>
                                    </div>
                                ))}
                                {availableUsers.length === 0 && (
                                    <div className="px-4 py-6 text-center text-gray-400">
                                        All users are already members
                                    </div>
                                )}
                            </div>
                        </div>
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
