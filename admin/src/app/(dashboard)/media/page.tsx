"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Upload,
  Grid,
  List,
  Search,
  Trash2,
  Eye,
  Image as ImageIcon,
  X,
  Copy,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import { api } from "@/lib/api";

interface MediaItem {
  id: string;
  url: string;
  filename: string;
  originalName: string | null;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  alt: string | null;
  title: string | null;
  entityType: string | null;
  entityId: string | null;
  createdAt: string;
}

export default function MediaPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fetchMedia = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getMedia({
        page,
        pageSize: 24,
        search: search || undefined,
      });
      const items = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setMedia(items);
      const meta = res.data && !Array.isArray(res.data) ? res.data.meta : null;
      setTotalPages(meta?.totalPages || 1);
      setTotal(meta?.total || items.length);
    } catch (err) {
      console.error("Failed to load media:", err);
      alert("Failed to load media");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fileArr = Array.from(files);
      let successCount = 0;
      for (const file of fileArr) {
        try {
          await api.uploadMedia(file);
          successCount++;
        } catch (err) {
          console.error("Upload failed:", file.name, err);
        }
      }
      if (successCount > 0) {
        alert(`${successCount} file(s) uploaded successfully`);
        fetchMedia();
      } else {
        alert("No files were uploaded");
      }
    } catch (err) {
      alert("An error occurred during upload");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (!confirm(`Delete "${item.originalName || item.filename}"?`)) return;
    setDeleting(item.id);
    try {
      await api.deleteMedia(item.id);
      alert("Media deleted");
      fetchMedia();
    } catch (err) {
      alert("Could not delete media");
    } finally {
      setDeleting(null);
    }
  };

  const copyUrl = (url: string) => {
    const full = `${window.location.origin}${url}`;
    navigator.clipboard.writeText(full);
    alert("URL copied to clipboard");
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const getImageUrl = (url: string) => {
    if (url.startsWith("http")) return url;
    return `${typeof window !== "undefined" ? window.location.origin : ""}${url}`;
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => handleUpload(e.target.files)}
      />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Media Library</h1>
          <p className="text-muted-foreground">
            {total} {total === 1 ? "file" : "files"}
          </p>
        </div>
        <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
          {uploading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" />
          )}
          {uploading ? "Uploading..." : "Upload Files"}
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search media..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-1 rounded-lg border p-1">
          <Button
            variant={viewMode === "grid" ? "default" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode("grid")}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : media.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <ImageIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">No media files</p>
            <p className="text-sm text-muted-foreground mb-4">
              {search ? "No files match your search" : "Upload images to get started"}
            </p>
            {!search && (
              <Button onClick={() => fileInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" />
                Upload Files
              </Button>
            )}
          </CardContent>
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {media.map((item) => (
            <div key={item.id}>
              <div
                className="group relative aspect-square overflow-hidden rounded-lg border transition-shadow hover:shadow-md bg-muted"
              >
                <img
                  src={getImageUrl(item.url)}
                  alt={item.alt || item.originalName || item.filename}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/40">
                  <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button variant="secondary" size="icon" className="h-8 w-8" onClick={() => setPreviewItem(item)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="secondary" size="icon" className="h-8 w-8" onClick={() => copyUrl(item.url)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleDelete(item)}
                      disabled={deleting === item.id}
                    >
                      {deleting === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>
              <p className="mt-1 truncate text-xs font-medium" title={item.originalName || item.filename}>
                {item.originalName || item.filename}
              </p>
              <p className="text-xs text-muted-foreground">{formatSize(item.size)}</p>
            </div>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {media.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/30">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <img src={getImageUrl(item.url)} alt={item.alt || ""} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium">{item.originalName || item.filename}</p>
                    <p className="text-xs text-muted-foreground">{item.mimeType}</p>
                  </div>
                  <Badge variant="outline" className="shrink-0">
                    {formatSize(item.size)}
                  </Badge>
                  <p className="text-xs text-muted-foreground shrink-0 hidden sm:block">
                    {formatDateTime(item.createdAt)}
                  </p>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setPreviewItem(item)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => copyUrl(item.url)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleDelete(item)}
                      disabled={deleting === item.id}
                    >
                      {deleting === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}

      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80" onClick={() => setPreviewItem(null)}>
          <div className="relative max-w-4xl max-h-[90vh] p-4" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-background shadow-lg z-10"
              onClick={() => setPreviewItem(null)}
            >
              <X className="h-4 w-4" />
            </Button>
            <img
              src={getImageUrl(previewItem.url)}
              alt={previewItem.alt || previewItem.originalName || previewItem.filename}
              className="max-h-[80vh] rounded-lg object-contain"
            />
            <div className="mt-4 flex items-center justify-between rounded-lg bg-background/90 p-3">
              <div>
                <p className="text-sm font-medium">{previewItem.originalName || previewItem.filename}</p>
                <p className="text-xs text-muted-foreground">
                  {previewItem.mimeType} &middot; {formatSize(previewItem.size)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => copyUrl(previewItem.url)}>
                  <Copy className="mr-2 h-4 w-4" />
                  Copy URL
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => { setPreviewItem(null); handleDelete(previewItem); }}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
