from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from ai_service.api.routes import router
from ai_service.config import settings
from ai_service.models.registry import models
from ai_service.orchestrator.analyzer import analyzer
from ai_service.services.metrics import metrics
from ai_service.utils.logging import configure_logging, get_logger


configure_logging()
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    logger.info("service_starting", extra={"event": {"preloadModels": settings.preload_models}})
    if settings.preload_models:
        models.preload()
        logger.info("models_preloaded", extra={"event": {"modelVersion": models.fingerprint}})
    yield
    analyzer.shutdown()


app = FastAPI(
    title="Complaint AI Inference Service",
    version=settings.api_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_: Request, exc: RequestValidationError):
    metrics.increment("ai_request_validation_errors_total")
    return JSONResponse(
        status_code=422,
        content={
            "error": {
                "code": "VALIDATION_ERROR",
                "message": "Invalid AI request payload.",
                "details": exc.errors(),
            }
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(_: Request, exc: Exception):
    metrics.increment("ai_unhandled_errors_total")
    logger.exception("unhandled_exception", extra={"event": {"error": str(exc)}})
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "code": "AI_INTERNAL_ERROR",
                "message": "AI service failed unexpectedly.",
            }
        },
    )


app.include_router(router)
