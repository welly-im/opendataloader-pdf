# OpenDataLoader PDF Converter — Product Requirements Document

## 1. Executive Summary

### Problem Statement

Developer yang bekerja dengan pipeline RAG/LLM atau data processing sering perlu mengkonversi dokumen PDF menjadi format terstruktur (Markdown, JSON). Proses ini biasanya memerlukan scripting manual, CLI yang repetitif, atau tool berbayar — tidak ada solusi visual yang cepat dan mendukung batch processing.

### Proposed Solution

Membangun **OpenDataLoader PDF Converter** — aplikasi web lokal berbasis **Next.js** yang menyediakan antarmuka drag-and-drop untuk mengupload satu atau banyak file PDF, lalu mengkonversinya menjadi output terstruktur (Markdown dan/atau JSON) menggunakan library **`@opendataloader/pdf`**. Hasil konversi dapat di-preview langsung di browser dan didownload.

### Success Criteria

| KPI | Target |
|-----|--------|
| Konversi berhasil tanpa error untuk PDF digital standar | ≥ 95% |
| Waktu konversi per halaman (mode lokal) | ≤ 1 detik |
| Batch upload mendukung multiple file sekaligus | ≥ 10 file per batch |
| Seluruh format output yang didukung library tersedia | `markdown`, `json`, `html`, `pdf` |
| Aplikasi dapat dijalankan lokal dengan `npm run dev` | ✅ |

---

## 2. User Experience & Functionality

### User Personas

| Persona | Deskripsi | Kebutuhan Utama |
|---------|-----------|-----------------|
| **Dev Data Engineer** | Developer yang membangun pipeline RAG/LLM dan perlu mengekstrak data dari PDF secara terstruktur | Batch conversion, JSON output dengan bounding boxes, cepat |
| **Dev Full-Stack** | Developer yang perlu mengkonversi dokumen internal ke Markdown untuk dokumentasi atau CMS | Markdown output, preview di browser, download cepat |

### User Stories

#### US-01: Upload Single PDF
> **As a** developer, **I want to** drag-and-drop atau browse satu file PDF, **so that** saya bisa mengkonversinya dengan cepat tanpa menulis kode.

**Acceptance Criteria:**
- [ ] User dapat drag-and-drop file PDF ke area upload
- [ ] User dapat klik untuk browse file dari file system
- [ ] File yang dipilih menampilkan nama, ukuran, dan jumlah halaman (jika memungkinkan)
- [ ] Validasi file: hanya menerima `.pdf`

---

#### US-02: Batch Upload Multiple PDFs
> **As a** developer, **I want to** mengupload banyak file PDF sekaligus, **so that** saya tidak perlu mengkonversi satu per satu.

**Acceptance Criteria:**
- [ ] User dapat drag-and-drop multiple file sekaligus
- [ ] User dapat memilih multiple file dari file browser
- [ ] Daftar file yang diupload ditampilkan dengan indikator status per file
- [ ] User dapat menghapus file individual dari antrian sebelum konversi
- [ ] Tidak ada batasan jumlah atau ukuran file (sesuai kapasitas sistem)

---

#### US-03: Pilih Format Output
> **As a** developer, **I want to** memilih format output yang diinginkan, **so that** saya hanya mendapatkan format yang saya butuhkan.

**Acceptance Criteria:**
- [ ] Tersedia checkbox/toggle untuk setiap format: `markdown`, `json`, `html`, `pdf`
- [ ] Minimal satu format harus dipilih sebelum konversi dimulai
- [ ] Default format yang terpilih: `markdown` dan `json`
- [ ] Pilihan format persisten selama sesi

---

#### US-04: Proses Konversi
> **As a** developer, **I want to** melihat progress konversi secara real-time, **so that** saya tahu status setiap file.

**Acceptance Criteria:**
- [ ] Tombol "Convert" memulai proses konversi
- [ ] Progress bar atau indikator per file (pending → processing → done/error)
- [ ] Jika ada error pada satu file, file lain tetap diproses
- [ ] Waktu total proses ditampilkan setelah selesai

---

#### US-05: Preview & Download Hasil
> **As a** developer, **I want to** melihat preview hasil konversi dan mendownloadnya, **so that** saya bisa memverifikasi output sebelum digunakan.

**Acceptance Criteria:**
- [ ] Hasil Markdown ditampilkan dengan rendering Markdown yang proper
- [ ] Hasil JSON ditampilkan dengan syntax highlighting dan collapsible tree
- [ ] Tombol download per file per format
- [ ] Tombol "Download All" yang mengunduh semua hasil sebagai ZIP
- [ ] Tombol copy-to-clipboard untuk konten Markdown dan JSON

---

### Non-Goals (Tidak termasuk dalam scope)

- ❌ User authentication / multi-user support
- ❌ Cloud deployment atau remote server
- ❌ Hybrid mode (membutuhkan AI backend terpisah)
- ❌ OCR untuk scanned PDF (membutuhkan hybrid mode)
- ❌ PDF/UA accessibility conversion
- ❌ Database untuk menyimpan riwayat konversi
- ❌ Integrasi dengan LangChain atau framework RAG lainnya

---

## 3. Technical Specifications

### Architecture Overview

```mermaid
graph TB
    subgraph "Browser (Client)"
        A["Upload Area<br/>Drag & Drop + File Browser"] --> B["File Queue Manager"]
        B --> C["Convert Button"]
        C --> D["Progress Tracker"]
        D --> E["Result Viewer<br/>Preview + Download"]
    end

    subgraph "Next.js Server (API Routes)"
        F["POST /api/upload<br/>Menerima file PDF"] --> G["File Storage<br/>(temp directory)"]
        G --> H["POST /api/convert<br/>Menjalankan konversi"]
        H --> I["@opendataloader/pdf<br/>convert()"]
        I --> J["Output Files<br/>(temp directory)"]
        J --> K["GET /api/download<br/>Mengirim hasil"]
    end

    C -->|"HTTP POST<br/>multipart/form-data"| F
    D -->|"Polling / SSE"| H
    K -->|"File download"| E

    subgraph "System Requirements"
        L["Java 11+ (JVM)"]
        M["Node.js 20+"]
    end

    I --> L
```

### Tech Stack

| Layer | Technology | Alasan |
|-------|------------|--------|
| **Framework** | Next.js 15 (App Router) | Full-stack React framework, API Routes built-in |
| **Runtime** | Node.js 20+ | Requirement dari `@opendataloader/pdf` |
| **PDF Processing** | `@opendataloader/pdf` | Library inti untuk konversi |
| **Styling** | Vanilla CSS | Kontrol penuh, no dependency |
| **File Handling** | `formidable` atau built-in `FormData` | Parsing multipart upload |
| **ZIP Generation** | `archiver` atau `jszip` | Bundling hasil download |
| **Markdown Rendering** | `react-markdown` + `rehype-highlight` | Preview Markdown di browser |
| **JSON Viewer** | Custom collapsible tree component | Preview JSON terstruktur |

### API Endpoints

#### `POST /api/upload`
Menerima file PDF via multipart/form-data, menyimpan ke temp directory.

```typescript
// Request: multipart/form-data with field "files" (multiple)
// Response:
{
  "files": [
    {
      "id": "uuid-1",
      "name": "document.pdf",
      "size": 1048576,
      "path": "/tmp/uploads/uuid-1/document.pdf"
    }
  ]
}
```

#### `POST /api/convert`
Menjalankan konversi menggunakan `@opendataloader/pdf`.

```typescript
// Request:
{
  "fileIds": ["uuid-1", "uuid-2"],
  "formats": ["markdown", "json"]  // subset of: markdown, json, html, pdf
}

// Response (streamed via SSE atau polling):
{
  "status": "processing",
  "results": [
    {
      "fileId": "uuid-1",
      "fileName": "document.pdf",
      "status": "done",       // "pending" | "processing" | "done" | "error"
      "outputs": {
        "markdown": "/api/download/uuid-1/document.md",
        "json": "/api/download/uuid-1/document.json"
      }
    }
  ]
}
```

#### `GET /api/download/[fileId]/[filename]`
Mengirim file hasil konversi.

#### `GET /api/download-all/[batchId]`
Mengirim semua hasil sebagai ZIP archive.

### Integrasi `@opendataloader/pdf`

Berdasarkan dokumentasi Node.js, konversi dilakukan dengan:

```typescript
import { convert } from "@opendataloader/pdf";

await convert(["path/to/document.pdf"], {
  outputDir: "path/to/output",
  format: "json,markdown",    // format yang dipilih user
  quiet: true,                // suppress JVM output
});
```

**Key considerations:**
- Setiap `convert()` call men-spawn JVM process → batch semua file dalam satu call untuk performa optimal
- Parameter `format` menerima string comma-separated: `"json,markdown,html,pdf"`
- Output ditulis ke `outputDir` dengan nama file yang sama + extension sesuai format

### `convert()` Options yang Diekspos ke User

| Option | Type | Default | Deskripsi |
|--------|------|---------|-----------|
| `format` | `string` | `"markdown,json"` | Format output yang diinginkan |
| `pages` | `string` | semua | Range halaman, e.g. `"1-5"` |
| `keepLineBreaks` | `boolean` | `false` | Pertahankan line breaks dalam teks |
| `includeHeaderFooter` | `boolean` | `false` | Sertakan header/footer |
| `imageOutput` | `string` | `"external"` | Mode output gambar |
| `imageFormat` | `string` | `"png"` | Format gambar yang diekstrak |
| `threads` | `string` | `"1"` | Jumlah thread paralel |

### JSON Output Schema (dari @opendataloader/pdf)

Output JSON memiliki struktur hierarkis:

```json
{
  "file name": "document.pdf",
  "number of pages": 10,
  "author": "John Doe",
  "title": "Document Title",
  "creation date": "2024-01-01",
  "modification date": "2024-06-01",
  "kids": [
    {
      "type": "page",
      "page number": 1,
      "kids": [
        {
          "type": "heading",
          "id": 1,
          "level": "1",
          "content": "Chapter 1",
          "heading level": 1,
          "bounding box": { ... },
          "font": "Arial",
          "font size": 24
        },
        {
          "type": "paragraph",
          "id": 2,
          "content": "Lorem ipsum...",
          "bounding box": { ... }
        },
        {
          "type": "table",
          "id": 3,
          "number of rows": 5,
          "number of columns": 3,
          "rows": [
            {
              "type": "table row",
              "row number": 1,
              "cells": [
                {
                  "row number": 1,
                  "column number": 1,
                  "row span": 1,
                  "column span": 1,
                  "kids": [...]
                }
              ]
            }
          ]
        },
        {
          "type": "image",
          "id": 4,
          "source": "image_1.png",
          "format": "png",
          "bounding box": { ... }
        }
      ]
    }
  ]
}
```

Element types yang didukung: `page`, `heading`, `paragraph`, `caption`, `list`, `list item`, `table`, `table row`, `image`, `header`, `footer`, `text block`.

---

## 4. UI/UX Specifications

### Layout (Single Page Application)

```
┌─────────────────────────────────────────────────────────┐
│  🔷 OpenDataLoader PDF Converter          [Dark Mode]   │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │                                                 │    │
│  │     📄 Drag & drop PDF files here               │    │
│  │        or click to browse                       │    │
│  │                                                 │    │
│  │     Supports batch upload — no size limit       │    │
│  │                                                 │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│  ── Output Format ──────────────────────────────────    │
│  [✓] Markdown  [✓] JSON  [ ] HTML  [ ] Tagged PDF      │
│                                                         │
│  ── Advanced Options ───────────────────── [▸ Expand]   │
│                                                         │
│  ── File Queue ─────────────────────────────────────    │
│  │ 📄 report.pdf      2.3 MB   ✅ Done      [🗑]  │    │
│  │ 📄 invoice.pdf     540 KB   ⏳ Processing [🗑]  │    │
│  │ 📄 paper.pdf       1.1 MB   ⏸ Pending    [🗑]  │    │
│                                                         │
│  [ 🚀 Convert All ]                [ ⬇ Download All ]  │
│                                                         │
│  ── Results ────────────────────────────────────────    │
│  ┌─────────────────────────────────────────────────┐    │
│  │  [Markdown] [JSON]                    [📋] [⬇]  │    │
│  │                                                 │    │
│  │  # Chapter 1                                    │    │
│  │  Lorem ipsum dolor sit amet...                  │    │
│  │                                                 │    │
│  │  | Col 1 | Col 2 | Col 3 |                      │    │
│  │  |-------|-------|-------|                       │    │
│  │                                                 │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
│  ── System Status ──────────────────────────────────    │
│  Java: ✅ 17.0.2  │  Node: ✅ 20.11.0                  │
└─────────────────────────────────────────────────────────┘
```

### Design System

| Token | Value |
|-------|-------|
| **Primary color** | `hsl(225, 75%, 58%)` — vibrant indigo blue |
| **Accent color** | `hsl(160, 84%, 44%)` — emerald green (success) |
| **Error color** | `hsl(0, 72%, 56%)` — soft red |
| **Background (dark)** | `hsl(225, 25%, 8%)` — deep navy |
| **Surface (dark)** | `hsl(225, 20%, 13%)` — elevated card |
| **Text primary** | `hsl(225, 15%, 92%)` |
| **Border radius** | `12px` (cards), `8px` (buttons), `6px` (inputs) |
| **Font** | Inter (Google Fonts) |
| **Glassmorphism** | `backdrop-filter: blur(16px); background: rgba(255,255,255,0.05)` |

### Interactions & Micro-animations

- **Drag-and-drop zone**: Glow border animation saat file di-hover
- **File queue items**: Slide-in animation saat ditambahkan, fade-out saat dihapus
- **Progress bar**: Animated gradient shimmer saat processing
- **Convert button**: Pulse animation saat ready, disabled state saat processing
- **Tab switching** (Markdown/JSON): Smooth crossfade transition
- **Copy button**: Checkmark animation setelah copy berhasil

---

## 5. Risks & Roadmap

### Phased Rollout

#### Phase 1 — MVP (Current Scope)
- [x] Single & batch PDF upload via drag-and-drop
- [x] Format selection (markdown, json, html, pdf)
- [x] Konversi via `@opendataloader/pdf` di server-side
- [x] Preview hasil (Markdown rendered + JSON tree)
- [x] Download individual file + Download All (ZIP)
- [x] System health check (Java + Node.js version)
- [x] Dark mode UI

#### Phase 2 — Enhanced (Future)
- [ ] Advanced options panel (pages, threads, keepLineBreaks, dll.)
- [ ] Conversion history (localStorage)
- [ ] Hybrid mode support (untuk scanned PDF / complex tables)
- [ ] Side-by-side PDF viewer + result comparison

#### Phase 3 — Scale (Future)
- [ ] Docker containerization (Java + Node bundled)
- [ ] Multi-user support dengan authentication
- [ ] Cloud deployment (Vercel + serverless Java runtime)
- [ ] REST API untuk integrasi programmatic

### Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **Java not installed** on user machine | Aplikasi tidak bisa konversi | Medium | System check di startup + panduan instalasi |
| **JVM startup time** lambat (~2-5s per convert call) | UX terasa lambat | High | Batch semua file dalam satu `convert()` call |
| **File besar (>100MB)** menyebabkan timeout atau OOM | Konversi gagal | Low | Monitoring memory, informasikan user |
| **Temp files** tidak dibersihkan | Disk penuh | Medium | Cleanup otomatis setelah download / on interval |
| **Next.js API route body size limit** (default 4MB) | Upload gagal untuk file besar | High | Konfigurasi `bodyParser.sizeLimit` di route config |

---

## 6. Verification Plan

### Automated Tests

```bash
# 1. Build check
npm run build

# 2. Dev server start
npm run dev

# 3. Upload & convert test (manual via browser)
# - Upload 1 file PDF standar → verify markdown + json output
# - Upload 3 file PDF sekaligus → verify batch processing
# - Download individual file → verify content
# - Download All → verify ZIP contains all outputs
```

### Manual Verification

- Buka `http://localhost:3000` di browser
- Drag-and-drop file PDF → pastikan file muncul di queue
- Pilih format output → klik Convert
- Verify preview Markdown dan JSON
- Download file → verify isi file
- Test error case: upload file non-PDF → pastikan ditolak dengan pesan error

---

## Proposed Changes

### Project Structure

```
d:\Coding\opendataloader-pdf\
├── [NEW] package.json
├── [NEW] next.config.js
├── [NEW] tsconfig.json
├── [NEW] app/
│   ├── [NEW] layout.tsx            # Root layout + font + metadata
│   ├── [NEW] page.tsx              # Main converter page
│   ├── [NEW] globals.css           # Design system + global styles
│   └── [NEW] api/
│       ├── [NEW] upload/route.ts       # File upload endpoint
│       ├── [NEW] convert/route.ts      # Conversion endpoint
│       ├── [NEW] download/[...path]/route.ts  # File download
│       ├── [NEW] download-all/route.ts # ZIP download
│       └── [NEW] health/route.ts       # Java/Node version check
├── [NEW] components/
│   ├── [NEW] UploadZone.tsx        # Drag-and-drop upload area
│   ├── [NEW] FileQueue.tsx         # List of uploaded files
│   ├── [NEW] FormatSelector.tsx    # Output format checkboxes
│   ├── [NEW] ConvertButton.tsx     # Convert action button
│   ├── [NEW] ResultViewer.tsx      # Tab view for Markdown/JSON preview
│   ├── [NEW] JsonTreeView.tsx      # Collapsible JSON tree
│   ├── [NEW] ProgressBar.tsx       # Animated progress indicator
│   └── [NEW] SystemStatus.tsx      # Java/Node health display
├── [NEW] lib/
│   ├── [NEW] converter.ts         # Wrapper around @opendataloader/pdf
│   ├── [NEW] fileManager.ts       # Temp file management + cleanup
│   └── [NEW] types.ts             # TypeScript interfaces
└── [NEW] public/
    └── [NEW] favicon.ico
```
