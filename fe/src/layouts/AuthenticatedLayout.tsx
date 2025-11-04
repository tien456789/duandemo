import { ReactNode } from "react";
import { DesktopLayout } from "./DesktopLayout";
import { MobileLayout } from "./MobileLayout";

interface LayoutProps {
  children: ReactNode;
  headerTitle?: string;
  showBack?: boolean;
  customHeader?: ReactNode;
}

export const AuthLayout: React.FC<LayoutProps> = ({
  children,
  headerTitle,
  showBack = false,
  customHeader,
}) => {
  return (
    <>
      {/* Desktop Layout */}
      <div className="hidden md:block">
        <DesktopLayout
          headerTitle={headerTitle}
          showBack={showBack}
          customHeader={customHeader}
        >
          {children}
        </DesktopLayout>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden">
        <MobileLayout
          headerTitle={headerTitle}
          showBack={showBack}
          customHeader={customHeader}
        >
          {children}
        </MobileLayout>
      </div>
    </>
  );
};
