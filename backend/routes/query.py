import logging

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from schemas.models import QueryRequest, QueryResponse
from services.rag_service import query_documents, stream_query_documents
from services.rate_limit import query_limiter

router = APIRouter()
logger = logging.getLogger(__name__)

GENERIC_ERROR = "Something went wrong while processing your question. Please try again."

# ── Non-streaming endpoint — kept for simple integrations / testing ──────────
@router.post("/query", response_model=QueryResponse, dependencies=[Depends(query_limiter)])
async def query_endpoint(request: QueryRequest):
    try:
        result = await query_documents(
            request.question,
            request.namespace,
            request.provider,
            request.model
        )
        return QueryResponse(
            answer=result["answer"],
            sources=result["sources"]
        )
    except Exception:
        # full traceback goes to the server logs, the client gets a generic message
        logger.exception("Unexpected error in /query/query")
        raise HTTPException(status_code=500, detail=GENERIC_ERROR)


# ── Streaming endpoint — SSE, used by the chat UI ─────────────────────────────
@router.post("/stream", dependencies=[Depends(query_limiter)])
async def query_stream_endpoint(request: QueryRequest):
    return StreamingResponse(
        stream_query_documents(
            request.question,
            request.namespace,
            request.provider,
            request.model
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )