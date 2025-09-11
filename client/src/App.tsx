import { Button } from "@/components/ui/button";
import Login from "./auth/Login";
import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import Signup from "./auth/Signup";
import ForgotPassword from "./auth/ForgotPassword";
import ResetPassword from "./auth/ResetPassword";
import VerifyEmail from "./auth/VerifyEmail";
import MainLayout from "./layout/MainLayout";
import Profile from "./components/Profile";
import SearchPage from "./components/SearchPage";
import RestaurantDetail from "./components/RestaurantDetail";
import Cart from "./components/Cart";
import Restaurant from "./admin/Restaurant";
import AddMenu from "./admin/AddMenu";
import AdminDashboard from "./admin/AdminDashboard";
import ManageRestaurantOwners from "./admin/ManageRestaurantOwners";
import AddRestaurantOwner from "./admin/AddRestaurantOwner";
import ManageRestaurants from "./admin/ManageRestaurants";
import AdminOrders from "./admin/AdminOrders";
import Success from "./components/Success";
import OrderSuccess from "./components/OrderSuccess";
import { useUserStore } from "@/store/useUserStore";
import { useEffect } from "react";
import Loading from "./components/Loading";
import OrderHistory from "./components/OrderHistory";
import RestaurantOwnerDashboard from "./restaurant-owner/RestaurantOwnerDashboard";
import ManageMenus from "./restaurant-owner/ManageMenus";
import ManageOrders from "./restaurant-owner/ManageOrders";
import RestaurantSettings from "./restaurant-owner/RestaurantSettings";
import AddRestaurantMenu from "./restaurant-owner/AddRestaurantMenu";
import EditRestaurantMenu from "./restaurant-owner/EditRestaurantMenu";
import CashOnDeliveryPage from "./components/CashOnDeliveryPage";
import MultiRestaurantCheckout from "./components/MultiRestaurantCheckout";
import { useThemeStore } from "@/store/useThemeStore";
import { RestaurantProvider } from "./context/RestaurantContext";
import HereSection from "./components/HereSection";
import RestaurantOwnerDetail from "./admin/RestaurantOwnerDetail";
import EditRestaurantOwner from "./admin/EditRestaurantOwner";

const ProtectedRoutes = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user } = useUserStore();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!user?.isVerified) {
    return <Navigate to="/verify-email" replace />;
  }
  return children;
};

const AuthenticatedUser = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, user } = useUserStore();
  if (isAuthenticated && user?.isVerified) {
    // Redirect authenticated users to their role-specific dashboard
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'restaurant_owner') return <Navigate to="/restaurant-owner/dashboard" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAuthenticated } = useUserStore();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
};

const RestaurantOwnerRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAuthenticated } = useUserStore();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (user?.role !== 'restaurant_owner') {
    return <Navigate to="/" replace />;
  }

  return children;
};

const appRouter = createBrowserRouter([
  {
    path: "*",
    element: (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
          <p className="text-muted-foreground mb-4">The page you're looking for doesn't exist.</p>
          <Button onClick={() => window.location.href = '/'}>
            Go Home
          </Button>
        </div>
      </div>
    ),
  },
  {
    path: "/",
    element: (
      <ProtectedRoutes>
        <MainLayout />
      </ProtectedRoutes>
    ),
    children: [
      {
        path: "/",
        element: <HereSection />,
      },
      {
        path: "/profile",
        element: <Profile />,
      },
      {
        path: "/search/:text",
        element: <SearchPage />,
      },
      {
        path: "/restaurant/:id",
        element: <RestaurantDetail />,
      },
      {
        path: "/cart",
        element: <Cart />,
      },
      {
        path: "/order-success",
        element: <OrderSuccess />,
      },
      {
        path: "/order/status/:orderId",
        element: <Success />,
      },
      {
        path: "/order/history",
        element: <OrderHistory />,
      },
      {
        path: "/orders",
        element: <OrderHistory />,
      },
      {
        path: "/cash-on-delivery",
        element: <CashOnDeliveryPage />,
      },
      {
        path: "/multi-restaurant-checkout",
        element: <MultiRestaurantCheckout />,
      },
      // Restaurant Owner Routes
      {
        path: "/restaurant-owner/dashboard",
        element: (
          <RestaurantOwnerRoute>
            <RestaurantOwnerDashboard />
          </RestaurantOwnerRoute>
        ),
      },
      {
        path: "/restaurant-owner/menus",
        element: (
          <RestaurantOwnerRoute>
            <ManageMenus />
          </RestaurantOwnerRoute>
        ),
      },
      {
        path: "/restaurant-owner/menus/add",
        element: (
          <RestaurantOwnerRoute>
            <AddRestaurantMenu />
          </RestaurantOwnerRoute>
        ),
      },
      {
        path: "/restaurant-owner/menus/edit/:id",
        element: (
          <RestaurantOwnerRoute>
            <EditRestaurantMenu />
          </RestaurantOwnerRoute>
        ),
      },
      {
        path: "/restaurant-owner/orders",
        element: (
          <RestaurantOwnerRoute>
            <ManageOrders />
          </RestaurantOwnerRoute>
        ),
      },
      {
        path: "/restaurant-owner/settings",
        element: (
          <RestaurantOwnerRoute>
            <RestaurantSettings />
          </RestaurantOwnerRoute>
        ),
      },
      // admin services starts from here
      {
        path: "/admin/restaurant",
        element: (
          <AdminRoute>
            <ManageRestaurants />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/restaurant/:id",
        element: (
          <AdminRoute>
            <RestaurantDetail />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/restaurant/edit/:id",
        element: (
          <AdminRoute>
            <Restaurant />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/restaurants",
        element: (
          <AdminRoute>
            <ManageRestaurants />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/add-restaurant",
        element: (
          <AdminRoute>
            <Restaurant />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/menu",
        element: (
          <AdminRoute>
            <AddMenu />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/orders",
        element: (
          <AdminRoute>
            <AdminOrders />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/dashboard",
        element: (
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/restaurant-owners",
        element: (
          <AdminRoute>
            <ManageRestaurantOwners />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/restaurant-owners/:id",
        element: (
          <AdminRoute>
            <RestaurantOwnerDetail />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/edit-restaurant-owner/:id",
        element: (
          <AdminRoute>
            <EditRestaurantOwner />
          </AdminRoute>
        ),
      },
      {
        path: "/admin/add-restaurant-owner",
        element: (
          <AdminRoute>
            <AddRestaurantOwner />
          </AdminRoute>
        ),
      },
    ],
  },
  {
    path: "/login",
    element: (
      <AuthenticatedUser>
        <Login />
      </AuthenticatedUser>
    ),
  },
  {
    path: "/signup",
    element: (
      <AuthenticatedUser>
        <Signup />
      </AuthenticatedUser>
    ),
  },
  {
    path: "/forgot-password",
    element: (
      <AuthenticatedUser>
        <ForgotPassword />
      </AuthenticatedUser>
    ),
  },
  {
    path: "/Reset-Password",
    element: <ResetPassword />,
  },
  {
    path: "/Verify-Email",
    element: <VerifyEmail />,
  },
  {
    path: "/reset-password/:token",
    element: <ResetPassword />,
  },
]);

function App() {
  const checkAuthentication = useUserStore(
    (state) => state.checkAuthentication
  );

  useEffect(() => {
    checkAuthentication();
  }, [checkAuthentication]);

  const initializeTheme = useThemeStore((state: any) => state.initializeTheme);
  
  useEffect(() => {
    initializeTheme();
  }, [initializeTheme]);

  const { isCheckingAuth } = useUserStore();

  if (isCheckingAuth) return <Loading />;

  return (
    <RestaurantProvider>
      <main>
        <RouterProvider router={appRouter}></RouterProvider>
      </main>
    </RestaurantProvider>
  );
}

export default App;
