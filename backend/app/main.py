"""Application factory. Run with:  uvicorn app.main:create_app --factory --reload"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import Settings, get_settings
from .db import Base, make_engine, make_session_factory
from .auth_routes import router as auth_router
from .errors import install_error_handlers
from .models import seed_roles
from .routes import router
from .storage import LocalStorage

DESCRIPTION = (
    "DermAI backend. Log in, create a case, upload an image to it, retrieve it. Case status `uploaded` means "
    "the image is stored. "
    "**No AI analysis exists yet**: nothing in this API returns a prediction. "
    "Research/decision-support software, not a medical diagnostic system."
)


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    engine = make_engine(settings.database_url)

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        Base.metadata.create_all(engine)  # simple for now; migrations (Alembic) are a later decision
        with app.state.session_factory() as session:
            seed_roles(session)
        yield
        engine.dispose()

    app = FastAPI(title="DermAI API", version="0.1.0", description=DESCRIPTION, lifespan=lifespan)
    app.state.settings = settings
    app.state.engine = engine
    app.state.session_factory = make_session_factory(engine)
    app.state.storage = LocalStorage(settings.storage_dir)
    install_error_handlers(app)
    if settings.cors_origins:  # lets the React dev server (another port) call this API from the browser
        app.add_middleware(CORSMiddleware, allow_origins=list(settings.cors_origins),
                           allow_methods=["*"], allow_headers=["*"])
    app.include_router(auth_router)
    app.include_router(router)
    return app
