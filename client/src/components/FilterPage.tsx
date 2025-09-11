import { Checkbox } from "./ui/checkbox";
import { Button } from "./ui/button";
import { Label } from "@radix-ui/react-label";
import { useRestaurantStore } from "@/store/useRestaurantStore";

// agar applied filter k andr ye item exist krta hai toh iska mtlab checked hai
const FilterOptions: FilterOptionsState[] = [
  {
    id: "burger",
    label: "Burger",
  },
  {
    id: "thali",
    label: "Thali",
  },
  {
    id: "panner tikka",
    label: "Panner Tikka",
  },
  {
    id: "jalebi",
    label: "Jalebi",
  },
];

const FilterPage = () => {
  const { setAppliedFilter, appliedFilter, resetAppliedFilter } =
    useRestaurantStore();

  const appliedFilterHandler = (value: string) => {
    setAppliedFilter(value);
  };
  return (
    <div className="md:w-72">
      <div className="flex items-center justify-between">
        <h1 className="font-medium text-lg">Filter by cuisines</h1>
        <Button variant={"link"} onClick={resetAppliedFilter}>
          Reset
        </Button>
      </div>
      {FilterOptions.map((option) => (
        <div
          key={option.id}
          className="flex items-center space-x-2 my-5"
          onClick={() => {
            // Handle filter logic here
            console.log(`Filter by: ${option.label}`);
          }}
        >
          <Checkbox
            id={option.id}
            checked={appliedFilter.includes(option.label)}
            onClick={() => appliedFilterHandler(option.label)}
          />
          <Label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
            {option.label}
          </Label>
        </div>
      ))}
    </div>
  );
};

export default FilterPage;
