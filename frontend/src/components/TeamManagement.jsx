import { useState, useEffect } from "react";
import { useSelector } from "react-redux";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";

// RTK Query hooks
import { useGetTeamsQuery, useGetUsersQuery } from "@/store/api.tsx";

import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Dialog, DialogContent, DialogTitle, DialogHeader, DialogDescription } from "@/components/ui/dialog.tsx";
import { Separator } from "@/components/ui/separator.tsx";
import { ScrollArea } from "@/components/ui/scroll-area.tsx"

import { TrashIcon, PencilSquareIcon, PlusIcon, UserPlusIcon, XMarkIcon } from '@heroicons/react/24/solid';

import { API_URL } from "@/utils/const";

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
    const { data: teams = [], isLoading: isLoadingTeams } = useGetTeamsQuery([]);
    const { data: users = [], isLoading: isLoadingUsers } = useGetUsersQuery([]);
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
                <h2 className="text-xl font-bold text-foreground">Team Management</h2>
                <Button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-green hover:bg-green-accent rounded text-white transition-colors"
                >
                    <PlusIcon className="w-4 h-4" />
                    Create Team
                </Button>
            </div>

            {/* Teams List */}
            {isLoadingTeams || isLoadingUsers ? (
                <div className="p-4 bg-secondary rounded text-center animate-pulse">Loading teams...</div>
            ) : (
                <div className="bg-primary rounded overflow-hidden">
                    <div className="px-6 py-4 bg-secondary border-b border-tertiary">
                        <h3 className="text-lg font-medium text-foreground">Teams ({teams.length})</h3>
                    </div>
                    <ScrollOrDiv className={TeamManagementVariants({ variant, size, isMobile })}>
                        {teams.map((team) => (
                            <div key={team.id} className="TeamManagement-Team pl-6 py-4 flex items-center justify-between bg-transparent hover:bg-secondary/50 transition-colors">
                                <div className="min-w-0 flex items-center gap-4 overflow-x-hidden">
                                    <div
                                        className="w-6 min-w-6 h-6 rounded border-2 border-secondary-foreground/50"
                                        style={{ backgroundColor: team.color }}
                                    />
                                    <div className="min-w-0">
                                        <h4 className="text-foreground font-medium overflow-x-hidden text-ellipsis">{team.name}</h4>
                                        <p className="text-secondary-foreground text-sm">ID: {team.id}</p>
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
                            <div className="px-6 py-8 text-center text-secondary-foreground">
                                No teams found. Create your first team!
                            </div>
                        )}
                    </ScrollOrDiv>
                </div>
            )}


            {/* Create Team Modal */}
            <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                <DialogContent className="!bg-primary rounded p-6 w-full max-w-2xl border-none">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-foreground">Create New Team</DialogTitle>
                        <DialogDescription>
                            Fill in the details below to create a new team.
                        </DialogDescription>
                    </DialogHeader>

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-secondary" />

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-primary-foreground mb-1">Team Name</label>
                            <Input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 bg-secondary border border-secondary rounded text-primary-foreground focus:outline-none focus:ring-1 focus:ring-blue-accent"
                                placeholder="Enter team name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-primary-foreground mb-1">Team Color</label>
                            <div className="flex items-center gap-2">
                                <Input
                                    type="color"
                                    value={formData.color}
                                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                    className="w-12 h-8 rounded border border-secondary bg-secondary"
                                />
                                <Input
                                    type="text"
                                    value={formData.color}
                                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                    className="flex-1 px-3 py-2 bg-secondary border border-tertiary rounded text-primary-foreground focus:outline-none focus:ring-1 focus:ring-blue-accent"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                        <Button
                            onClick={() => setShowEditModal(false)}
                            className="flex-1 px-4 py-2 bg-secondary hover:bg-tertiary rounded text-foreground transition-colors"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateTeam}
                            disabled={loading || !formData.name.trim()}
                            className="flex-1 px-4 py-2 bg-blue hover:bg-blue-accent rounded text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                <DialogContent className="!bg-primary rounded p-6 w-full max-w-2xl border-none">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-foreground"> Edit Team - {selectedTeam?.name}</DialogTitle>
                        <DialogDescription>
                            Edit the details of the team below.
                        </DialogDescription>
                    </DialogHeader>

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-secondary" />

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-primary-foreground mb-1">Team Name</label>
                            <Input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 bg-secondary border border-tertiary rounded text-primary-foreground focus:outline-none focus:ring-1 focus:ring-blue"
                                placeholder="Enter team name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-primary-foreground mb-1">Team Color</label>
                            <div className="flex items-center gap-2">
                                <Input
                                    type="color"
                                    value={formData.color}
                                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                    className="w-12 h-8 rounded border border-tertiary bg-secondary"
                                />
                                <Input
                                    type="text"
                                    value={formData.color}
                                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                    className="flex-1 px-3 py-2 bg-secondary border border-tertiary rounded text-primary-foreground focus:outline-none focus:ring-1 focus:ring-blue"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 mt-6">
                        <Button
                            onClick={() => setShowEditModal(false)}
                            className="flex-1 px-4 py-2 bg-secondary hover:bg-tertiary rounded text-primary-foreground transition-colors"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateTeam}
                            disabled={loading || !formData.name.trim()}
                            className="flex-1 px-4 py-2 bg-blue hover:bg-blue-accent rounded text-primary-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
                <DialogContent className="!bg-primary rounded p-6 w-full max-w-2xl border-none">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-bold text-foreground"> Manage Members - {selectedTeam?.name}</DialogTitle>
                        <DialogDescription>
                            Add or remove members from the team.
                        </DialogDescription>
                    </DialogHeader>

                    <Separator className="data-[orientation=horizontal]:w-(calc(100%)) bg-secondary" />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="text-primary-foreground font-medium mb-3">Current Members ({teamMembers.length})</h3>
                            <div className="bg-secondary rounded max-h-64 overflow-y-auto">
                                {teamMembers.map((member) => (
                                    <div key={member.id} className="px-4 py-3 flex items-center justify-between border-b border-tertiary last:border-b-0">
                                        <span className="text-primary-foreground">{member.nick || member.name}</span>
                                        <Button
                                            onClick={() => handleRemoveMember(member.id)}
                                            className="p-1 text-red hover:text-red-accent bg-transparent hover:bg-transparent transition-colors"
                                            disabled={loading}
                                        >
                                            <XMarkIcon className="w-4 h-4 stroke-current stroke-2" />
                                        </Button>
                                    </div>
                                ))}
                                {teamMembers.length === 0 && (
                                    <div className="px-4 py-6 text-center text-secondary-foreground">
                                        No members in this team
                                    </div>
                                )}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-primary-foreground font-medium mb-3">Add Members ({availableUsers.length})</h3>
                            <div className="bg-secondary rounded max-h-64 overflow-y-auto">
                                {availableUsers.map((user) => (
                                    <div key={user.id} className="px-4 py-3 flex items-center justify-between border-b border-tertiary last:border-b-0">
                                        <span className="text-primary-foreground">{user.nick}</span>
                                        <Button
                                            onClick={() => handleAddMember(user.id)}
                                            className="p-1 text-green hover:text-green-accent bg-transparent hover:bg-transparent transition-colors"
                                            disabled={loading}
                                        >
                                            <PlusIcon className="w-4 h-4 stroke-current stroke-2" />
                                        </Button>
                                    </div>
                                ))}
                                {availableUsers.length === 0 && (
                                    <div className="px-4 py-6 text-center text-secondary-foreground">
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
