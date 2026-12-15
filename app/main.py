from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from routes.animais import router as animais_router
from routes.adocoes import router as adocoes_router

PROJECT_DIR = Path(__file__).resolve().parent.parent

app = FastAPI(
    title="API Adocao de Animais",
    version="1.0.0",
    description="API REST para gerenciamento de animais disponiveis para adocao e registro de adocoes.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/css", StaticFiles(directory=PROJECT_DIR / "css"), name="css")
app.mount("/js", StaticFiles(directory=PROJECT_DIR / "js"), name="js")

app.include_router(animais_router)
app.include_router(adocoes_router)


@app.get("/", include_in_schema=False)
def pagina_inicial():
    return FileResponse(PROJECT_DIR / "index.html")


@app.get("/api", tags=["Inicio"], summary="Status da API")
def inicio():
    return {"mensagem": "API de Adocao de Animais em execucao."}
