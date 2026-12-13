
import React, { useEffect, useRef, useState } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

import logo1 from "../assets/images/logo1.png";
import logo2 from "../assets/images/logo2.png";

import "./SchoolHomeworkSheet.css";

const NEW_SHEET_DRAFT_KEY = "aura-homework-draft-new";

export type SheetRow = {
  rowId: number;
  subject: string;
  classwork: string;
  homework: string;
};

export type SheetAssignmentUpdate = {
  sheetId: string;
  dueDate: string;
  className: string;
  section: string;
  photo: string;
  photoDescription: string;
  rows: SheetRow[];
};

export type SavedSheetData = {
  sheetId: string;
  dueDate: string;
  className: string;
  section: string;
  photo: string;
  photoDescription: string;
  rows: SheetRow[];
};

type SheetDraft = {
  sheetId: string;
  dueDate: string;
  className: string;
  section: string;
  photo: string;
  photoDescription: string;
  rows: SheetRow[];
};

type SchoolHomeworkSheetProps = {
  onAssignmentsChange: (update: SheetAssignmentUpdate) => void;
  onSheetDelete: (sheetId: string) => void;
  initialData?: SavedSheetData;
  startInEdit?: boolean;
  onCancel?: () => void;
};

const CLASS_OPTIONS = [
  "Nursery",
  "Jr.KG",
  "Sr.KG",
  "1ˢᵗ",
  "2ⁿᵈ",
  "3ʳᵈ",
  "4ᵗʰ",
  "5ᵗʰ",
  "6ᵗʰ",
  "7ᵗʰ",
  "8ᵗʰ",
  "9ᵗʰ",
  "10ᵗʰ",
];

const SECTION_OPTIONS = [
  "Explorer",
  "Inquirer",
  "Discoverer",
];

const getToday = () =>
  new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 10);

const makeSheetId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `sheet-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const createRow = (): SheetRow => ({
  rowId: Date.now() + Math.floor(Math.random() * 100000),
  subject: "",
  classwork: "",
  homework: "",
});

const getDraftKey = (sheetId?: string) =>
  sheetId
    ? `aura-homework-draft-${sheetId}`
    : NEW_SHEET_DRAFT_KEY;

const loadSheetDraft = (
  sheetId?: string
): SheetDraft | null => {
  try {
    const saved = localStorage.getItem(
      getDraftKey(sheetId)
    );

    if (!saved) return null;

    const parsed = JSON.parse(saved);

    if (
      !parsed ||
      !Array.isArray(parsed.rows) ||
      typeof parsed.sheetId !== "string"
    ) {
      return null;
    }

    if (sheetId && parsed.sheetId !== sheetId) {
      return null;
    }

    return parsed as SheetDraft;
  } catch (error) {
    console.error(
      "Unable to restore homework draft:",
      error
    );

    return null;
  }
};

const formatDate = (date: string) => {
  if (!date) return "";

  const [year, month, day] = date.split("-");

  return `${day}/${month}/${year}`;
};

const formatDay = (date: string) => {
  if (!date) return "";

  return new Date(
    `${date}T00:00:00`
  ).toLocaleDateString("en-US", {
    weekday: "long",
  });
};

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      try {
        const maxDimension = 1600;

        const scale = Math.min(
          1,
          maxDimension /
            Math.max(image.width, image.height)
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error(
            "Could not process the image."
          );
        }

        context.fillStyle = "#ffffff";

        context.fillRect(
          0,
          0,
          canvas.width,
          canvas.height
        );

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        const compressed = canvas.toDataURL(
          "image/jpeg",
          0.78
        );

        URL.revokeObjectURL(objectUrl);

        resolve(compressed);
      } catch (error) {
        URL.revokeObjectURL(objectUrl);
        reject(error);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);

      reject(
        new Error(
          "Could not read the selected image."
        )
      );
    };

    image.src = objectUrl;
  });
}

const SchoolHomeworkSheet: React.FC<
  SchoolHomeworkSheetProps
> = ({
  onAssignmentsChange,
  onSheetDelete,
  initialData,
  startInEdit = false,
  onCancel,
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);

  const cameraInputRef =
    useRef<HTMLInputElement>(null);

  const galleryInputRef =
    useRef<HTMLInputElement>(null);

  // Restore the appropriate unfinished draft.
  const [restoredDraft] = useState(() =>
    loadSheetDraft(initialData?.sheetId)
  );

  // Restore the original sheet ID when reopening a draft.
  const [sheetId] = useState(
    () =>
      initialData?.sheetId ??
      restoredDraft?.sheetId ??
      makeSheetId()
  );

  // Restore the date.
  const [selectedDate, setSelectedDate] =
    useState(
      () =>
        restoredDraft?.dueDate ??
        initialData?.dueDate ??
        getToday()
    );

  // Restore the class.
  const [className, setClassName] = useState(
    () =>
      restoredDraft?.className ??
      initialData?.className ??
      "Nursery"
  );

  // Restore the section.
  const [section, setSection] = useState(
    () =>
      restoredDraft?.section ??
      initialData?.section ??
      "Explorer"
  );

  // Restore all subject rows.
  const [rows, setRows] = useState<SheetRow[]>(
    () => {
      const savedRows =
        restoredDraft?.rows ??
        initialData?.rows;

      if (savedRows?.length) {
        return savedRows.map((row, index) => ({
          rowId: row.rowId ?? index + 1,
          subject: row.subject ?? "",
          classwork: row.classwork ?? "",
          homework: row.homework ?? "",
        }));
      }

      return [createRow()];
    }
  );

  // Restore the attached photograph.
  const [photo, setPhoto] = useState(
    () =>
      restoredDraft?.photo ??
      initialData?.photo ??
      ""
  );

  // Restore the photograph description.
  const [photoDescription, setPhotoDescription] =
    useState(
      () =>
        restoredDraft?.photoDescription ??
        initialData?.photoDescription ??
        ""
    );

  // Automatically open the editor when a draft exists.
  const [isEditing, setIsEditing] = useState(
    () =>
      startInEdit ||
      !initialData ||
      Boolean(restoredDraft)
  );

  const [isExpanded, setIsExpanded] =
    useState(false);

  const [showPhotoOptions, setShowPhotoOptions] =
    useState(false);

  const [showPhotoPreview, setShowPhotoPreview] =
    useState(false);

  const [showPreview, setShowPreview] =
    useState(false);

  const [isDownloading, setIsDownloading] =
    useState(false);

  const hasSavedSheet = Boolean(initialData);

  const formattedDate = formatDate(selectedDate);

  const selectedDay = formatDay(selectedDate);

  const validRows = rows.filter(
    (row) =>
      row.subject.trim() ||
      row.classwork.trim() ||
      row.homework.trim()
  );

  // Automatically save unfinished homework.
  useEffect(() => {
    if (!isEditing) return;

    const hasContent =
      validRows.length > 0 ||
      Boolean(photo) ||
      Boolean(photoDescription.trim()) ||
      selectedDate !== getToday() ||
      className !== "Nursery" ||
      section !== "Explorer";

    const draftKey = getDraftKey(
      initialData ? sheetId : undefined
    );

    if (!hasContent) {
      try {
        localStorage.removeItem(draftKey);
      } catch (error) {
        console.error(
          "Unable to clear empty draft:",
          error
        );
      }

      return;
    }

    const draft: SheetDraft = {
      sheetId,
      dueDate: selectedDate,
      className,
      section,
      photo,
      photoDescription,
      rows,
    };

    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify(draft)
      );
    } catch (error) {
      console.error(
        "Unable to save homework draft:",
        error
      );
    }
  }, [
    isEditing,
    sheetId,
    selectedDate,
    className,
    section,
    rows,
    photo,
    photoDescription,
    initialData,
  ]);

  // Remove the current unfinished draft.
  const clearCurrentDraft = () => {
    try {
      localStorage.removeItem(
        getDraftKey(
          initialData ? sheetId : undefined
        )
      );
    } catch (error) {
      console.error(
        "Unable to clear homework draft:",
        error
      );
    }
  };

  // Update an individual subject row.
  const updateRow = (
    rowId: number,
    field: keyof Omit<SheetRow, "rowId">,
    value: string
  ) => {
    setRows((current) =>
      current.map((row) =>
        row.rowId === rowId
          ? { ...row, [field]: value }
          : row
      )
    );
  };

  // Add another lecture.
  const addRow = () => {
    setRows((current) => [
      ...current,
      createRow(),
    ]);
  };

  // Remove a lecture.
  const removeRow = (rowId: number) => {
    setRows((current) =>
      current.length > 1
        ? current.filter(
            (row) => row.rowId !== rowId
          )
        : current
    );
  };

  // Upload a photograph from camera or gallery.
  const handlePhotoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert(
        "Please select an image smaller than 10 MB."
      );

      event.target.value = "";
      return;
    }

    try {
      const compressed = await compressImage(file);

      setPhoto(compressed);
      setShowPhotoOptions(false);
    } catch (error) {
      console.error(
        "Photo upload failed:",
        error
      );

      alert(
        "Unable to upload this photo. Please try another image."
      );
    }

    event.target.value = "";
  };

  // Save the homework sheet.
  const saveHomework = () => {
    if (!selectedDate) {
      alert("Please select a date.");
      return;
    }

    const cleanedRows = rows
      .filter(
        (row) =>
          row.subject.trim() ||
          row.classwork.trim() ||
          row.homework.trim()
      )
      .map((row) => ({
        ...row,
        subject: row.subject.trim(),
        classwork: row.classwork.trim(),
        homework: row.homework.trim(),
      }));

    if (!cleanedRows.length && !photo) {
      alert(
        "Please enter at least one subject, classwork or homework detail, or attach a photo."
      );

      return;
    }

    const update: SheetAssignmentUpdate = {
      sheetId,
      dueDate: selectedDate,
      className,
      section,
      photo,
      photoDescription: photoDescription.trim(),
      rows: cleanedRows,
    };

    // Remove the unfinished draft before saving.
    clearCurrentDraft();

    onAssignmentsChange(update);

    setIsEditing(false);
    setIsExpanded(true);
  };

  // Delete a homework sheet.
  const deleteSheet = () => {
    if (
      !window.confirm(
        "Are you sure you want to delete this homework sheet?"
      )
    ) {
      return;
    }

    // Also remove any unfinished changes.
    clearCurrentDraft();

    if (hasSavedSheet) {
      onSheetDelete(sheetId);
    } else {
      onCancel?.();
    }
  };

  // Cancel editing or creating.
  const cancelEditing = () => {
    clearCurrentDraft();

    if (hasSavedSheet) {
      setIsEditing(false);
    } else {
      onCancel?.();
    }
  };

  // Content used by the preview and downloads.
  const paperContent = (
    <>
      <div className="school-sheet-paper-header">
        <img src={logo1} alt="School logo" />

        <div>
          <h1>Creative English School</h1>
          <span>Homework Planner</span>
          <div />
        </div>

        <img src={logo2} alt="School logo" />
      </div>

      <div className="school-sheet-paper-details">
        <p>
          <strong>Date:</strong> {formattedDate}
        </p>

        <p>
          <strong>Class:</strong> {className}
        </p>

        <p>
          <strong>Day:</strong> {selectedDay}
        </p>

        <p>
          <strong>Section:</strong> {section}
        </p>
      </div>

      <table className="school-sheet-output-table">
        <thead>
          <tr>
            <th>No.</th>
            <th>Subject</th>
            <th>Classwork</th>
            <th>Homework</th>
          </tr>
        </thead>

        <tbody>
          {validRows.map((row, index) => (
            <tr key={row.rowId}>
              <td>{index + 1}</td>

              <td className="school-sheet-output-subject">
                {row.subject}
              </td>

              <td>{row.classwork}</td>

              <td>{row.homework}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {photo && (
        <div className="school-sheet-paper-photo">
          <img
            src={photo}
            alt="Attached homework"
          />

          {photoDescription.trim() && (
            <div className="school-sheet-paper-photo-description">
              <strong>Photo Description:</strong>

              <p>{photoDescription}</p>
            </div>
          )}
        </div>
      )}
    </>
  );

  // Prepare the school sheet for image capture.
  const captureSheet = async () => {
    const element = sheetRef.current;

    if (!element) {
      throw new Error(
        "The school sheet is not ready for capture."
      );
    }

    await document.fonts.ready;

    const images = Array.from(
      element.querySelectorAll("img")
    );

    await Promise.all(
      images.map((image) =>
        image.decode().catch(() => undefined)
      )
    );

    return html2canvas(element, {
      scale: 3,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
      imageTimeout: 15000,
      width: element.scrollWidth,
      height: element.scrollHeight,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });
  };

  // Download PDF.
  const downloadPDF = async () => {
    if (isDownloading) return;

    setIsDownloading(true);

    try {
      const canvas = await captureSheet();

      const imageData = canvas.toDataURL(
        "image/jpeg",
        0.98
      );

      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth =
        pdf.internal.pageSize.getWidth();

      const pageHeight =
        pdf.internal.pageSize.getHeight();

      const imageWidth = pageWidth;

      const imageHeight =
        (canvas.height * imageWidth) /
        canvas.width;

      const finalWidth = Math.min(
        imageWidth,
        pageWidth
      );

      const finalHeight = Math.min(
        imageHeight,
        pageHeight
      );

      const x = (pageWidth - finalWidth) / 2;

      pdf.addImage(
        imageData,
        "JPEG",
        x,
        0,
        finalWidth,
        finalHeight
      );

      pdf.save(
        `Creative_English_School_Homework_${selectedDate}.pdf`
      );
    } catch (error) {
      console.error(
        "PDF generation failed:",
        error
      );

      alert(
        "Unable to generate PDF. Please try again."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  // Download JPG.
  const downloadJPG = async () => {
    if (isDownloading) return;

    setIsDownloading(true);

    try {
      const canvas = await captureSheet();

      const link = document.createElement("a");

      link.download =
        `Creative_English_School_Homework_${selectedDate}.jpg`;

      link.href = canvas.toDataURL(
        "image/jpeg",
        0.98
      );

      link.click();
    } catch (error) {
      console.error(
        "JPG generation failed:",
        error
      );

      alert(
        "Unable to generate JPG. Please try again."
      );
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="school-sheet-container">

      {/* SAVED HOMEWORK CARD */}

      {hasSavedSheet && (
        <article className="school-sheet-saved-card">

          <button
            type="button"
            className="school-sheet-card-toggle"
            onClick={() =>
              setIsExpanded((current) => !current)
            }
            aria-expanded={isExpanded}
          >
            <span className="school-sheet-card-icon">
              📚
            </span>

            <span className="school-sheet-card-heading">
              <strong>
                {selectedDay}, {formattedDate}
              </strong>

              <small>
                {className} · {section}
              </small>
            </span>

            <span className="school-sheet-chevron">
              {isExpanded ? "⌃" : "⌄"}
            </span>
          </button>

          {isExpanded && (
            <div className="school-sheet-expanded">

              <div className="school-sheet-summary">

                <div>
                  <strong>Date</strong>
                  <span>{formattedDate}</span>
                </div>

                <div>
                  <strong>Class</strong>
                  <span>{className}</span>
                </div>

                <div>
                  <strong>Section</strong>
                  <span>{section}</span>
                </div>

                <div>
                  <strong>Lectures</strong>
                  <span>{validRows.length}</span>
                </div>

              </div>

              <div className="school-sheet-saved-table-wrap">

                <table className="school-sheet-saved-table">

                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Subject</th>
                      <th>Classwork</th>
                      <th>Homework</th>
                    </tr>
                  </thead>

                  <tbody>
                    {validRows.map((row, index) => (
                      <tr key={row.rowId}>
                        <td>{index + 1}</td>
                        <td>{row.subject}</td>
                        <td>{row.classwork}</td>
                        <td>{row.homework}</td>
                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>

              {photo && (
                <div className="school-sheet-saved-photo-block">

                  <button
                    type="button"
                    className="school-sheet-saved-photo"
                    onClick={() =>
                      setShowPhotoPreview(true)
                    }
                  >
                    <img
                      src={photo}
                      alt="Homework attachment"
                    />

                    <span>
                      View attached photo
                    </span>
                  </button>

                  {photoDescription.trim() && (
                    <div className="school-sheet-saved-description">
                      <strong>
                        Photo Description
                      </strong>

                      <p>{photoDescription}</p>
                    </div>
                  )}

                </div>
              )}

              <div className="school-sheet-card-actions">

                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                >
                  ✏️ Edit
                </button>

                <button
                  type="button"
                  onClick={downloadJPG}
                  disabled={isDownloading}
                >
                  🖼 Download JPG
                </button>

                <button
                  type="button"
                  onClick={downloadPDF}
                  disabled={isDownloading}
                >
                  📄 Download PDF
                </button>

                <button
                  type="button"
                  className="school-sheet-card-delete"
                  onClick={deleteSheet}
                >
                  🗑 Delete
                </button>

              </div>

            </div>
          )}

        </article>
      )}

      {/* HOMEWORK EDITOR */}

      {isEditing && (
        <>

          <div className="school-sheet-heading">

            <span className="school-sheet-eyebrow">
              CREATIVE ENGLISH SCHOOL
            </span>

            <h2>
              {hasSavedSheet
                ? "Edit Homework Sheet"
                : "Create Homework"}
            </h2>

            <p>
              Enter the class details and add your
              subject-wise classwork and homework.
            </p>

          </div>

          <div className="school-sheet-editor">

            <h3>Class Details</h3>

            <div className="school-sheet-fields">

              <label>
                Date

                <input
                  type="date"
                  value={selectedDate}
                  onChange={(event) =>
                    setSelectedDate(event.target.value)
                  }
                />
              </label>

              <label>
                Class

                <select
                  value={className}
                  onChange={(event) =>
                    setClassName(event.target.value)
                  }
                >
                  {CLASS_OPTIONS.map((item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Section

                <select
                  value={section}
                  onChange={(event) =>
                    setSection(event.target.value)
                  }
                >
                  {SECTION_OPTIONS.map((item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </label>

            </div>

            {/* SUBJECT DETAILS */}

            <div className="school-sheet-table-heading">

              <h3>Subject Details</h3>

              <button
                type="button"
                onClick={addRow}
              >
                + Add Lecture
              </button>

            </div>

            <div className="school-sheet-table-scroll">

              <table className="school-sheet-input-table">

                <thead>
                  <tr>
                    <th>No.</th>
                    <th>Subject</th>
                    <th>Classwork</th>
                    <th>Homework</th>
                  </tr>
                </thead>

                <tbody>

                  {rows.map((row, index) => (

                    <tr key={row.rowId}>

                      <td className="school-sheet-row-number">

                        <span>{index + 1}</span>

                        <button
                          type="button"
                          className="school-sheet-row-remove"
                          onClick={() =>
                            removeRow(row.rowId)
                          }
                          disabled={rows.length === 1}
                          title="Remove lecture"
                          aria-label={`Remove lecture ${index + 1}`}
                        >
                          Remove
                        </button>

                      </td>

                      <td>
                        <textarea
                          value={row.subject}
                          onChange={(event) =>
                            updateRow(
                              row.rowId,
                              "subject",
                              event.target.value
                            )
                          }
                          placeholder="Subject"
                        />
                      </td>

                      <td>
                        <textarea
                          value={row.classwork}
                          onChange={(event) =>
                            updateRow(
                              row.rowId,
                              "classwork",
                              event.target.value
                            )
                          }
                          placeholder="Enter classwork"
                        />
                      </td>

                      <td>
                        <textarea
                          value={row.homework}
                          onChange={(event) =>
                            updateRow(
                              row.rowId,
                              "homework",
                              event.target.value
                            )
                          }
                          placeholder="Enter homework"
                        />
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            {/* PHOTO UPLOAD */}

            <div className="school-sheet-photo-control">

              <div className="school-sheet-photo-heading">

                <div>
                  <h3>Attach Photo (Optional)</h3>

                  <p>
                    Take a photo or select one from
                    your gallery.
                  </p>
                </div>

                <button
                  type="button"
                  className="school-sheet-photo-icon"
                  onClick={() =>
                    setShowPhotoOptions(
                      (current) => !current
                    )
                  }
                  aria-label="Open photo options"
                >
                  📷
                </button>

              </div>

              {showPhotoOptions && (
                <div className="school-sheet-photo-options">

                  <button
                    type="button"
                    onClick={() =>
                      cameraInputRef.current?.click()
                    }
                  >
                    📷 Take Photo
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      galleryInputRef.current?.click()
                    }
                  >
                    🖼 Choose from Gallery
                  </button>

                  {photo && (
                    <button
                      type="button"
                      className="school-sheet-photo-remove"
                      onClick={() => {
                        setPhoto("");
                        setPhotoDescription("");
                      }}
                    >
                      ✕ Remove Photo
                    </button>
                  )}

                </div>
              )}

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoUpload}
                hidden
              />

              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                hidden
              />

              {photo && (
                <>

                  <div className="school-sheet-photo-attached">

                    <img
                      src={photo}
                      alt="Selected homework"
                    />

                    <span>
                      ✓ Photo attached
                    </span>

                  </div>

                  <label className="school-sheet-photo-description-field">

                    Photo Description

                    <textarea
                      value={photoDescription}
                      onChange={(event) =>
                        setPhotoDescription(
                          event.target.value
                        )
                      }
                      placeholder="Write a description about the attached photo..."
                      rows={3}
                    />

                  </label>

                </>
              )}

            </div>

            {/* EDITOR ACTIONS */}

            <div className="school-sheet-actions">

              <button
                type="button"
                onClick={() =>
                  setShowPreview(true)
                }
              >
                Preview Sheet
              </button>

              <button
                type="button"
                onClick={downloadJPG}
                disabled={isDownloading}
              >
                Download JPG
              </button>

              <button
                type="button"
                onClick={downloadPDF}
                disabled={isDownloading}
              >
                Download PDF
              </button>

              <button
                type="button"
                className="school-sheet-done"
                onClick={saveHomework}
              >
                ✓ Save Homework
              </button>

              <button
                type="button"
                onClick={cancelEditing}
              >
                {hasSavedSheet
                  ? "Cancel Editing"
                  : "Cancel"}
              </button>

            </div>

          </div>

        </>
      )}

      {/* HIDDEN CAPTURE AREA FOR JPG AND PDF */}

      <div
        className="school-sheet-capture-wrapper"
        aria-hidden="true"
      >
        <div
          className="school-sheet-paper"
          ref={sheetRef}
        >
          {paperContent}
        </div>
      </div>

      {/* HOMEWORK PREVIEW */}

      {showPreview && (
        <div className="school-sheet-preview-overlay">

          <div className="school-sheet-preview-toolbar">

            <strong>
              Homework Sheet Preview
            </strong>

            <button
              type="button"
              onClick={() =>
                setShowPreview(false)
              }
            >
              Close Preview
            </button>

          </div>

          <div className="school-sheet-preview-scroll">

            <div className="school-sheet-paper">
              {paperContent}
            </div>

          </div>

        </div>
      )}

      {/* PHOTO PREVIEW */}

      {showPhotoPreview && photo && (
        <div className="school-sheet-photo-overlay">

          <div className="school-sheet-photo-preview-box">

            <button
              type="button"
              className="school-sheet-photo-close"
              onClick={() =>
                setShowPhotoPreview(false)
              }
            >
              ✕
            </button>

            <h3>
              Attached Homework Photo
            </h3>

            <img
              src={photo}
              alt="Attached homework preview"
            />

            {photoDescription.trim() && (
              <div className="school-sheet-photo-preview-description">

                <strong>
                  Photo Description
                </strong>

                <p>{photoDescription}</p>

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};

export default SchoolHomeworkSheet;
