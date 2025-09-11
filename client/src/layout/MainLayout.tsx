import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Outlet } from "react-router-dom";
import BackButton from "@/components/BackButton";

const MainLayout = () => {
  return (
    <div className="flex flex-col min-h-screen m-2 md:m-0 bg-background text-foreground">
      {/* Navbar */}
      <header>
        <Navbar />
      </header>
      {/* Back Button (not in navbar, but just below it) */}
      <BackButton />
      {/* Main content */}
      <div className="flex-1">
        <Outlet />
      </div>
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default MainLayout;
