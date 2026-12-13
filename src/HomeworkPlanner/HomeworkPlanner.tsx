
import { useCallback, useEffect, useMemo, useState } from "react";
import "./HomeworkPlanner.css";

import SchoolHomeworkSheet, {
  type SavedSheetData,
  type SheetAssignmentUpdate,
} from "./SchoolHomeworkSheet";

type Homework = {
  id: number;
  sourceSheetId: string;
  dueDate: string;
  completed: boolean;
  sheetData: Omit<SavedSheetData, "sheetId" | "dueDate">;
};

const STORAGE_KEY = "aura-homework";

function loadHomework(): Homework[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    const result: Homework[] = [];

    parsed.forEach((item: any, index: number) => {
      if (!item || !item.sourceSheetId) return;

      const oldData = item.sheetData ?? {};

      let rows = Array.isArray(oldData.rows) ? oldData.rows : [];

      // Preserve compatibility with older subject-based homework records.
      if (rows.length === 0 && item.subject) {
        rows = [
          {
            rowId: Date.now() + index,
            subject: String(item.subject ?? ""),
            classwork: "",
            homework: String(item.title ?? ""),
          },
        ];
      }

      result.push({
        id: Number(item.id ?? Date.now() + index),
        sourceSheetId: String(item.sourceSheetId),
        dueDate: String(item.dueDate ?? oldData.dueDate ?? ""),
        completed: Boolean(item.completed),
        sheetData: {
          className: String(oldData.className ?? "Nursery"),
          section: String(oldData.section ?? "Explorer"),
          photo: String(oldData.photo ?? ""),
          photoDescription: String(oldData.photoDescription ?? ""),
          rows: rows.map((row: any, rowIndex: number) => ({
            rowId: Number(row.rowId ?? row.id ?? rowIndex + 1),
            subject: String(row.subject ?? ""),
            classwork: String(row.classwork ?? ""),
            homework: String(row.homework ?? ""),
          })),
        },
      });
    });

    // Remove duplicate sheet IDs while keeping the latest record.
    const unique = new Map<string, Homework>();

    result.forEach((item) => {
      unique.set(item.sourceSheetId, item);
    });

    return Array.from(unique.values()).sort((a, b) => b.id - a.id);
  } catch (error) {
    console.error("Unable to load saved homework:", error);
    return [];
  }
}

export default function HomeworkPlanner() {
  const [homework, setHomework] = useState<Homework[]>(loadHomework);
    const [showNewEditor, setShowNewEditor] = useState(() => {
    try {
      return localStorage.getItem("aura-homework-draft-new") !== null;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(homework));
    } catch (error) {
      console.error("Unable to save homework:", error);
      alert(
        "Unable to save homework. Your browser storage may be full. Try using a smaller photo."
      );
    }
  }, [homework]);

  const handleSheetAssignments = useCallback(
    (update: SheetAssignmentUpdate) => {
      setHomework((current) => {
        const existing = current.find(
          (item) => item.sourceSheetId === update.sheetId
        );

        const saved: Homework = {
          id: existing?.id ?? Date.now(),
          sourceSheetId: update.sheetId,
          dueDate: update.dueDate,
          completed: existing?.completed ?? false,
          sheetData: {
            className: update.className,
            section: update.section,
            photo: update.photo,
            photoDescription: update.photoDescription,
            rows: update.rows,
          },
        };

        if (existing) {
          return current
            .map((item) =>
              item.sourceSheetId === update.sheetId ? saved : item
            )
            .sort((a, b) => b.id - a.id);
        }

        return [saved, ...current].sort((a, b) => b.id - a.id);
      });

      setShowNewEditor(false);
    },
    []
  );

  const handleSheetDelete = useCallback((sheetId: string) => {
    setHomework((current) =>
      current.filter((item) => item.sourceSheetId !== sheetId)
    );
  }, []);

  const sortedHomework = useMemo(
    () => [...homework].sort((a, b) => b.id - a.id),
    [homework]
  );

  const totalCount = homework.length;
  const completedCount = homework.filter((item) => item.completed).length;
  const pendingCount = totalCount - completedCount;

  return (
    <section className="homework-planner">
      <header className="planner-header">
        <p className="planner-eyebrow">AURA • STUDENT SPACE</p>
        <h1>Homework Planner</h1>
        <p className="planner-subtitle">
          Create, organize and manage your school homework sheets.
        </p>
      </header>

      <div className="planner-stats">
        <article className="planner-stat">
          <span>Total homework sheets</span>
          <strong>{totalCount}</strong>
        </article>

        <article className="planner-stat">
          <span>Pending</span>
          <strong>{pendingCount}</strong>
        </article>

        <article className="planner-stat">
          <span>Completed</span>
          <strong>{completedCount}</strong>
        </article>
      </div>

      <div className="planner-create-card">
        <div>
          <span className="planner-create-eyebrow">
            CREATIVE ENGLISH SCHOOL
          </span>
          <h2>Create Homework</h2>
          <p>
            Add class details, subject-wise classwork and homework, and an
            optional photo.
          </p>
        </div>

        <button
          type="button"
          className="planner-create-button"
          onClick={() => setShowNewEditor(true)}
          disabled={showNewEditor}
        >
          + Create Homework
        </button>
      </div>

      {showNewEditor && (
        <div className="planner-editor-area">
          <SchoolHomeworkSheet
            key="new-homework-sheet"
            startInEdit
            onAssignmentsChange={handleSheetAssignments}
            onSheetDelete={handleSheetDelete}
            onCancel={() => setShowNewEditor(false)}
          />
        </div>
      )}

      <div className="planner-saved-homework">
        <div className="planner-list-heading">
          <div>
            <p className="planner-eyebrow">YOUR RECORDS</p>
            <h2>Saved Homework</h2>
          </div>

          <span className="planner-task-count">
            {totalCount} {totalCount === 1 ? "sheet" : "sheets"}
          </span>
        </div>

        {sortedHomework.length === 0 ? (
          <div className="planner-empty-state">
            <span className="planner-empty-icon">📚</span>
            <h3>No homework sheets yet</h3>
            <p>Your saved school homework sheets will appear here.</p>
          </div>
        ) : (
          <div className="planner-homework-list">
            {sortedHomework.map((item) => {
              const initialData: SavedSheetData = {
                sheetId: item.sourceSheetId,
                dueDate: item.dueDate,
                className: item.sheetData.className,
                section: item.sheetData.section,
                photo: item.sheetData.photo,
                photoDescription: item.sheetData.photoDescription ?? "",
                rows: item.sheetData.rows,
              };

              return (
                <SchoolHomeworkSheet
                  key={item.sourceSheetId}
                  initialData={initialData}
                  onAssignmentsChange={handleSheetAssignments}
                  onSheetDelete={handleSheetDelete}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
