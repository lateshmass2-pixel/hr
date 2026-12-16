import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export default async function SettingsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();

    if (!session) {
        redirect("/login");
    }

    return <>{children}</>;
}
