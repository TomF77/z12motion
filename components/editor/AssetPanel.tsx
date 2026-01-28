"use client";

import { useRef, useState, useCallback } from "react";
import { useEditorStore, useAssets } from "@/lib/stores/editorStore";
import {
  Upload,
  Image,
  Film,
  Music,
  Folder,
  MoreVertical,
  Trash2,
  Plus,
} from "lucide-react";
import type { Asset } from "@/lib/stores/types";
import { formatDuration } from "@/lib/utils/time";

type AssetFilter = "all" | "video" | "audio" | "image" | "template";

export function AssetPanel() {
  const assets = useAssets();
  const addAsset = useEditorStore((s) => s.addAsset);
  const removeAsset = useEditorStore((s) => s.removeAsset);
  const [filter, setFilter] = useState<AssetFilter>("all");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredAssets = assets.filter(
    (asset) => filter === "all" || asset.type === filter
  );

  const handleFileUpload = useCallback(
    async (files: FileList | null) => {
      if (!files) return;

      for (const file of Array.from(files)) {
        const type = getAssetType(file.type);
        if (!type) continue;

        // Create a local URL for the file
        const url = URL.createObjectURL(file);

        // Get duration/dimensions for media files
        const metadata = await getMediaMetadata(file, type);

        addAsset({
          name: file.name,
          type,
          url,
          ...metadata,
        });
      }
    },
    [addAsset]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFileUpload(e.dataTransfer.files);
    },
    [handleFileUpload]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-editor-border">
        <h2 className="text-sm font-medium text-gray-300 mb-3">Assets</h2>

        {/* Filter tabs */}
        <div className="flex gap-1">
          {(["all", "video", "image", "audio"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                filter === f
                  ? "bg-accent-primary/20 text-accent-primary"
                  : "text-gray-400 hover:text-white hover:bg-editor-hover"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Upload area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`m-3 p-4 border-2 border-dashed rounded-lg transition-colors ${
          isDragging
            ? "border-accent-primary bg-accent-primary/10"
            : "border-editor-border hover:border-gray-500"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="video/*,audio/*,image/*"
          onChange={(e) => handleFileUpload(e.target.files)}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex flex-col items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <Upload className="w-6 h-6" />
          <span className="text-xs">Drop files or click to upload</span>
        </button>
      </div>

      {/* Asset list */}
      <div className="flex-1 overflow-y-auto p-3">
        {filteredAssets.length === 0 ? (
          <div className="text-center text-gray-500 text-sm py-8">
            No assets yet
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {filteredAssets.map((asset) => (
              <AssetItem
                key={asset.id}
                asset={asset}
                onRemove={() => removeAsset(asset.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Quick add buttons */}
      <div className="p-3 border-t border-editor-border">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-editor-hover hover:bg-editor-active rounded text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Import Media</span>
        </button>
      </div>
    </div>
  );
}

function AssetItem({
  asset,
  onRemove,
}: {
  asset: Asset;
  onRemove: () => void;
}) {
  const addClip = useEditorStore((s) => s.addClip);
  const fps = useEditorStore((s) => s.timeline.fps);

  const handleDoubleClick = () => {
    // Add to appropriate track
    const trackId = asset.type === "audio" ? "a1" : "v1";
    addClip(trackId, {
      assetId: asset.id,
      startFrame: 0,
      durationFrames: asset.durationFrames || 150,
      inPoint: 0,
      outPoint: asset.durationFrames || 150,
      name: asset.name,
    });
  };

  const getIcon = () => {
    switch (asset.type) {
      case "video":
        return <Film className="w-4 h-4" />;
      case "audio":
        return <Music className="w-4 h-4" />;
      case "image":
        return <Image className="w-4 h-4" />;
      default:
        return <Folder className="w-4 h-4" />;
    }
  };

  return (
    <div
      onDoubleClick={handleDoubleClick}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("application/asset-id", asset.id);
      }}
      className="group relative bg-editor-surface rounded overflow-hidden cursor-pointer hover:ring-1 hover:ring-accent-primary/50 transition-all"
    >
      {/* Thumbnail */}
      <div className="aspect-video bg-editor-bg flex items-center justify-center">
        {asset.thumbnailUrl ? (
          <img
            src={asset.thumbnailUrl}
            alt={asset.name}
            className="w-full h-full object-cover"
          />
        ) : asset.type === "image" ? (
          <img
            src={asset.url}
            alt={asset.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-gray-500">{getIcon()}</div>
        )}
      </div>

      {/* Info overlay */}
      <div className="p-2">
        <p className="text-xs text-gray-300 truncate">{asset.name}</p>
        {asset.durationFrames && (
          <p className="text-xs text-gray-500">
            {formatDuration(asset.durationFrames, fps)}
          </p>
        )}
      </div>

      {/* Delete button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="absolute top-1 right-1 p-1 bg-black/50 rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/50"
      >
        <Trash2 className="w-3 h-3" />
      </button>
    </div>
  );
}

function getAssetType(mimeType: string): Asset["type"] | null {
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType.startsWith("image/")) return "image";
  return null;
}

async function getMediaMetadata(
  file: File,
  type: Asset["type"]
): Promise<Partial<Asset>> {
  return new Promise((resolve) => {
    if (type === "video" || type === "audio") {
      const media = document.createElement(type === "video" ? "video" : "audio");
      media.src = URL.createObjectURL(file);
      media.onloadedmetadata = () => {
        const durationFrames = Math.round(media.duration * 30); // Assume 30fps
        resolve({
          durationFrames,
          ...(type === "video" && {
            width: (media as HTMLVideoElement).videoWidth,
            height: (media as HTMLVideoElement).videoHeight,
          }),
        });
        URL.revokeObjectURL(media.src);
      };
      media.onerror = () => resolve({});
    } else if (type === "image") {
      const img = new window.Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        resolve({
          width: img.width,
          height: img.height,
          durationFrames: 150, // Default 5 seconds for images
        });
        URL.revokeObjectURL(img.src);
      };
      img.onerror = () => resolve({});
    } else {
      resolve({});
    }
  });
}
