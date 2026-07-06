import { useSearchParams, useRouter, usePathname } from "next/navigation";

export const useUpdateQueryParams = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setQueryParams = (params: Record<string, string | null>) => {
    // Create a mutable copy of the current search parameters
    const nextSearchParams = new URLSearchParams(searchParams?.toString());

    // Loop through the object and update or delete keys dynamically
    Object.entries(params).forEach(([key, value]) => {
      if (value === null) {
        nextSearchParams.delete(key);
      } else {
        nextSearchParams.set(key, value);
      }
    });

    // Build the clean URL string
    const searchString = nextSearchParams.toString();
    const query = searchString ? `?${searchString}` : "";

    // Push the updated URL to the router
    router.push(`${pathname}${query}`);
  };

  return setQueryParams;
};