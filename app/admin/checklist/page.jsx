"use client";

import { useState, useEffect } from "react";
import DataTable from "@/components/modules/admin/shared/DataTable";
import ChecklistModal from "@/components/modules/admin/checklist/ChecklistModal";
import ConfirmDialog from "@/components/modules/admin/shared/ConfirmDialog";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Plus, Edit3, Trash2, ArrowUp, ArrowDown } from "lucide-react";

export default function AdminChecklistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/checklist");
      if (res.ok) {
        const json = await res.json();
        setItems(json.items || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleMove = async (index, direction) => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const newItems = [...items];
    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;

    // Send new orderedIds to reorder API
    const orderedIds = newItems.map((it) => it._id);
    try {
      const res = await fetch("/api/admin/checklist/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds }),
      });
      if (res.ok) {
        loadItems();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/admin/checklist/${deleteTarget._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeleteTarget(null);
        loadItems();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns = [
    {
      header: "Order",
      className: "w-20",
      cell: (row) => {
        const idx = items.findIndex((it) => it._id === row._id);
        return (
          <div className="flex items-center gap-1">
            <span className="text-xs font-mono font-bold text-slate-500 w-5">
              {idx + 1}
            </span>
            <div className="flex flex-col">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => handleMove(idx, "up")}
                className="text-slate-400 hover:text-slate-700 disabled:opacity-20 p-0.5"
                title="Move up"
              >
                <ArrowUp size={12} />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => handleMove(idx, "down")}
                className="text-slate-400 hover:text-slate-700 disabled:opacity-20 p-0.5"
                title="Move down"
              >
                <ArrowDown size={12} />
              </button>
            </div>
          </div>
        );
      },
    },
    {
      header: "Title & Description",
      cell: (row) => (
        <div className="space-y-0.5 py-1">
          <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <span>{row.title}</span>
          </div>
          {row.description && (
            <p className="text-xs text-slate-500 line-clamp-1 max-w-md">
              {row.description}
            </p>
          )}
        </div>
      ),
    },
    {
      header: "Region",
      cell: (row) => (
        <div className="flex flex-wrap gap-1 max-w-[150px]">
          {(!row.region || row.region.length === 0) ? (
            <span className="text-xs text-slate-400">ALL</span>
          ) : (
            row.region.map((r) => (
              <Badge key={r} variant="neutral" className="text-[10px]">
                {r}
              </Badge>
            ))
          )}
        </div>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setEditingItem(row);
              setModalOpen(true);
            }}
            className="p-1.5 text-slate-600"
            title="Edit item"
          >
            <Edit3 size={15} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleteTarget(row)}
            className="p-1.5 text-danger-600 hover:text-danger-700"
            title="Delete item"
          >
            <Trash2 size={15} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Arrival Checklist
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Standard transition steps and official university tasks for international students.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          leftIcon={Plus}
        >
          New Task
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={items}
        emptyMessage="No checklist items found"
      />

      <ChecklistModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        onSaved={loadItems}
        item={editingItem}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={deleteLoading}
        title="Delete Checklist Item"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This will permanently remove it from all student checklists and delete associated progress records.`}
      />
    </div>
  );
}
