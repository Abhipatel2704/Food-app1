import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FilterPage from "./FilterPage";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Globe, MapPin, X } from "lucide-react";
import { Card, CardContent, CardFooter } from "./ui/card";
import { AspectRatio } from "@radix-ui/react-aspect-ratio";
import { Skeleton } from "./ui/skeleton";
import { useRestaurantStore } from "@/store/useRestaurantStore";
import type { Restaurant } from "@/types/restaurantType";
 

const SearchPage = () => {
  const params = useParams();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"none" | "priceAsc" | "priceDesc">("none");
  const {
    loading,
    searchedRestaurant,
    searchRestaurant,
    setAppliedFilter,
    appliedFilter,
  } = useRestaurantStore();

  useEffect(() => {
    if (params.text) {
      searchRestaurant(params.text, searchQuery, appliedFilter);
    }
  }, [params.text, appliedFilter]);

  // Compute a representative price for each restaurant to enable sorting by price
  const sortedRestaurants = useMemo(() => {
    const data = searchedRestaurant?.data ?? [];
    if (sortOrder === "none") return data;

    const getRestaurantPrice = (r: Restaurant) => {
      // Use the minimum menu price available as the representative price
      if (!r.menus || r.menus.length === 0) return Number.POSITIVE_INFINITY;
      let min = Number.POSITIVE_INFINITY;
      for (const m of r.menus) {
        if (typeof m.price === "number" && !Number.isNaN(m.price)) {
          if (m.price < min) min = m.price;
        }
      }
      return min;
    };

    const cloned = [...data];
    cloned.sort((a, b) => {
      const pa = getRestaurantPrice(a);
      const pb = getRestaurantPrice(b);
      if (sortOrder === "priceAsc") return pa - pb;
      return pb - pa; // priceDesc
    });
    return cloned;
  }, [searchedRestaurant?.data, sortOrder]);

  return (
    <div className="max-w-7xl mx-auto my-10 mx-2">
      <div className="flex flex-col md:flex-row justify-between gap-10">
        <FilterPage />
        <div className="flex-1">
          {/* search input field  */}
          <div className="flex items-center gap-2">
            <Input
              className="shadow-lg"
              placeholder="Search by Restorent and cuisines"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            ></Input>
            <Button
              onClick={() =>
                searchRestaurant(params.text!, searchQuery, appliedFilter)
              }
              className=""
            >
              Search
            </Button>
            {/* Sort control */}
            <select
              className="ml-auto border rounded-md px-2 py-2 bg-background text-foreground"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
            >
              <option value="none">Sort: Default</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
            </select>
          </div>

          {/* searched item display here  */}
          <div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-2 my-3">
              <h1 className="font-medium text-lg text-foreground">
                ({searchedRestaurant?.data.length}) search result found
              </h1>
              <div className="flex flex-wrap gap-2 mb-4 md:mb-0">
                {appliedFilter.map((selectedFilter: string, idx: number) => (
                  <div
                    key={idx}
                    className=" relative inline-flex items-center max-w-full"
                  >
                    <Badge
                      className="rounded-md hover:cursor-pointer pr-6 whitespace-nowrap bg-muted text-foreground border-border"
                      variant="outline"
                    >
                      {selectedFilter}
                    </Badge>
                    <X
                      onClick={() => setAppliedFilter(selectedFilter)}
                      className="absolute right-2 h-3 w-3 hover:cursor-pointer hover:bg-accent rounded-full"
                    />
                  </div>
                ))}
              </div>
            </div>
            {/* Restorent cards */}
            <div className="grid md:grid-cols-3 gap-4 items-center ">
              {loading ? (
                <SearchPageSkeleton />
              ) : !loading && searchedRestaurant?.data.length === 0 ? (
                <NoResultFound searchText={params.text!} />
              ) : (
                sortedRestaurants.map((restaurant: Restaurant) => (
                  <Card
                    key={restaurant._id}
                    className="bg-card text-foreground shadow py-0 sm:flex mx-8 md:mx-2 lg:mx-2"
                  >
                    <div className="relative">
                      <AspectRatio ratio={16 / 6}>
                        <img
                          src={restaurant.imageUrl}
                          alt="hi"
                          className="object-cover w-full h-full"
                        />
                      </AspectRatio>
                      <div className="absolute top-2 left-2 bg-popover/80 rounded-lg px-3 py-1">
                        <span className="text-sm font-semibold text-popover-foreground">
                          Featured
                        </span>
                      </div>
                    </div>
                    <CardContent>
                      <h1 className="text-2xl font-bold text-foreground">
                        {restaurant.restaurantName}
                      </h1>
                      <div className="mt-2 gap-1 flex items-center text-muted-foreground">
                        <MapPin size={16} />
                        <p>
                          City:{" "}
                          <span className="font-medium">{restaurant.city}</span>
                        </p>
                      </div>
                      <div className="mt-2 gap-1 flex items-center text-muted-foreground">
                        <Globe size={16} />
                        <p>
                          Country:{" "}
                          <span className="font-medium">
                            {restaurant.country}
                          </span>
                        </p>
                      </div>
                      <div className="flex gap-2 mt-4 flex-wrap">
                        {restaurant.cuisines.map((cuisine, idx) => (
                          <Badge
                            key={idx}
                            className="font-medium px-2 py-1 bg-muted text-foreground rounded-full shadow-sm hover:cursor-pointer border-border"
                            variant="outline"
                          >
                            {cuisine}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                    <CardFooter className="p-4 border-t border-border flex justify-end">
                      <Link to={`/restaurant/${restaurant._id}`}>
                        <Button>
                          View Menu
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;

const SearchPageSkeleton = () => {
  return (
    <>
      {[...Array(3)].map((_, index) => (
        <Card
          key={index}
          className="bg-card text-foreground shadow-xl rounded-xl overflow-hidden"
        >
          <div className="relative">
            <AspectRatio ratio={16 / 6}>
              <Skeleton className="w-full h-full" />
            </AspectRatio>
          </div>
          <CardContent className="p-4">
            <Skeleton className="h-8 w-3/4 mb-2" />
            <div className="mt-2 gap-1 flex items-center text-muted-foreground">
              <Skeleton className="h-4 w-1/2" />
            </div>
            <div className="mt-2 flex gap-1 items-center text-muted-foreground">
              <Skeleton className="h-4 w-1/2" />
            </div>
            <div className="flex gap-2 mt-4 flex-wrap">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-20" />
            </div>
          </CardContent>
          <CardFooter className="p-4 border-t border-border flex justify-end">
            <Skeleton className="h-10 w-24 rounded-full" />
          </CardFooter>
        </Card>
      ))}
    </>
  );
};

const NoResultFound = ({ searchText }: { searchText: string }) => {
  return (
    <div className="text-center text-foreground">
      <h1 className="text-2xl font-semibold">
        No results found
      </h1>
      <p className="mt-2 text-muted-foreground">
        We couldn't find any results for "{searchText}". <br /> Try searching
        with a different term.
      </p>
      <Link to="/">
        <Button className="mt-4">
          Go Back to Home
        </Button>
      </Link>
    </div>
  );
};
