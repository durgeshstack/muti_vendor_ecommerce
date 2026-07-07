import { Shield } from "lucide-react";
import Image from "next/image";
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import { SidebarItem } from "@/lib/types";
import { useUpdateQueryParams } from "@/hooks/useUpdateQueryParams";
import { cn } from "@/lib/utils";

interface SidebarProps {
  activePage: string;
  sidebarItems: SidebarItem[];
  shop: {
    shop_name: string;
    logo_small?: string;
    role: string;
  };
}

export default function Sidebar({
  activePage,
  shop,
  sidebarItems,
}: SidebarProps) {
  const setQueryParams = useUpdateQueryParams();
  return (
    <ShadcnSidebar className="border-r border-border bg-background">
      {/* Header Section */}
      <SidebarHeader className="p-4 pt-6">
        <div className="flex items-center gap-3 px-2">
          {shop.logo_small ? (
            <div className="relative w-6 h-6 rounded-full overflow-hidden shrink-0">
              <Image
                src={shop.logo_small}
                alt={shop.shop_name}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="w-5 h-5 rounded-full border-[2px] border-white shrink-0" />
          )}

          <div className="overflow-hidden">
            <h2 className="font-bold text-white text-sm truncate">
              {shop.shop_name || "Acme Inc."}
            </h2>
          </div>
        </div>
      </SidebarHeader>

      {/* Navigation Content */}
      <SidebarContent className="p-4 pt-2">
        <SidebarGroup>
          <div className="px-2 mb-2">
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
              Menu
            </span>
          </div>
          <SidebarMenu className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const hasSubItems = item.subItems && item.subItems.length > 0;
              const isSubItemActive = hasSubItems && item.subItems!.some(sub => sub.id === activePage);
              const isActive = activePage === item.id || isSubItemActive;

              return (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    isActive={isActive}
                    onClick={() => {
                        if (!hasSubItems) {
                          setQueryParams({ page: item.id, action: null, id: null });
                        }
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-5 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-zinc-800/80 text-white"
                        : "text-zinc-400 hover:bg-zinc-800/40 hover:text-white"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </SidebarMenuButton>

                  {hasSubItems && (
                    <SidebarMenuSub className="mt-1 border-zinc-800">
                      {item.subItems!.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.id}>
                          <SidebarMenuSubButton
                            isActive={activePage === subItem.id}
                            onClick={() =>
                              setQueryParams({ page: subItem.id, action: null, id: null })
                            }
                            className={cn(
                              "text-xs px-3 py-2 cursor-pointer transition-colors",
                              activePage === subItem.id
                                ? "text-white font-semibold"
                                : "text-zinc-400 hover:text-white"
                            )}
                          >
                            <span>{subItem.name}</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  )}
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-6 text-[10px] text-zinc-600 font-medium">
        v1.0.0-PROD
      </SidebarFooter>
    </ShadcnSidebar>
  );
}
