import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { Separator } from "@radix-ui/react-menubar";
import {
  Sun,
  Moon,
  ShoppingCart,
  Loader2,
  Menu,
  User,
  HandPlatter,
  Square,
  Settings,
  Utensils,
  ShoppingBag,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@radix-ui/react-avatar";

import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
  SheetDescription,
  SheetFooter,
} from "./ui/sheet";
import { useCartStore } from "@/store/useCartStore";
import { useUserStore } from "@/store/useUserStore";
import { useThemeStore } from "@/store/useThemeStore";

function Navbar() {
  const { user, loading, logout } = useUserStore();
  const admin = user?.admin;
  const isRestaurantOwner = user?.role === "restaurant_owner";
  const { setTheme } = useThemeStore();
  const { cart } = useCartStore();

  return (
    <nav className="bg-background border-b border-border shadow-lg sticky top-0 z-40 w-full backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="text-2xl font-extrabold text-gradient-orange hover:scale-105 transition-transform duration-300 flex items-center gap-2"
          >
            <div className="w-8 h-8 gradient-orange-yellow rounded-full flex items-center justify-center shadow-md">
              🍽️
            </div>
            Patel<span className="text-gradient-yellow">Eats</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {!isRestaurantOwner && !admin && (
              <Link
                to="/"
                className="text-foreground hover:text-primary font-medium transition-all duration-300 hover:scale-105 relative group"
              >
                Home
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
              </Link>
            )}

            {isRestaurantOwner ? (
              <>
                <Link
                  to="/restaurant-owner/dashboard"
                  className="text-foreground hover:text-primary font-medium transition-all duration-300 hover:scale-105 relative group"
                >
                  Dashboard
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </Link>
                <Link
                  to="/restaurant-owner/menus"
                  className="text-foreground hover:text-primary font-medium transition-all duration-300 hover:scale-105 relative group"
                >
                  Menus
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </Link>
                <Link
                  to="/restaurant-owner/orders"
                  className="text-foreground hover:text-primary font-medium transition-all duration-300 hover:scale-105 relative group"
                >
                  Orders
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </Link>
                <Link
                  to="/restaurant-owner/settings"
                  className="text-foreground hover:text-primary font-medium transition-all duration-300 hover:scale-105 relative group"
                >
                  Settings
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                </Link>
              </>
            ) : (
              <>
                {!admin && (
                  <Link
                    to="/profile"
                    className="text-foreground hover:text-primary font-medium transition-all duration-300 hover:scale-105 relative group"
                  >
                    Profile
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                  </Link>
                )}
                {!admin && (
                  <Link
                    to="/order/history"
                    className="text-foreground hover:text-primary font-medium transition-all duration-300 hover:scale-105 relative group"
                  >
                    Orders
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                  </Link>
                )}
                {admin && (
                  <Link
                    to="/admin/dashboard"
                    className="text-foreground hover:text-primary font-medium transition-all duration-300 hover:scale-105 relative group"
                  >
                    Dashboard
                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
                  </Link>
                )}
              </>
            )}
          </div>

          {/* Right Controls */}
          <div className="hidden sm:flex items-center gap-4">
            {/* Theme Toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="relative rounded-full border border-border bg-background hover:bg-accent hover:text-accent-foreground transition-all duration-300 hover:scale-110 shadow-md"
                  aria-label="Toggle theme"
                >
                  <Sun className="h-5 w-5 text-orange-600 dark:text-orange-400 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-5 w-5 text-orange-600 dark:text-orange-400 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-popover text-popover-foreground border border-border shadow-xl rounded-xl"
              >
                <DropdownMenuItem
                  onClick={() => setTheme("light")}
                  className="flex items-center gap-3 px-4 py-3 text-foreground hover:bg-accent hover:text-accent-foreground transition-all duration-300 cursor-pointer rounded-lg m-1"
                >
                  <Sun className="h-4 w-4" />
                  <span className="font-medium">Light Mode</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setTheme("dark")}
                  className="flex items-center gap-3 px-4 py-3 text-foreground hover:bg-accent hover:text-accent-foreground transition-all duration-300 cursor-pointer rounded-lg m-1"
                >
                  <Moon className="h-4 w-4" />
                  <span className="font-medium">Dark Mode</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Cart */}
            {!isRestaurantOwner && (
              <Link
                to="/cart"
                className="relative group hover:scale-110 transition-transform duration-300"
              >
                <ShoppingCart className="h-6 w-6 text-foreground group-hover:text-primary transition-colors duration-300" />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center border-2 border-background shadow-lg animate-pulse font-bold">
                    {cart.length}
                  </span>
                )}
              </Link>
            )}

            {/* Avatar */}
            <div className="h-9 w-9 rounded-full border border-border flex items-center justify-center overflow-hidden hover:border-primary transition-all duration-300 hover:scale-110 shadow-md">
              <Avatar>
                <AvatarImage src={user?.profilePicture} alt="avatar photo" />
                <AvatarFallback className="bg-muted text-foreground font-semibold">
                  U
                </AvatarFallback>
              </Avatar>
            </div>

            {/* Logout Button */}
            {loading ? (
              <Button
                className="bg-muted hover:bg-muted/80 text-muted-foreground"
                disabled
              >
                <Loader2 className="animate-spin" /> Loading
              </Button>
            ) : (
              <Button onClick={logout} className="btn-primary">
                Logout
              </Button>
            )}
          </div>
          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <MobileNavbar />
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

// MobileNavbar Component
const MobileNavbar = () => {
  const { user, logout, loading } = useUserStore();
  const isRestaurantOwner = user?.role === "restaurant_owner";
  const { setTheme } = useThemeStore();
  const { cart } = useCartStore();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          className="border border-border text-foreground hover:bg-accent hover:text-accent-foreground"
        >
          <Menu size={"18"} />
        </Button>
      </SheetTrigger>
      <SheetContent className="pt-8 flex flex-col bg-background border-l border-border">
        <SheetHeader className="flex flex-row item-center justify-between">
          <SheetTitle className="font-bold text-xl text-gradient-orange flex items-center gap-2">
            🍽️ Patel Eats
          </SheetTitle>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="relative border border-border bg-background hover:bg-accent hover:text-accent-foreground"
                variant="outline"
                size="icon"
              >
                <Sun className="h-[1.2rem] w-[1.2rem] text-orange-600 dark:text-orange-400 dark:hidden" />
                <Moon className="h-[1.2rem] w-[1.2rem] text-orange-600 dark:text-orange-400 hidden dark:block" />
                <span className="sr-only">Toggle theme</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="bg-popover text-popover-foreground border border-border"
            >
              <DropdownMenuItem
                onClick={() => setTheme("light")}
                className="text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <Sun className="h-4 w-4 mr-2" /> Light
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setTheme("dark")}
                className="text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <Moon className="h-4 w-4 mr-2" /> Dark
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SheetHeader>
        <Separator />
        <SheetDescription className="text-foreground pl-2 flex flex-col gap-2">
          {isRestaurantOwner ? (
            <>
              <Link
                to="/restaurant-owner/dashboard"
                className="flex items-center gap-4 hover:bg-orange-50 dark:hover:bg-orange-900 p-3 rounded-lg cursor-pointer hover:text-orange-600 dark:hover:text-orange-400 font-medium transition-all duration-300 text-foreground"
              >
                <Square className="h-6 w-6" />
                <span>Dashboard</span>
              </Link>
              <Link
                to="/restaurant-owner/menus"
                className="flex items-center gap-4 hover:bg-orange-50 dark:hover:bg-orange-900 p-3 rounded-lg cursor-pointer hover:text-orange-600 dark:hover:text-orange-400 font-medium transition-all duration-300 text-foreground"
              >
                <Utensils className="h-6 w-6" />
                <span>Menus</span>
              </Link>
              <Link
                to="/restaurant-owner/orders"
                className="flex items-center gap-4 hover:bg-orange-50 dark:hover:bg-orange-900 p-3 rounded-lg cursor-pointer hover:text-orange-600 dark:hover:text-orange-400 font-medium transition-all duration-300 text-foreground"
              >
                <ShoppingBag className="h-6 w-6" />
                <span>Orders</span>
              </Link>
              <Link
                to="/restaurant-owner/settings"
                className="flex items-center gap-4 hover:bg-orange-50 dark:hover:bg-orange-900 p-3 rounded-lg cursor-pointer hover:text-orange-600 dark:hover:text-orange-400 font-medium transition-all duration-300 text-foreground"
              >
                <Settings className="h-6 w-6" />
                <span>Settings</span>
              </Link>
            </>
          ) : (
            <>
              {!user?.admin && (
                <Link
                  to="/"
                  className="flex items-center gap-4 hover:bg-orange-50 dark:hover:bg-orange-900 p-3 rounded-lg cursor-pointer hover:text-orange-600 dark:hover:text-orange-400 font-medium transition-all duration-300 text-foreground"
                >
                  <Square className="h-6 w-6" />
                  <span>Home</span>
                </Link>
              )}
              <Link
                to="/profile"
                className="flex items-center gap-4 hover:bg-orange-50 dark:hover:bg-orange-900 p-3 rounded-lg cursor-pointer hover:text-orange-600 dark:hover:text-orange-400 font-medium transition-all duration-300 text-foreground"
              >
                <User className="h-6 w-6" />
                <span>Profile</span>
              </Link>
              {!user?.admin && (
                <Link
                  to="/order/history"
                  className="flex items-center gap-4 hover:bg-orange-50 dark:hover:bg-orange-900 p-3 rounded-lg cursor-pointer hover:text-orange-600 dark:hover:text-orange-400 font-medium transition-all duration-300 text-foreground"
                >
                  <HandPlatter className="h-6 w-6" />
                  <span>Orders</span>
                </Link>
              )}
              <Link
                to="/cart"
                className="flex items-center gap-4 hover:bg-orange-50 dark:hover:bg-orange-900 p-3 rounded-lg cursor-pointer hover:text-orange-600 dark:hover:text-orange-400 font-medium transition-all duration-300 text-foreground"
              >
                <ShoppingCart className="h-6 w-6" />
                <span>Cart ({cart.length})</span>
              </Link>
              {user?.admin && (
                <Link
                  to="/admin/dashboard"
                  className="flex items-center gap-4 hover:bg-orange-50 dark:hover:bg-orange-900 p-3 rounded-lg cursor-pointer hover:text-orange-600 dark:hover:text-orange-400 font-medium transition-all duration-300 text-foreground"
                >
                  <Square className="h-6 w-6" />
                  <span>Dashboard</span>
                </Link>
              )}
            </>
          )}
        </SheetDescription>
        <SheetFooter>
          {user && (
            <>
              <div className="flex flex-row items-center gap-2">
                <Avatar className="h-7 w-7 bg-muted rounded-full text-center border border-border">
                  <AvatarImage src={user?.profilePicture} alt="avatar photo" />
                  <AvatarFallback className="text-foreground font-semibold">
                    AP
                  </AvatarFallback>
                </Avatar>
                <div className="font-bold text-foreground">
                  {user?.fullname}
                </div>
              </div>
              {loading ? (
                <Button
                  className="bg-muted hover:bg-muted/80 text-muted-foreground"
                  disabled
                >
                  <Loader2 className="animate-spin" /> Loading
                </Button>
              ) : (
                <Button onClick={logout} className="btn-primary">
                  Logout
                </Button>
              )}
            </>
          )}
          <SheetClose asChild>
            <Button
              className="bg-background hover:bg-accent hover:text-accent-foreground border border-border"
              variant="outline"
            >
              Close
            </Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
