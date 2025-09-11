import { useEffect, useState } from "react";
import { Input } from "./ui/input";
import { Search, MapPin, Clock, Star } from "lucide-react";
import { Button } from "./ui/button";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useRestaurantStore } from "@/store/useRestaurantStore";
import type { Restaurant } from "@/types/restaurantType";
import { Card, CardContent, CardFooter } from "./ui/card";

const HereSection = () => {
  const [searchText, setSearchText] = useState<string>("");
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const navigate = useNavigate();
  const { loading, searchedRestaurant, searchRestaurant } =
    useRestaurantStore();

  // Load a small set of featured restaurants on mount
  useEffect(() => {
    // Use a generic term to get a diverse set from backend
    searchRestaurant("trending", "", []);
  }, [searchRestaurant]);

  // Debounced fetch when typing to support menu-name suggestions
  useEffect(() => {
    if (!searchText || searchText.trim().length < 2) {
      setShowSuggestions(false);
      return;
    }
    setShowSuggestions(true);
    const id = setTimeout(() => {
      // Query restaurants; we'll filter menus on client for suggestions
      searchRestaurant(searchText.trim(), "", []);
    }, 250);
    return () => clearTimeout(id);
  }, [searchText, searchRestaurant]);

  const categories = [
    { name: "🍕 Pizza", count: "120+ restaurants" },
    { name: "🍔 Burgers", count: "85+ restaurants" },
    { name: "🍜 Asian", count: "95+ restaurants" },
    { name: "🥗 Healthy", count: "60+ restaurants" },
    { name: "🍰 Desserts", count: "45+ restaurants" },
    { name: "☕ Coffee", count: "70+ restaurants" },
  ];

  const features = [
    { icon: <Clock className="w-5 h-5" />, text: "30 min delivery" },
    { icon: <MapPin className="w-5 h-5" />, text: "Track your order" },
    { icon: <Star className="w-5 h-5" />, text: "Top rated food" },
  ];

  return (
    <div className="min-h-screen gradient-warm text-foreground">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          {/* Left Content */}
          <motion.div
            className="flex-1 space-y-8"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="space-y-6">
              <motion.h1
                className="text-5xl lg:text-7xl font-bold leading-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <span className="text-gradient-orange">Delicious Food</span>
                <br />
                <span className="text-foreground">Delivered to</span>
                <br />
                <span className="text-gradient-yellow">Your Door! 🚀</span>
              </motion.h1>

              <motion.p
                className="text-xl text-muted-foreground leading-relaxed max-w-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                Discover amazing restaurants near you and get your favorite
                meals delivered fresh and fast. From local favorites to trending
                cuisines! 🍽️
              </motion.p>

              {/* Features */}
              <motion.div
                className="flex flex-wrap gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                {features.map((feature, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 bg-popover/80 px-4 py-2 rounded-full shadow-sm border border-border"
                  >
                    <div className="text-primary">{feature.icon}</div>
                    <span className="text-sm font-medium text-foreground">
                      {feature.text}
                    </span>
                  </div>
                ))}
              </motion.div>

              {/* Featured Menus from different restaurants */}
              <motion.div
                className="max-w-7xl mx-auto px-4 py-8"
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <div className="text-center mb-8">
                  <h2 className="text-4xl font-bold text-gradient-orange mb-2">
                    Featured Menus ✨
                  </h2>
                  <p className="text-xl text-muted-foreground">
                    Popular picks from different restaurants
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* this is a loading thing (scalten) */}
                  {/* {loading && (
                    <>
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          className="bg-card border border-border rounded-2xl shadow p-4 animate-pulse"
                        >
                          <div className="h-40 bg-muted rounded-xl mb-4" />
                          <div className="h-6 bg-muted rounded w-2/3 mb-2" />
                          <div className="h-4 bg-muted rounded w-1/2" />
                        </div>
                      ))}
                    </>
                  )} */}

                  {/* when we are searching the card will be appear */}
                  {/* {!loading && searchedRestaurant?.data?.length
                    ? searchedRestaurant.data
                        .slice(0, 6)
                        .map((restaurant: Restaurant) => {
                          const featured = restaurant.menus?.[0];
                          return (
                            <Card
                              key={restaurant._id}
                              className="bg-card text-foreground border border-border rounded-2xl overflow-hidden shadow"
                            >
                              <div className="relative">
                                <img
                                  src={featured?.image || restaurant.imageUrl}
                                  alt={
                                    featured?.name || restaurant.restaurantName
                                  }
                                  className="w-full h-44 object-cover"
                                />
                                <div className="absolute top-2 left-2 bg-popover/80 rounded-lg px-3 py-1 border border-border">
                                  <span className="text-xs font-semibold text-popover-foreground">
                                    {restaurant.city}
                                  </span>
                                </div>
                              </div>
                              <CardContent className="p-4">
                                <h3 className="text-lg font-semibold text-foreground">
                                  {featured?.name || restaurant.restaurantName}
                                </h3>
                                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                                  {featured?.description ||
                                    `${restaurant.cuisines
                                      ?.slice(0, 3)
                                      .join(", ")}`}
                                </p>
                                {featured?.price !== undefined && (
                                  <p className="mt-2 font-bold text-gradient-orange">
                                    ₹{featured.price}
                                  </p>
                                )}
                              </CardContent>
                              <CardFooter className="p-4 border-t border-border flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">
                                  {restaurant.restaurantName}
                                </span>
                                <Link to={`/restaurant/${restaurant._id}`}>
                                  <Button size="sm">View Menu</Button>
                                </Link>
                              </CardFooter>
                            </Card>
                          );
                        })
                    : !loading && (
                        <div className="col-span-full text-center text-muted-foreground">
                          No featured items available right now.
                        </div>
                      )} */}
                </div>
              </motion.div>
            </div>

            {/* Search Bar */}
            <motion.div
              className="relative max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
            >
              <div className="relative flex items-center gap-3 p-2 bg-card rounded-2xl shadow-lg border border-border">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input
                    type="text"
                    value={searchText}
                    placeholder="Search restaurants, cuisines, or menu items..."
                    onChange={(e) => setSearchText(e.target.value)}
                    className="pl-12 pr-4 py-4 text-lg border-0 focus:ring-0 bg-transparent placeholder:text-muted-foreground"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && searchText) {
                        setShowSuggestions(false);
                        navigate(`/search/${searchText}`);
                      }
                    }}
                    onFocus={() => {
                      if (searchText.trim().length >= 2)
                        setShowSuggestions(true);
                    }}
                    onBlur={() =>
                      setTimeout(() => setShowSuggestions(false), 150)
                    }
                  />

                  {/* this is searching suggestions */}
                  {/* {showSuggestions && (
                    <div className="absolute left-0 right-0 mt-2 z-20 bg-popover/80 backdrop-blur-sm border border-border rounded-xl shadow-lg overflow-hidden">
                      <div className="max-h-72 overflow-auto">
                        {(() => {
                          const data = searchedRestaurant?.data ?? [];
                          const suggestions = data
                            .flatMap((r) =>
                              (r.menus ?? []).map((m) => ({ r, m }))
                            )
                            .filter(({ m }) =>
                              (m?.name ?? "")
                                .toLowerCase()
                                .includes(searchText.toLowerCase())
                            )
                            .slice(0, 8);
                          if (loading) {
                            return (
                              <div className="px-4 py-3 text-sm text-muted-foreground">
                                Searching…
                              </div>
                            );
                          }
                          if (suggestions.length === 0 && data.length > 0) {
                            return (
                              <div className="px-4 py-3 text-sm text-muted-foreground">
                                No matching menu items
                              </div>
                            );
                          }
                          return suggestions.map(({ r, m }) => (
                            <button
                              key={m._id}
                              className="w-full text-left px-4 py-3 hover:bg-accent flex items-center gap-3 text-foreground"
                              onMouseDown={() => {
                                setSearchText(m.name ?? "");
                                setShowSuggestions(false);
                                navigate(`/restaurant/${r._id}`);
                              }}
                            >
                              <span className="text-sm font-medium">
                                {m.name ?? "Unnamed item"}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                · {r.restaurantName}
                              </span>
                            </button>
                          ));
                        })()}
                      </div>
                      <div className="border-t border-border">
                        <button
                          className="w-full px-4 py-3 text-left text-sm text-primary hover:bg-accent"
                          onMouseDown={() => {
                            setShowSuggestions(false);
                            navigate(`/search/${searchText}`);
                          }}
                        >
                          Search “{searchText}” across restaurants
                        </button>
                      </div>
                    </div>
                  )} */}
                </div>
                <Button
                  onClick={() =>
                    searchText && navigate(`/search/${searchText}`)
                  }
                  className="btn-primary px-8 py-4 text-lg"
                  disabled={!searchText.trim()}
                >
                  Search 🔍
                </Button>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Image */}
          <motion.div
            className="flex-1 relative"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className="relative">
              <div className="absolute inset-0 gradient-orange-yellow rounded-3xl blur-2xl opacity-20 animate-pulse-slow"></div>
              <img
                src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5OjcBCgoKDQwNGg8PGjclHyU3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3N//AABEIAJQA0AMBEQACEQEDEQH/xAAcAAACAgMBAQAAAAAAAAAAAAAFBgQHAAEDAgj/xABEEAABAwMCBAMGAgYIBAcAAAABAgMEAAUREiEGEzFBIlFhBxQycYGRQsEjM1JyobEIFRYkQ5LR8GJz4fElNFOCosLS/8QAGgEAAgMBAQAAAAAAAAAAAAAAAgMAAQQFBv/EADIRAAICAQQABAQFBAIDAAAAAAECAAMRBBIhMRMiQVEFFDJhcYGRofCxwdHhI0IVM/H/2gAMAwEAAhEDEQA/AKOqSTKkkypJNhKlZ0pJx1wKkk3oV+yftVZkxPOKuSZUkmVJJlSSZUkmVJJlSSZUkmVJJvFSSEo9gu0qI3JjwHnGXCQhQHxY8qzvqqa3KM2CI5NNa67lXImn+H7zGAL1rmJBGc8lRH3FWuppbpx+so02DtTB7ja21FLiFIUOyhg08HPUWQR3NYNSVO8CHIny2okRsuPvKCEIHUmqJwMywCxwJZ1ktTPCsUpWnXd17OLA+Afsp/M1issLnA6nRqpFYye5uRMAnRROVqJJKk57DcfTNCojGnQvpXHSE9VklVHFmQXowWnB7mpmBtkJ5hCCRVysSItOrwoA286uUYlVrmKZUkm0jKsVJI18NyI7Dao62ApCt1LxuaveAMSYJhl6AzJwITIBPmKQ7KI1UM6RuG1lYL7KFDvtS/EEPYYUufDtmEDSxFSHsb4FNZgw8pgbSDyIKt/C8GYwuMY3LcV/iY3FHWcjBguuOROsj2TSVNa4crKvJQpwQGKJxEO+2aXY56oc9GlwDUCOih50LLtMsHMHUMuZUkmVJJlSSOns44Id4smPOOuFuDFKeaU/EsnolP23NZ9Rf4S8DJjakDHnqXcm2woCIkePH0KYGhpsDKED1rz1iAea0eY9+v5zrVu20hfpgviBqAw2oy3lMuLOpI1lII88flSVVAcgZP7TVQ1rcKMiLj984ckMiLIYkSClOkLDCVZA6DCsVpqqsQ5PH5zQ+htb2/OL7/CNrvqVqsriYz34WnspPrkAY+1dGrVWIcMciczU6AVfUMfcQ5wXbLfwxHVLchrXckgoUuRgZV0/R+nrTjqA/RiEoVePWdLy83JnGQlSUgJ3J7HuBQhgZrxlYrz4zsmS5IYSsn4cA5x/0qwCBFNjqc0++R2xrjuFPYgZq4sicmJkmTIDLaSkk7kjpVgQMxlatDaI+t0ErP4lHc1M4lYzB70FCVeWTVhpCsrCts50ypJOjLnKXqxnbpVEZliMNjnjnYLQ0Y8qS2RHLzHKFcYhT4VhKvKlGOAPpJ3vqfCQsDNDLxPKpyAdzmgNyr3CFRPIhjhwJlOLdCQWxsTR16urPcXZS2I4Jbdtttfn4LiEIKgj5DNdGtgwyDMT8T51414nd4quwmuNBpCEaEI74671TNukAxF6hlzKkkypJO8Rj3iUyxqKeYtKdWM4yeuKFm2qW9odaF2Cj1lv2N5+yMLi2DnMxk5USNy6s7ZPmcDpXm9TebW3McfnPYD4bpqKcNyY/QPfjAD01Q940glpBI+/rXMtYA8Hken+ZyvJvwBx7ysry1KlTpP9aJXHmuK1NqeV4SPIE9BXXpXYBt69Z6CtkSoeHyPtI1k4dnSVqMdSVOE6Q4pKgnP7I9aK29SQuIDEUDdY2fXEsSw8Mt2oNh8rcdUn9aobZPljcVncP4mW6M5Gq1h1A46ElP2ViUtYeUlxlohQSR1+VZhTYHOG4Ezi7CjA5MF3PhxuWpClsobZUNKOWd8DpkCnbrU+jiWlgHB5i5drGi1PCSlt1UZA8SkkhSfPbv8AKtWn1bZ2WdwmrDLuSTbg/BNsQuOdYUjPMVt9COxroDmZjFq1pKXi4Anr5CjzAhiTIKW9yTtsBQZlxbut/jQyEukuOf8App6/WmJWzRdlqLK+rbOfMqSTYqSQrZ1n9Wkbq2z5UpxGp1GZqygaVMuYcI3yaQZqSwDgyR7l7mpLr7pWv8KQdjSXcLHL5+pKEtaQOZHwg96QLkJwYez2MsnglEJ6zqbSAFqJJ9a6VNdbpgic+17FaNs1pA4blNH4AwofLY1pRAmFEzOc8z48VsogHIBwKo9yDqaqpcypJMqSSw+BOGG4zCOI76C3DSP7q0D431eeOwH8a5nxDUDHgqeTOx8K09jWblHP9Pv/AIjHNvi1uNIjw1BIB0JHUYPTauLVpOy55npRpgfrMK2fjdaXxFnRQhCASp5J6Y7VDpEqTegyZj1Pw8cshjVFah8Q2lxcyGlxjUVt80Zz3yPKjpV2rbnBH8xOW7Pp7QEbkxFvnEXNSqDby5BgsZbQpghLivM4G4Bx86dSrrtycn7zrV6QMu+3ljzB9gYenOPe53N9mayjWyVLOdu2538vmRWognuSwoigFRj14jTwXf3JqlxLk4TLT8ZVhIzkjp54rJ4QRuOjMeu0wrAZBxGWZNjNhSF4JGAntiowB4xOcM9xYvl8hc2OwAt1jnoU9g/GQfhAPnVrSfQdQlYjJz3A/FkZRuzq44QltWOc2g7aj1UPuAflXQrOF5gLmAbhLhWhZS64lC09R1P2pgRm6i2dV7i5c+LHHEFEFJQT/iK6/Qdq0V0AfVM9l+eFiwpSlKKlEkk5JPetEzTzUkmVJJlSSE7KoCQncUto1Y1rkLSW2m1aSo9axXOQOJpqUHme3lLbfZLzmtI/hWLJcGbExjiEZctgxikKySNhWRK23SwpzGLgl6QyplRVltRAxW7Ta0reK4m+tWUyyr+6WuFJ6x193X/KvQDucgifINKhTKkkypJCnDVpVe79AtiVFHvL6UKUOqU9yPkAaFjtBMsDMuT2hWm4Jnxo1tgkwWGkIYQjokDbTiuA1ieMxfgz13wq6qvT4J59YEgwroJR5DDiCEFKlKSQG0Y8Q3qnsCqWnQaynZ5z/wDY1cPcGpjx35lwKn0vpBZSDsR5mgbc1QYjH4Tl6v4kbHCV8e8Zo7YiMvtqQtttxvAAGEpGPt9qxpZ4RYOCN0wMd+0jnBlL3ltMO5yEK/XpPVWcEY6j57YrqUHdWJ6H5gEbhB8Z/kyBIIHNC88od/pT2UldszmwBtxhKHJTBlSZkhzlhtoKXuDyyVDTsOuTShW9igKJz9VrEIILRz4iuKbZwAzfwouSZcdr3cKHRSx1Iz2BJrTVpRvw041l57WVAzxNcm5BeU6lxZPVaBt8vKtZ09fQ4i11Ng7nR/i67PHKXktHzQn/AFzUGnrEo6lz1Ash5yQ6p15anHFHKlKOSTT/AMInk9zlUlTKkkypJMqSTKkknW0APpUaUxjVjXhC2k6iQc7Gsl+AJoqJhGFFjrGp50Kz2JpCKpjS7DqSBHhJc0kdemTQnaDiGGfGY2cGwWg8F87UBulOafpdPUbN3rFX2sFxiO3Fa9HBtxOcYjL/AJGuwO5zMz5LpMOZUknpPnUkl2+zbhiPws6Z10bU9dHG06UpyBGQoZPpq6ZJ6du9cjW6wDNftOnRoWasW57lsJWhQS4rScp8JG+aRlchzjJEUQRxBchKX5/LSlKgoZWtW4Ukdqy7QbyCO/WaVYrXmak3aLBBbdVlIGBvsOlafEX6MRfhs3PrF+7X56RJfbaWnloVp0jpjagtVrWxGogTkytuK75aEXJ9CHPeC1nwpGMrG2MjtnNa9PpLPTgS31oRcZyYlSr3IeBQyEx2z1DY3V81dTXQTTovfJmC3V22euBJdgt068xZ0WAw88644wFFCSrAyrdR8s460+Zcx39t7jsA2KxMutiBHhJKGU/FqT4QVemBt9aFcHzSzKqO5opUJWGxT79M92tzWtYGVE7BP1qYhpWzniMrvsw4gbOkJZUvGQkqxmqJxNK6N2XcCIp3O1zbVKMW4RnI7w2KVj+R71czNWynBEiYqQJqpJMqSTKkkmw8BacnFKYRo6jNGcQWhryQD23pNqBhGIcQpHhLeIW0y8fQINIGmz1G+LjgwqzZpLuFORndPnir+Tl+PGXh6LBiI1AuJeB8+laqdLWhzE2WMwxCXtAuTjXA04NqB1NKGfpVWas13LWB3FCoFSZ82Voi5lSSFOGYap15jshOpIWFrBTkYBz07+X1pGot8KstNei0w1NwrPXr+E+ieGLNIUFXG6FZXJyrBVjCSe475rhJXvG4+s7fxDVoCKqelhudLTFbLfhGU4GNsGhdxWu0/hOYg3HMAzrl7nE0suJU7rAUlsZUAe5+mT9KTpmdn2KI1hjluIH4tdas6rama7lc+YhgNJP4CfET6DIrrV6PfkmZjqds7+15uJw7wDIRBb5T02Q1HLg+I7FR3/dQR9a20VIucTNZazdz54KsknzrTEzzUklx/wBHRP8Aeb8ojw8tgZx31KpdhIEJe4ve1xMm6+0C46EHlR0tsoJ7YQCf4k0HirWMGbdP8O1GpG5Bx7xP/qd8n9YgfM0PzK+01H4LeP8AsJbnsShGCmezNbQlT2FIWFAjp0qJqUezaDBbR26ejLDnMYOMLhEj3uDLkzyh9hGOUjfBSdsj13qXWKrgkzbodJdbWyovB9YAvV2tN/sM6PcGfepajmMtKdKkk+vpSjrqxnM2WfBLGKg/T6yszBYZOkM7jrq60Itducy/kNPVxs/WNcf2MXdf6+4RW/QAmulieNzC0b2KMj/zV4Wf+U2B/PNTbJmFI3sesDQHPkynj/xLA/lirwJIZiezzhqJgohJUR3Uc5qYEvMLMcO2lkfoYTSR8qmBJmSkQWWxhtpCR6CpKnlcZPTtUlwFf2lxoTy4ekOgah60DcDiEvcSb3fn7rwdLjFsc4JIIHlWesBm3HuMdSBKjrREzY3NSSXT7MOD40XhJ2/Txply945Vty2xkAjzzgn5YrlfE1FibSep0NBa1beX1loQpRky4rZU22nka1t98dvoKXSxtdQeOOpLVCKzfeJV/wCIISrXe7sw61LRbtLSEIXlClqJ2JHXtnHnQV/Dzc2bOB6e8s6gVrhOT6yXwVNbVw3OujS2XVXFxpLSQMBK+WhBGO3j1nFdepEqO1RgCYXdrOWOYj+090/2/slsKy4GVRiCTunJAI/+Oc+tGuCCYJjB/SLfKbLZ42R45K3CP3U4/wDsaCv1ltKH702DGvhLgG8cUP6IYZaRjUVvLxgfKoOZZGBmXb7MODzwnEnRnpLcl9yQOYtoYCcJHhP+YmlXcDENVI5MXOILVDu0a63hlRVJEpwLHYYVgbfSuZbyS/sZ7LRXvSK6COCJWs3CFEA9KOvmaNUwHMjwZspqUhDEhxsE/hVimui7c4nMpdnuFZ6MnTZjy5BBUtx1R3JOSaSibuTOnqNT4B2VyNIM+MA4tKsdcim7EPE5/wA9eOczk7cFvoHNAyO561a0hTxLfXtYPMJ9F849s/OulPI4nRt0k7kVeZWJ011JMTObjvUkxNqeSkZNTMk4rmIQKrMmJDfuCRnBxQloQEA3m6IShQUsZKTtSy8MACVQ/clMNTAknCwU4rPUTujrPpigUkHBBzWyZMTpGYckPtMNJJW6sISAOpJwKmZJ9ZIsLbVviwVLxHhspRueoSn/AL1ybKfGsOZsrt8NeIoXNV0nv8WsWYFZARbowBGVOqTl0k9glJSMetaqdPXSfF9Yqy57BsPQga38AzWfZsbRMWIkmTO58gnxaUp6Y/yj71oL+aLC54jdYLbBi2u1WeGVBLDgcyR8RGTk0IYEE+sIoRzK648jOSfbZb28E6n4uPDtgEEgUafRAbuTf6Rz3/iNla8mnVEf+4CokjSmqODDdsuMiMlDrEp6OpI06mnCjb6UpiRnE0LtIGZ9G8EMLs/AENyUV85UdyY8V51ZUSvf1AIH0oDywBlHBPEpFHF85mFPYQhCUzDqVlO6flSRSnQ9Z0jrLcqW/wCsWXJ6yo53+dMFIEjfE7G+oTiiYpL6HMfCaM15XEVXrilof2khVxzJS8jPhNCtWBiaL9etr7xCw4hjvRlsyEEZHUUk0PnIiPmhnIgdxUfUdL5xjbwGtIUxbagGfRXvIIISaMtMm2eUSwFYKwPrVbpNs6LuTSE7qB+VXvk2Qa9fmkE4NDvl7JEd4hSroofepuk2wbJ4kQgnUofer3YlbIGmcVF10tsZV22pD3EdQC+DtUZMGXdu4zFNLMeRzsBSW9B8aT0xWPxgT5+op1uZtpUgyJMjR/d3Vqb5EhpOFtLGDn5Uw3jcAo4lNayjY3cLcJWuzXezuRJSUe+Eq0rHWurSqumPWINpQ5zJfs94RD/G7JeRliAsvqJTspSfgH3wfpWZvKxE3qdygy75+Qxukq1OJCsfs5yfvjH1pScEmWftINnQ3bYIZeSlp8FTrpG2XHPGvB+Zx9KY7qMj2kVCcEes48SOtpsbhUrSVI2B69KWxwsZWMtI9pbaU7bUoOcMKWcden/WrU8S26MI3CwWy5XaBdH0f3uCvmNkdehBz5itLHFYmUDzSsfbZCEy8W5Shq0RVAf5qzq+BHbcytFWVGfhovEMnhyRbrAZNwiQkJKue+hBAHUFQz/DNTfzLxgS/faK97nwFei2dOmKWkkbbEhH51VZyxJg4nzO4tJRg5JogI1jmRF0wRZnMVcrubyBVYkJGJrUKmJMibBFTEIGXCOIS6nLCHXd8eBJIJrI1qp9RxHhCehNwXrlOloZbjuIK/xOjSkDzOaS2spX/tDGnsIzt4khNpv0lboUphhCOilLPiz5bUg/EqsDGSfaGdKwbElcO2WH7y85epsaQgJ8DaF7DzJpV3xANhUBH3jPk7EPmHMIp/s/KWpllEd1tr4sNAZ9c1z2u1VZGXODNraN1Ubk5mjarDPQl5rh8KKBspWySPXfettmuCJhc57mNtN5vPNRLHZ4occiWpptxWQAUBe/Ssya24NkjdHUUojccQJcY3ElvlMyW1OusNthOEK6IBOBp7Yz2oleu9cWdj+k7S3aVgRgf7ha2QbbeVyHnLKwqQ05h8O58RI1ZJ77Gms1igAH95wr9NTvLH1+0AXu23uI+7JhQGYcRCsN+5gDbsfM0Veorzu3c/iZ09INIE8PGfyj77MbbMhWUyLo4oy5zhdAX8SGwNgfrv8AUV1KlUDcPWcX4jdvt2L9KxvWsc5KFJGlI1En+f8AA0dbHP2mAjjjuV+q8tXG6pbTKRLXLWQlLeTyUg9/vXIIutt3H1nZFQrqwBjH7yRx8tUhbLA1pa0bLQsY1dxW3UWN2vUxaZRg57mvZ8487LdUsZQ1GCG1Z65UP/zQ6e8up4lalAgGIWsTsmTxLfVu593YKGGs9yfEr8vvW6xjtImXA4i97XGktR7bO0aklSmDjqCfEPpsaWoJTMg7lbCRzPhZV9qhBEMRv9l9uXK4hTOWyUMxQcEpzlZScD02yc/Lzo6lySYFhwMRv9rCVf2AuKEk5WthO3/NR+QokwEJMi8uBPnp+A4CdwRS1uEe1RkF6OsHGKcHEXsMjKTppgMWRieDRQDNhOarMsKTPWnFTMPGJf1kvsmSlSHIUcZOMNSUAIHTYYrziNRSMEH8x/mehto8PHP9Z3iwlhTjypyER8+GM8oOY+XTH3rKy1OM1rCs1AZQCvm9+oVacafazzWsqTkFwAbVlVLGU4YY/QiZGADYAkG92KLxAgMchhLo2S8VFKhv0GB0NbtMxU4qPJjVtNQ3OTiK5XFsC1W1yA024heFqVl3WP2gcdNqtlusYtuzOtTWtgDK8NxnmpBZk86W3qIbbS22SnAHXT5dd6HFgTzTm6usK+PU+v8AabuXFUS3S1xQpvUU4UoeE68jGcA+ud/Kj8NrVJxjjjgSV6Asm8n9ZCf4iuLbam4ciE6rqtotqUCP38+VDTWtI2nOI86St+Sp/GT7Tcgq1yoDMd8XRolT0dBAOe2T3GMYpWopbIVvpPX+xMqoPE3MRiArFBv16vsZmWmQ3EU4S8VqUNCEnJ26en1roUabTk7VH7TbrLaaKSyAZ9PzlwshPNU4FeEgIbSOiUj/AH/AV1GwATPKZ5xBnE0/3bh+6yW1+JuI4EehxirrO9S2YdfFqg+8o7h6TOjzW5jjyipOyW85x3+lc2wLjbWJ3tTqfEHmMOX/AIhjOx0uS1htz9hKtSz9KtdNunM8QL1Hn2YMKTZvf3GVtCSNSErG+kE4P5/Wt6UCtPzmO2ze2I2IS02XQ0kBTi9S/U4A/IUq+wEnEpF94M4qta7rZlssp1OpcSttJ6ZGR+dNTmvA7lZw3MUTwNdUSQ0ltlST/ipVhA/P+FC1NmcQxamMx2sNnZs0JmM0tLjmVqccAxk7ZA9On2rTWFFRAMQzFmzI/GrAlcOPtHBGpBP0UKU+PlzDr/8AaJU0vhcv6hGUnJ6I75rn7uZ0d3EBTeF7nHSQqKTtTg+DzAyvpFiZaZzayFw3hjyTmtqWL7zPYJBXFebGVsOp+aDTQwPrEEYnhKFn4UKP0qZEsE+098lw9UEfOh3D3lnMtZrh+E/PHiVFa0+Fbb+oKI/iK8/drHSsHb3PSm1wMk5jP/VsZhtZR4yhPh6HeuWpLnLHiJa92IzAc1N9nW98uLiW9mOrICFq5hPbVpB29K6NdVFaggbv595qqatWwoOT1n/cgxL5fWVx0m4Q3w2NaS5kKP1IBPzphSpTvVSIxqK7CeP0/wAQ7BMa8KxdLc24rVqUsO6yVHqSM7fSkWWMvIaZraWpGUYxhjIZjuKUuapDISCtOjHhT2+9VoylrlXbiZXLOOF8394jXdqxzOey4+zElOL8DiN2z3zgbD/vWqnxFJ9ROiX1AAAGRjr1kKDYZrEoJgT2JUJxQQXWngEg4z4hTb2QrkjmSrVmvm0H9I2RbNeITwW25HaffcQguNuE5bAJ8R/0pDVnyj+Z7nNe9LSzj8Y2KeRb4Ko7UxlyepIClKc+AeX0rdpqlqXznn1mBybG3BeJKantMw1K5oXhGlrB3We9HqLhs4ihUwfkYgeUl672eZBaSsF5sjUtOBkjbP1pFOpWuspgmGayHD+0S1w4MR9m0TGWZMtTZDqm1qQjWfIgjAG4rOzuGLVdflOzp9ELNPvtkGFwzw1BvYbvQcYdQoAxlvZQ56k9celbatTYMhxnEx6rQKFFlB4MtWHe7etKWUPoChsnB8Kh5D5YqhqyK8N3MTaRh5hJfvTaAt5xaQj4grOxHnWTxOcmQIT5R3B7PFFufS482+A21jmhwFJT5HB7dTU+ZdGDAcRr6KxRtYcyPb+OrXdXTHZfcYWScB5GAodMg9K26i+w+VYtdE6rv28Q6zMBiko3QPCFg5yazJqGFRC9D+sW1fn5kR8qkocYWCWnklGoj4T2P3qqbrGO3HlMjKq+b1ETUvuNyVQ0IeakKGgKDWe/Y03BB4MaQSpyOIwm3yGrdHjrf98daWUurdSDnvkZrTkkYmAuc5XidI4DGoFln6IAFGgxKLMezO5koKcLZZUn9koBBpviekrmQJdi4fug0vwWWHT0dZQEkfMdDU21v3CFjKYlX3hSPbXgiQ0FNq3bcA2WP9azWVNWftNSWBxPDPEcdK0wXBDUlK8cyL4U4898Yri36NjypOJ3/BGN+efvGCLdITbgjw5YeccOA3jO3z3rH4NqjKg/fjEQaXcbmXAhdUll63qakMMhtzGU4CST55FEustFZUqCP59/7QNrJYGUnIiLf+HWH31um5pawkpabKQEo8hnOcVt0+pKLgpNa3uTBdsgQYkhpYuv98S7u20saSn5/lTLLmdSNnEfYzsv08R6bc1xS9HZacT8J5qiPntXJK7TwZiWzBw3H4Subza47941IfahBw+MlQ0Z7kdMZr0Glu3VgNzLtFh8ygyRbG4trTofvCUpU5qWIyC7qTtspfT7ZobybMhV/XiFXXqGwW/eGk2+Nd9Yt3EMkvK0+FZVqAT5ZApNbtWcsogX+IqlSuPvC/EdkRZoBnx3lrkuEa3HPh3H4sbgH0o02A+Yw6NS13/GFxj+cRLF+uDigiQ4ppbZyhxlYwPuab4NPYjgD6r37j/EYXuMLghhEeVHaW491Vkcw9Bkadh8v9aF/MpBx+PrKGmozuUkfb0i9xBLuDC9K7foJOzpSCVHzz/vt5VVKVso80FLmB8oJEjv2GdPksmTLQsvaShWvWrHTc9B8jTTetX0jMsq9q8nAEeeGbMnmakLiO8sFKVJcClD0xjNYyWKnfOfduU45EgXTi2YmDLhsMsh3mKaTjqhA277E1ddalgSOJsXRAYcHnviJ8GPOuMvkuImuslOSXNSxj6Z2z5Vt8qLhcflCVVBy4OfuYzWmHY7hOjRYIEecEhAdTkJUQnJKsHAO3386yk6gtjPB94dqClC/Y9pYFntS4kcFx0JGBqBG23fGcZ6bkUtKXK5Y495yb9QHOAP5+knrntJaWpt0Lx8QQob/lmmJYg5DfvM5rbOCIOsDjc27KTnC0JLr6diQrsCe5Ax9qLR1l7TYfSN1LbKdsMpTpeV3CySQa6CpgzkyFcGilKnGznzHp51CpU8QoPLhIGavuTM8c4oORU6l9zjxEsz+G57SXQ282yp1lZx4VgZ7+dPQhxhoOShyIjTuBdclbzE1lmItZ5QcR09PXFcFPiIIHlM9Ot5X6hzClq4CDGpTsxPNUPCpO2B6UNmpLnHUL5/HKjmTI3CaHWnIsmRKkEAuDlvFONvIbVaixm/4QDF2a1rMFhiLPEdijLU/JSH2MYCGnGykq+Rx1otLdYowZrxuwAc/hIVs4Uae/SXCS/GT+BLbfMUr6CtHzm9tijJg2Usn0xzsdjtUOLHktS15e8TSX1kZAOPh6fQisNxuPnswP0me9m3lCM49oM4rulxaeWzGiNcrJJkBAWVZ8h2FBTVVYcuefbqbNOoC5MUlM3yc8lttqQ9rOEp0AZrpVigcDuHba6/hJkP+sLY+DNhyUOJIydJG3lmlWeFZwrCCGNnBPEk8RXiVIaQhqVJWrA0sqSClKe2/c0VWnpUZ9YuslDhAPx9ZFtdruThafS8ELBC0ocAAP3NMyhJAhtaV+vPMeLfIuvOS4LZHUgJKcNtjJPmFb9/WsNh5/xEWrRs5bmR71wIu4aHxLkJlE63W3VhSCr5dRTK7zUNu3mZ/mix569IFk8GXZiStbLrbIABKUHah+cTGGQzUmrUgZMMwI1xiQm1R3YyZDWP02ltRT55pXzRBHl4lvZSzebkH05hdFujupQ9IZacmKOXHUNgklXc9qzLa5PBMW12PKPp9pAtr0uNHkM2t+Q8rWUqW/HI3B+XSml3QkFeD7fziM/4rMGzoSVbrfckNOPLYYjv6s6msFQSfLP8q0itGUgHDd8zDqLF3+U7hDSp0KJFQJskZ2yrmYKqWhO36SZlKsW44itfeIG9eYkZDJQhSUuH8ROwJ860rp1sQF1xiHuNZxnMl+yqeZV1mh46lOMjSs/iwd8V06FC/SOJg1LZ7jzJOlWe9NImSQnnBnSTkVUkGTU4b1pO6RuPSqIlxN4n4qaszZS2hTsrGQjGyR5qqgMmUWAiKm6XG7uLfuEh1SCDhCTpSgjpt3+tBaQOBEucmWCq92tTBDbgc0pKkhRzXHGmA4M9KbT3meIfF8z+qES5jCGWlvcttRBC1YGTj6VfywrbCc/eDlWGTDUXieK7FK4cppClAZWMBR+dEy3dA4ggIZHut4t9yYAfCi9ndbbmBn5Vb1bhkdy63NZ4PEGSFM3ByOG5SYq4/wAPJI8X73nS60spO4AR/jjBBMlQIkRtgJVNDjm5GpXw/LyrJeuoZs44jFuWAL/Zea6pyBOGr8SFvHr6eVaNPqSo22p+01C0MO4vSFXKG62pZfAT0UheR9xXQTwXHlxCLhfvGS0cZXOfyLchhk+MFa3dsAetZ30KKuM8E/vF5q3F2B6mXXi1TUx632yK1+j2Lric7+gFAfhqg7mY4idKFsYnvEiN3y+hKgGUPMq/ClvSf5UY02mXo8x7gFuRJtl4ovsN9LPKcLKd1JUFHA9DQtTWvKtgwn0tFka3JtyucF96DKRHdO6NbW+PXNKypbLzm7a0baRmKEmBxLOfefuDry2SOjKvCo+XkK0eNp9uRNlZUEDiDZFkDDSXJTzcVSifClzfHriousVjhATDtKE/ViMNo4rjWm3JD88SA3hOlI3BpDUWtZ5FxmZrfBIzmcZftQQEOJhMoCVDGVdcU/8A8fY3DcflMRsqHPZi0/7QJb72kr0Nj8KDtWqv4eqYPeIttWCcDiQZHEr7gIW6XFK2HnitC1v0OIlrVHc4OXxaUpEk81LZ2a1bfI+dOTTqpyeYp72bgTOF+Kp9u4li3DUVoQShTSBsGz1AH8fpTmxiZ/tL8Xdo8mGiVHcStpacgg0gtJtg5V2ZUknWnr3NVkQZBk8QwGRhyW0lX7OsGqLgDMosBK74gkw5b86Uhwa1p2STnUf9ikhtx4iScmArdKZ9ylNqCi6SCnfO3lR2J5gZMSN/Vc5neO+SPWiNqH6hOoEsH0mdZE6+ux22HMqbZPhAHSqWvTg5EI234wRBYkzGCfjQSdxjFaPDraI8WxZtV1lkYLhxVfL1yeO89tXiW0cpcx9Ko6dJBqGHc6N3ycFE88iqOmT2hrqDnmbcvUp39Y8Tvk+tV8skL5mbjXh5hwrS4RtsM7fahbTKwwY1NZt9ZPgcTNRTqcgNOOEYK+5pFugL8B8CGNePWTG+JrRzkSHrc4taVaigOYBqho7cY3cRi69FHEkSOPislTcUoUBhIB2ApH/iefMYbfFRjAEhOcd3QI0x9DRPfGacnwqkHLczK3xFj0JGPGt70lJldf8Ahp5+H0H0ivnn9pEf4mu76dLkxzT5A4ol0VC9LBOstMgvXCW8MOyHFjyJp61IvQijc57M481RGCokH1otsrxDiaRqVskfYVIOSZ1RGeJyGln6GpmWBMWrleEde/pVYzKJnEBbiwBlROwFFwBBwTGG228Rm9S9KnVDH7vpSGsz1HKnvCzV3k2aKrD6uSs4S0obfSl4L9S2woi9cb1JmFSnHVgk7BJIFMSrExYYtkzjZAXLikOqUUEZWepI8qu/ATIlv1JsdiOLmj3gqQzzDqSo5wO1KLHZgQM8RgnlqAoux0o5YGxIxVBT3KGYqtXaS33BppqBnTFhkhF8eHVIxQmkQhYZ6N0ZdH6RFD4WJPEBnNUiGpJy0FH5Ve1veTcJpCbesAqb0nyzUJs95PJ7T2IcBR64z61ReyXsr9p0Fst5HxK+iqrxbZXhVzw5aIefC4v71ZveUKEM4qtLHQPKz6irGob2kNCzkq17YS5qX5UXzHMr5cTku1SU9k4/eoxekA6dptNpk4yoYHpvVHUJ6SDTt6z2LZ5lQoTfC8ASLKZQy5pTk/OmoxaLZQsj7k7UyKJhW3WwOp5kjIHZIpL2egjUr9TC7Xu8AZOFIPUeVKBYnEaQshXK8tvJKIyOWnGDncmnARLGAsa17dTTOovuMVnjwIsZTsklUk9AOiaQ754jVXHM6LksMtqXk4A60AGTiGTjmAZUxyU4StfhHwg9q0KoWZ25M9qXES0nl61PDqT0qsMTF4M8x5BQ9rG2P2dqjJkYkKnEky5zMhlKQjSrJKz60C1lZQWe48svROXIUVBCvCapkweJRXmCsmn4mkGYFGqxLzPWTVYl5m9RqYlkzAaksGYCfOpiSb5i0nZRqYEmSJ7TJdH4jQlBJuM9e9vah46rYsm8yUmS7pByKAoIW8zbj7m29TYsLeZ7RKeAwFkUvw1hhzMVIdx8VQIJNxmKcK0AKSk/SoBiWTme2ykDZtH2qjmQYnTmKJOaqUZwmDW2Mk0aHBi2HEEuJGo/OtYMzsJ3jpCfGBuPOgZj1LVRO5dWojJocCHmRpTq1qCFHwjtRqAItyZGo4E7RgCSTQtDWbWog7YqgJZnJR3ohAM2FEJ2PU1eOJXrP//Z"
                className="relative object-cover w-full h-[500px] rounded-3xl shadow-2xl animate-float"
                alt="Delicious food delivery"
              />

              {/* Floating Cards */}
              <motion.div
                className="absolute -top-4 -left-4 bg-card p-4 rounded-2xl shadow-lg border border-border"
                animate={{ y: [0, -10, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 gradient-orange-yellow rounded-full flex items-center justify-center text-white font-bold">
                    🍕
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Fast Delivery
                    </p>
                    <p className="text-xs text-muted-foreground">25-30 mins</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="absolute -bottom-4 -right-4 bg-card p-4 rounded-2xl shadow-lg border border-border"
                animate={{ y: [0, 10, 0] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1.5,
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 gradient-yellow rounded-full flex items-center justify-center text-white font-bold">
                    ⭐
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Top Rated
                    </p>
                    <p className="text-xs text-muted-foreground">4.8+ rating</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Categories Section */}
      <motion.div
        className="max-w-7xl mx-auto px-4 py-16"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1 }}
      >
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gradient-orange mb-4">
            Popular Categories 🔥
          </h2>
          <p className="text-xl text-muted-foreground">
            Explore your favorite cuisines
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category, index) => (
            <motion.div
              key={index}
              className="group cursor-pointer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <div className="bg-card p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-border group-hover:bg-accent">
                <div className="text-center space-y-3">
                  <div className="text-3xl mb-2">
                    {category.name.split(" ")[0]}
                  </div>
                  <h3 className="font-semibold text-foreground">
                    {category.name.split(" ").slice(1).join(" ")}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {category.count}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default HereSection;
