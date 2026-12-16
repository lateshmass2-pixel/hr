import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { OrganizationProvider } from "@/context/OrganizationContext";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AgentChatWrapper } from "@/components/agent/AgentChatWrapper";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();

    if (!session) {
        redirect("/login");
    }

    return (
        <OrganizationProvider
            initialUser={{
                id: session.userId,
                name: session.name,
                email: session.email,
            }}
            initialOrganization={{
                id: session.organizationId,
                name: session.organizationName,
                slug: '',
                logo_url: null,
                plan: 'starter',
                subscription_status: 'active',
                max_employees: 25,
            }}
            initialRole={session.role}
        >
            <DashboardShell
                userRole={session.role}
                userName={session.name}
                userEmail={session.email}
                organizationName={session.organizationName}
            >
                {children}
            </DashboardShell>
            <AgentChatWrapper />
        </OrganizationProvider>
    );
}
