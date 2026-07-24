"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { api } from "@/lib/api";

const cmsSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  excerpt: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  isPublished: z.boolean(),
});

type CMSFormData = z.infer<typeof cmsSchema>;

export default function EditCMSPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [contentTab, setContentTab] = useState("visual");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CMSFormData>({
    resolver: zodResolver(cmsSchema),
    defaultValues: {
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      metaTitle: "",
      metaDescription: "",
      isPublished: false,
    },
  });

  const contentValue = watch("content");

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const res = await api.getCMSPage(id);
        if (res.success && res.data) {
          reset({
            title: res.data.title,
            slug: res.data.slug,
            excerpt: res.data.excerpt || "",
            content: res.data.content,
            metaTitle: res.data.metaTitle || "",
            metaDescription: res.data.metaDescription || "",
            isPublished: res.data.isPublished,
          });
        }
      } catch {
        setError("Page not found");
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchPage();
  }, [id, reset]);

  const onSubmit = async (data: CMSFormData) => {
    setIsSaving(true);
    setError("");
    try {
      await api.updateCMSPage(id, data);
      router.push("/cms");
    } catch (err: any) {
      setError(err?.message || "Failed to update page");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Edit CMS Page</h1>
          <p className="text-muted-foreground">Update page content</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Content</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {error && (
                  <p className="text-sm text-destructive">{error}</p>
                )}

                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input id="title" {...register("title")} placeholder="Page title" />
                  {errors.title && (
                    <p className="text-sm text-destructive">{errors.title.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slug">Slug *</Label>
                  <Input id="slug" {...register("slug")} placeholder="page-slug" />
                  <p className="text-xs text-muted-foreground">
                    URL: /cms/{watch("slug") || "your-slug"}
                  </p>
                  {errors.slug && (
                    <p className="text-sm text-destructive">{errors.slug.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="excerpt">Excerpt</Label>
                  <Textarea id="excerpt" {...register("excerpt")} placeholder="Brief summary" rows={2} />
                </div>

                <div className="space-y-2">
                  <Label>Content *</Label>
                  <Tabs value={contentTab} onValueChange={setContentTab}>
                    <TabsList>
                      <TabsTrigger value="visual">Visual Editor</TabsTrigger>
                      <TabsTrigger value="html">HTML</TabsTrigger>
                    </TabsList>
                    <TabsContent value="visual" className="mt-2">
                      <RichTextEditor
                        value={contentValue}
                        onChange={(val) => setValue("content", val)}
                        placeholder="Write your page content here..."
                      />
                    </TabsContent>
                    <TabsContent value="html" className="mt-2">
                      <Textarea
                        {...register("content")}
                        placeholder="Write your page content here (HTML supported)..."
                        rows={20}
                        className="font-mono text-sm"
                      />
                    </TabsContent>
                  </Tabs>
                  {errors.content && (
                    <p className="text-sm text-destructive">{errors.content.message}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="isPublished">Published</Label>
                  <Switch
                    id="isPublished"
                    checked={watch("isPublished")}
                    onCheckedChange={(v) => setValue("isPublished", v)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>SEO</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="metaTitle">Meta Title</Label>
                  <Input id="metaTitle" {...register("metaTitle")} placeholder="SEO title" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="metaDescription">Meta Description</Label>
                  <Textarea id="metaDescription" {...register("metaDescription")} placeholder="SEO description" rows={3} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>
            ) : (
              "Update Page"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
