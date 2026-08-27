"use client";

import { useState } from "react";

export default function UploadPDF() {
  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [uploading, setUploading] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files?.length) {
      setSelectedFile(
        e.target.files[0]
      );

      setMessage("");
    }
  };

  const uploadFile = async () => {
    // =============================
    // Check file
    // =============================

    if (!selectedFile) {
      setMessage(
        "Please select a PDF first."
      );
      return;
    }

    // =============================
    // Get JWT token
    // =============================

    const token =
      localStorage.getItem("token");

    console.log(
      "Token:",
      token
    );

    if (!token) {
      setMessage(
        "Please log in first."
      );
      return;
    }

    // =============================
    // Create FormData
    // =============================

    const formData =
      new FormData();

    formData.append(
      "file",
      selectedFile
    );

    try {
      setUploading(true);
      setMessage("");

      // =============================
      // Upload PDF
      // =============================

      const response =
        await fetch(
          "http://127.0.0.1:8000/upload",
          {
            method: "POST",

            headers: {
              Authorization:
                `Bearer ${token}`,
            },

            body: formData,
          }
        );

      console.log(
        "Upload status:",
        response.status
      );

      // =============================
      // Read response
      // =============================

      const responseText =
        await response.text();

      console.log(
        "Upload response:",
        responseText
      );

      if (!response.ok) {
        throw new Error(
          `Upload failed: ${response.status} - ${responseText}`
        );
      }

      // =============================
      // Parse JSON
      // =============================

      const data =
        JSON.parse(responseText);

      console.log(
        "Upload data:",
        data
      );

      // =============================
      // Check document ID
      // =============================

      if (!data.document_id) {
        throw new Error(
          "Backend did not return document_id."
        );
      }

      // =============================
      // Save document ID
      // =============================

      localStorage.setItem(
        "document_id",
        data.document_id
      );

      console.log(
        "Saved document ID:",
        data.document_id
      );

      // =============================
      // Tell page.tsx about new ID
      // =============================

      window.dispatchEvent(
        new Event(
          "documentUploaded"
        )
      );

      // =============================
      // Success message
      // =============================

      setMessage(
        `✅ ${data.message || "PDF uploaded successfully."}`
      );

      // Clear selected file
      setSelectedFile(null);

    } catch (error) {
      console.error(
        "Upload Error:",
        error
      );

      setMessage(
        error instanceof Error
          ? `❌ ${error.message}`
          : "❌ Upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mt-6 border rounded p-4">

      {/* ============================= */}
      {/* TITLE */}
      {/* ============================= */}

      <h2 className="font-semibold mb-3">
        Upload PDF
      </h2>

      {/* ============================= */}
      {/* FILE INPUT */}
      {/* ============================= */}

      <input
        type="file"
        accept=".pdf,application/pdf"
        onChange={
          handleFileChange
        }
        disabled={uploading}
      />

      {/* ============================= */}
      {/* SELECTED FILE */}
      {/* ============================= */}

      {selectedFile && (
        <p className="mt-2">
          Selected:{" "}
          <span className="font-medium">
            {selectedFile.name}
          </span>
        </p>
      )}

      {/* ============================= */}
      {/* UPLOAD BUTTON */}
      {/* ============================= */}

      <button
        onClick={uploadFile}
        disabled={
          uploading ||
          !selectedFile
        }
        className="mt-3 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
      >
        {uploading
          ? "Uploading..."
          : "Upload"}
      </button>

      {/* ============================= */}
      {/* MESSAGE */}
      {/* ============================= */}

      {message && (
        <p className="mt-3">
          {message}
        </p>
      )}

    </div>
  );
}