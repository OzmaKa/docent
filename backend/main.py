from routes.ingest import router as ingest_router
from routes.query import router as query_router
from services.ingest_service import get_pinecone_index
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Doc Assistant API")

# Origins allowed to call this API from a browser.
# Firebase Hosting serves the same site on both .web.app and .firebaseapp.com
ALLOWED_ORIGINS = [
    "https://docent-docs.web.app",
    "https://docent-docs.firebaseapp.com",
    "http://localhost:3000",   # Vite dev server
    "http://127.0.0.1:3000",
]


@app.on_event("startup")
async def startup_event():
    get_pinecone_index()
    print("Pinecone index ready")


# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,  # frontend doesn't use cookies/auth headers yet
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

# mount routes
app.include_router(ingest_router, prefix="/ingest", tags=["ingest"])
app.include_router(query_router, prefix="/query", tags=["query"])


# health check
@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# run with: python -m uvicorn main:app --reload