import { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function GripIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="text-neutral-500"
      aria-hidden
    >
      <circle cx="9" cy="6" r="1.5" />
      <circle cx="15" cy="6" r="1.5" />
      <circle cx="9" cy="12" r="1.5" />
      <circle cx="15" cy="12" r="1.5" />
      <circle cx="9" cy="18" r="1.5" />
      <circle cx="15" cy="18" r="1.5" />
    </svg>
  );
}

function SortableRow({
  participant,
  index,
  editingId,
  setEditingId,
  editDraft,
  setEditDraft,
  onRename,
  onRemove,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: participant.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isEditing = editingId === participant.id;

  const commitRename = () => {
    const next = editDraft.trim();
    if (next) onRename(participant.id, next);
    setEditingId(null);
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`border-t border-white/[0.06] bg-[#2a2a2a]/50 transition ${
        isDragging ? "opacity-60" : ""
      }`}
    >
      <td className="w-10 px-2 py-3 align-middle">
        <button
          type="button"
          className="flex cursor-grab touch-none items-center justify-center rounded p-1 hover:bg-white/10 active:cursor-grabbing"
          aria-label="Переместить строку"
          {...attributes}
          {...listeners}
        >
          <GripIcon />
        </button>
      </td>
      <td className="px-3 py-3 align-middle text-sm tabular-nums text-challonge-muted">
        {index + 1}
      </td>
      <td className="min-w-[12rem] px-3 py-3 align-middle">
        {isEditing ? (
          <input
            autoFocus
            value={editDraft}
            onChange={(e) => setEditDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") setEditingId(null);
            }}
            className="challonge-input w-full"
          />
        ) : (
          <span className="text-sm text-neutral-200">{participant.name}</span>
        )}
      </td>
      <td className="w-px whitespace-nowrap px-3 py-3 align-middle">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => {
              setEditingId(participant.id);
              setEditDraft(participant.name);
            }}
            className="rounded-lg p-2 text-challonge-muted hover:bg-white/10 hover:text-white"
            title="Переименовать"
            aria-label="Переименовать"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => onRemove(participant.id)}
            className="rounded-lg p-2 text-challonge-muted hover:bg-red-500/20 hover:text-red-300"
            title="Удалить"
            aria-label="Удалить"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
}

/**
 * Экран управления участниками: таблица, DnD, переименование, удаление, перемешивание сидов.
 */
export default function ParticipantsPanel({
  participants,
  newName,
  setNewName,
  onAdd,
  onRemove,
  onRename,
  onReorder,
  onShuffleSeeds,
  onGenerateBracket,
  bracketExists,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    onReorder(active.id, over.id);
  };

  return (
    <div className="flex-1 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xs font-medium uppercase tracking-wider text-challonge-muted">
              Участники
            </h2>
            <p className="mt-1 text-sm text-neutral-400">
              Сид — порядок в таблице (1 = сильнейший). Перетащите строки,
              переименуйте или удалите участников.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onShuffleSeeds}
              disabled={participants.length < 2}
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Перемешать сиды
            </button>
            <button
              type="button"
              onClick={onGenerateBracket}
              disabled={participants.length < 2}
              className="challonge-btn-primary !px-4 !py-2 text-sm"
            >
              {bracketExists ? "Пересобрать сетку" : "Сгенерировать сетку"}
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <label className="mb-1.5 block text-xs font-medium text-neutral-400">
              Новый участник
            </label>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onAdd()}
              className="challonge-input w-full"
              placeholder="Имя или ник"
            />
          </div>
          <button
            type="button"
            onClick={onAdd}
            className="rounded-lg border border-challonge-accent/50 bg-challonge-accent/15 px-5 py-2.5 text-sm font-semibold text-challonge-accent hover:bg-challonge-accent/25"
          >
            + Добавить участника
          </button>
        </div>

        {participants.length === 0 ? (
          <p className="mt-10 rounded-xl border border-dashed border-white/15 bg-challonge-surface/50 p-8 text-center text-sm text-challonge-muted">
            Пока никого нет. Добавьте хотя бы двух участников, чтобы построить
            сетку.
          </p>
        ) : (
          <div className="mt-8 overflow-hidden rounded-xl border border-white/[0.06] bg-challonge-surface">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-[#1f1f1f] text-xs font-medium uppercase tracking-wider text-challonge-muted">
                    <th className="w-10 px-2 py-3" aria-label="Порядок" />
                    <th className="px-3 py-3">Сид</th>
                    <th className="px-3 py-3">Имя</th>
                    <th className="px-3 py-3 text-right">Действия</th>
                  </tr>
                </thead>
                <tbody>
                  <SortableContext
                    items={participants.map((p) => p.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {participants.map((p, i) => (
                      <SortableRow
                        key={p.id}
                        participant={p}
                        index={i}
                        editingId={editingId}
                        setEditingId={setEditingId}
                        editDraft={editDraft}
                        setEditDraft={setEditDraft}
                        onRename={onRename}
                        onRemove={onRemove}
                      />
                    ))}
                  </SortableContext>
                </tbody>
              </table>
            </DndContext>
          </div>
        )}
      </div>
    </div>
  );
}
