"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageSeoTab from "./page-tab";
import SettingsTab from "./settings-tab";
import SitemapTab from "./sitemap-tab";

export default function SeoManagement() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">SEO Management</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Publish global metadata defaults. Page-level and sitemap tabs provide local configuration previews.</p>
      </div>
      <Tabs defaultValue="settings">
        <TabsList variant="line" className="overflow-x-auto">
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="pages">Page SEO</TabsTrigger>
          <TabsTrigger value="sitemap">Sitemap</TabsTrigger>
        </TabsList>
        <TabsContent value="settings" className="pt-2"><SettingsTab /></TabsContent>
        <TabsContent value="pages" className="pt-2"><PageSeoTab /></TabsContent>
        <TabsContent value="sitemap" className="pt-2"><SitemapTab /></TabsContent>
      </Tabs>
    </div>
  );
}
