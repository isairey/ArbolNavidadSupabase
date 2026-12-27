
import type { ReactNode } from "react";

import Header from "../components/shared/Header";
import Footer from "../components/shared/Footer";

interface MainLayoutProps {
  children: ReactNode;
}

function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="main-layout">
      <Header />

      <main className="main-layout__content">
        {children}
      </main>

      <Footer />
    </div>
  );
}

export default MainLayout;
