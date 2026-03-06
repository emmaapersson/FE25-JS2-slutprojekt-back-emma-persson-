export type Member = {
    id: string,
    name: string,
    category: "Frontend-dev" | "Backend-dev" | "Design" | "Marketing"
};

export type Assignment = {
    id: string
    title: string
    description: string
    category: "Frontend-dev" | "Backend-dev" | "Design" | "Marketing"
    status: "new" | "doing" | "done"
    assignedTo: string | null
    timestamp: string
};
