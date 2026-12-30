import {
  BoxIcon,
  CalendarIcon,
  DollarIcon,
  FileIcon,
  LayoutGridIcon,
  ListIcon,
  PageIcon,
  PieChartIcon,
  PluginIcon,
  TableIcon,
  UserCircleIcon,
  UsersIcon,
} from "@/icons";
import { MANAGED_PAGE_DEFINITIONS } from "@/lib/domain/page-registry";
import type { NavItem } from "./types";

export const navItems: NavItem[] = [
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "dashboard",
    path: "/",
  }, 
  {
    key: "inventory",
    icon: <BoxIcon className="size-6" />,
    subItems: [
      { key: "travelCatalog", path: "/travel-catalog" },
      { key: "importExport", path: "/import-export" },
    ],
  },
  {
    key: "customerAccounts",
    icon: <UsersIcon className="size-6" />,
    path: "/accounts",
  },
  {
    key: "enquiries",
    icon: <FileIcon className="size-6" />,
    path: "/enquiries",
  },
  {
    key: "bookingRequests",
    icon: <FileIcon className="size-6" />,
    path: "/booking-requests",
  },
  {
    key: "payments",
    icon: <DollarIcon className="size-6" />,
    path: "/payments",
  },
  {
    key: "websiteCms",
    icon: <LayoutGridIcon className="size-6" />,
    subItems: [
      { key: "blogManagement", path: "/blogs" },
      { key: "homepageCms", path: "/homepage" },
      { key: "adsManagement", path: "/ads" },
      { key: "headerCms", path: "/header" },
      { key: "footerCms", path: "/footer" },
      { key: "websitePages", path: "/pages" },
      ...MANAGED_PAGE_DEFINITIONS.map((page) => ({
        key: `page-${page.key}`,
        path: `/pages/${page.key}`,
      })),
      { key: "mediaLibrary", path: "/media" },
      { key: "seoManagement", path: "/seo" },
    ],
  },
   {
    icon: <UserCircleIcon className="size-6" />,
    key: "userProfile",
    path: "/profile",
  },
   {
     icon: <UsersIcon className="size-6" />,
     key: "subadmins",
     path: "/subadmins",
   },
];

export const othersItems: NavItem[] = [
  {
    icon: <PieChartIcon className="size-6" />,
    key: "charts",
    subItems: [
      { key: "lineChart", path: "/line-chart", pro: false },
      { key: "barChart", path: "/bar-chart", pro: false },
    ],
  },
  {
    icon: <BoxIcon className="size-6" />,
    key: "uiElements",
    subItems: [
      { key: "alerts", path: "/alerts" },
      { key: "avatar", path: "/avatars" },
      { key: "badge", path: "/badge" },
      { key: "buttons", path: "/buttons" },
      { key: "images", path: "/images" },
      { key: "videos", path: "/videos" },
    ],
  },
  {
    icon: <PluginIcon className="size-6" />,
    key: "authentication",
    subItems: [
      { key: "signIn", path: "/signin", pro: false },
      { key: "signUp", path: "/signup", pro: false },
    ],
  },
];

export const supportItems: NavItem[] = [];
