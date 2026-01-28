"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Play, Clock, Maximize } from "lucide-react";
import type { TemplateComposition, PropSchema } from "@/lib/stores/types";
import { formatDuration } from "@/lib/utils/time";

export default function TemplatesPage() {
  const [compositions, setCompositions] = useState<TemplateComposition[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateComposition | null>(null);
  const [templateProps, setTemplateProps] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/compositions")
      .then((res) => res.json())
      .then((data) => {
        setCompositions(data.compositions);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load compositions:", err);
        setLoading(false);
      });
  }, []);

  const handleSelectTemplate = (template: TemplateComposition) => {
    setSelectedTemplate(template);
    // Initialize props with defaults
    const defaults: Record<string, unknown> = { ...template.defaultProps };
    if (template.propsSchema) {
      Object.entries(template.propsSchema).forEach(([key, schema]) => {
        if (defaults[key] === undefined) {
          defaults[key] = schema.default;
        }
      });
    }
    setTemplateProps(defaults);
  };

  const handlePropChange = (key: string, value: unknown) => {
    setTemplateProps((prev) => ({ ...prev, [key]: value }));
  };

  const handleUseTemplate = () => {
    if (!selectedTemplate) return;

    // Create URL params with template and props
    const params = new URLSearchParams();
    params.set("template", selectedTemplate.id);
    params.set("props", JSON.stringify(templateProps));

    // Navigate back to editor with template params
    window.location.href = `/?${params.toString()}`;
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-editor-bg">
        <div className="text-gray-400">Loading templates...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-editor-bg text-white">
      {/* Header */}
      <header className="border-b border-editor-border bg-editor-surface">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Editor</span>
          </Link>
          <div className="flex-1" />
          <h1 className="text-xl font-semibold">Template Gallery</h1>
          <div className="flex-1" />
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Template grid */}
          <div className="lg:col-span-2">
            <h2 className="text-lg font-medium mb-4">
              Available Templates ({compositions.length})
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {compositions.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  isSelected={selectedTemplate?.id === template.id}
                  onSelect={() => handleSelectTemplate(template)}
                />
              ))}
            </div>
          </div>

          {/* Props editor sidebar */}
          <div className="lg:col-span-1">
            {selectedTemplate ? (
              <div className="bg-editor-surface rounded-lg p-4 sticky top-4">
                <h3 className="text-lg font-medium mb-2">{selectedTemplate.name}</h3>
                <p className="text-sm text-gray-400 mb-4">
                  {selectedTemplate.description}
                </p>

                {/* Template info */}
                <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatDuration(selectedTemplate.durationInFrames, selectedTemplate.fps)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Maximize className="w-4 h-4" />
                    <span>{selectedTemplate.width}×{selectedTemplate.height}</span>
                  </div>
                </div>

                {/* Props editor */}
                {selectedTemplate.propsSchema && (
                  <div className="space-y-4 mb-6">
                    <h4 className="text-sm font-medium text-gray-300">Customize</h4>
                    {Object.entries(selectedTemplate.propsSchema).map(([key, schema]) => (
                      <PropEditor
                        key={key}
                        name={key}
                        schema={schema}
                        value={templateProps[key]}
                        onChange={(value) => handlePropChange(key, value)}
                      />
                    ))}
                  </div>
                )}

                {/* Action button */}
                <button
                  onClick={handleUseTemplate}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-accent-primary text-black font-medium rounded-lg hover:bg-accent-primary/90 transition-colors"
                >
                  <Play className="w-5 h-5" />
                  Use This Template
                </button>
              </div>
            ) : (
              <div className="bg-editor-surface rounded-lg p-8 text-center">
                <p className="text-gray-400">Select a template to customize</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TemplateCard({
  template,
  isSelected,
  onSelect,
}: {
  template: TemplateComposition;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`text-left rounded-lg overflow-hidden transition-all ${
        isSelected
          ? "ring-2 ring-accent-primary bg-accent-primary/10"
          : "bg-editor-surface hover:bg-editor-hover"
      }`}
    >
      {/* Thumbnail placeholder */}
      <div
        className="aspect-[9/16] bg-gradient-to-b from-purple-900/50 to-blue-900/50 flex items-center justify-center"
        style={{ maxHeight: 200 }}
      >
        <span className="text-4xl opacity-50">🎬</span>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="font-medium text-sm truncate">{template.name}</h3>
        <p className="text-xs text-gray-400 mt-1 line-clamp-2">
          {template.description}
        </p>
        <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
          <span>{formatDuration(template.durationInFrames, template.fps)}</span>
          <span>•</span>
          <span>{template.fps}fps</span>
        </div>
      </div>
    </button>
  );
}

function PropEditor({
  name,
  schema,
  value,
  onChange,
}: {
  name: string;
  schema: PropSchema;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  switch (schema.type) {
    case "select":
      return (
        <div>
          <label className="block text-xs text-gray-400 mb-1">{schema.label}</label>
          <select
            value={String(value ?? schema.default ?? "")}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 bg-editor-bg border border-editor-border rounded text-sm focus:outline-none focus:border-accent-primary/50"
          >
            {schema.options?.map((opt) => (
              <option key={String(opt.value)} value={String(opt.value)}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );

    case "string":
      return (
        <div>
          <label className="block text-xs text-gray-400 mb-1">{schema.label}</label>
          <input
            type="text"
            value={String(value ?? schema.default ?? "")}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 bg-editor-bg border border-editor-border rounded text-sm focus:outline-none focus:border-accent-primary/50"
          />
        </div>
      );

    case "number":
      return (
        <div>
          <label className="block text-xs text-gray-400 mb-1">{schema.label}</label>
          <input
            type="number"
            value={Number(value ?? schema.default ?? 0)}
            min={schema.min}
            max={schema.max}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full px-3 py-2 bg-editor-bg border border-editor-border rounded text-sm focus:outline-none focus:border-accent-primary/50"
          />
        </div>
      );

    case "boolean":
      return (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={Boolean(value ?? schema.default ?? false)}
            onChange={(e) => onChange(e.target.checked)}
            className="w-4 h-4 accent-accent-primary"
          />
          <label className="text-sm text-gray-300">{schema.label}</label>
        </div>
      );

    case "color":
      return (
        <div>
          <label className="block text-xs text-gray-400 mb-1">{schema.label}</label>
          <input
            type="color"
            value={String(value ?? schema.default ?? "#ffffff")}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-10 rounded cursor-pointer"
          />
        </div>
      );

    default:
      return null;
  }
}
