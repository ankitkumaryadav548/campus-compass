"use client";

import { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import RegionTagInput from "../shared/RegionTagInput";

export default function ChecklistModal({ isOpen, onClose, onSaved, item = null }) {
  const isEdit = Boolean(item?._id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    region: ["ALL"],
    deadlineOffsetDays: 30,
  });

  useEffect(() => {
    if (item) {
      setFormData({
        title: item.title || "",
        description: item.description || "",
        region: item.region && item.region.length > 0 ? item.region : ["ALL"],
        deadlineOffsetDays: item.deadlineOffsetDays !== undefined && item.deadlineOffsetDays !== null ? item.deadlineOffsetDays : 30,
      });
    } else {
      setFormData({
        title: "",
        description: "",
        region: ["ALL"],
        deadlineOffsetDays: 30,
      });
    }
    setError("");
  }, [item, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = isEdit ? `/api/admin/checklist/${item._id}` : "/api/admin/checklist";
      const method = isEdit ? "PATCH" : "POST";

      const payload = {
        title: formData.title,
        description: formData.description,
        region: formData.region && formData.region.length > 0 ? formData.region : ["ALL"],
        deadlineOffsetDays: Number(formData.deadlineOffsetDays) || 30,
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.errors && Array.isArray(data.errors)) {
          throw new Error(data.errors.join(", "));
        }
        throw new Error(data.error || "Failed to save checklist item");
      }

      onSaved?.();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegionChange = (tags) => {
    setFormData((prev) => ({
      ...prev,
      region: tags && tags.length > 0 ? tags : ["ALL"],
    }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Checklist Item" : "New Checklist Item"}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-danger-50 dark:bg-danger-900/30 border border-danger-200 dark:border-danger-800 rounded-xl text-xs text-danger-700 dark:text-danger-300">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Task Title *
          </label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Register with Local Police / FRRO"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Description
          </label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Instructions or key information for completing this task..."
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
          />
        </div>

        <RegionTagInput
          value={formData.region}
          onChange={handleRegionChange}
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Deadline Offset (Days from arrival)
          </label>
          <input
            type="number"
            min={0}
            max={365}
            value={formData.deadlineOffsetDays}
            onChange={(e) => setFormData({ ...formData, deadlineOffsetDays: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
          />
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="ghost" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" loading={loading}>
            {isEdit ? "Save Changes" : "Create Item"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
