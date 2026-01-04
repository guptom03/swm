import { MainLayout } from "@/components/main-layout";

export default function ControlPanelLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <MainLayout>{children}</MainLayout>;
}
