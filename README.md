Features
1. Document Upload Module

Drag-and-drop upload (Frontend)

File validation (size, type)

Auto-detect MIME type on backend

Secure file storage on server

Real-time document list updates via Socket.IO

2. OCR & Text Extraction

PDF text parsing using pdf-parse

Image OCR using Tesseract.js

Extraction stored in MongoDB

API:
POST /api/extraction/:id – Run OCR
GET /api/extraction/:id – Fetch extracted text

3. AI-Powered Classification

Supports two ML models:

Hugging Face – BART MNLI

Multi-label zero-shot classification

Labels: Invoice, Legal Contract, Tax Document, Correspondence, General Document

API:
POST /api/classify/:id

OpenAI GPT-4o-mini (Optional)

Natural-language classifier

JSON-based predictable output

Can switch model in service layer

Classification results stored in MongoDB.

4. Intelligent Data Extraction Engine

Date extraction

Amount + currency detection

Company name identification

Tax IDs

Compliance rules

API:
POST /api/analyze/:id

5. Smart Dashboard

Document statistics (daily upload count, type distribution)

Pie charts (Recharts)

Pagination + sorting + filtering

PDF export of statistics

Real-time updates via WebSocket events

6. Document Detail View

Metadata

OCR output

Classification output

Entity extraction & compliance analysis

7. Upload Page

Redirect workflow:

Images → stay on upload page + show OCR option

PDF/Docs → redirect to document detail page

Tech Stack
Frontend

React + Vite

Axios

Recharts

Socket.IO client

Backend

Node.js + Express

MongoDB + Mongoose

Multer (file uploads)

pdf-parse

tesseract.js

Hugging Face Inference API

OpenAI API

Socket.IO

Centralized error handler middleware


Run Locally
Backend
cd server
npm install
npm run dev

Frontend
cd client
npm install
npm run dev


Both apps will auto-reload.

API Endpoints Summary
Documents

POST	/api/documents/upload	
GET	/api/documents	
GET	/api/documents/getDocumentsPaginated

Extraction

| POST | /api/extraction/:id | Run OCR |
| GET | /api/extraction/:id | Fetch extracted text |

Classification

| POST | /api/classify/:id | HF/OpenAI classification |
| GET | /api/classify/:id | Fetch classification result |

Analysis

| POST | /api/analyze/:id | Extract entities & compliance |

Stats

| GET | /api/stats | Dashboard stats |
| GET | /api/stats/documents | Paginated documents for dashboard |

Security Features

File type checking

MIME sniffing

Rate limiting (express-rate-limit)

Helmet for headers

Centralized error handler