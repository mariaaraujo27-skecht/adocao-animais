from fastapi import FastAPI
from routes.animais import router as animais_router
from routes.adocoes import router as adocoes_router

app = FastAPI(
    title="API Adoção de Animais",
    version="1.0.0",
    description="API REST para gerenciamento de animais disponíveis para adoção e registro de adoções."
)

app.include_router(animais_router)
app.include_router(adocoes_router)


@app.get("/", tags=["Início"], summary="Status da API")
def inicio():
    return {
        "mensagem": "API de Adoção de Animais em execução.Sucesso."
    }
from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from schemas.animal_schema import AnimalCreate, AnimalResponse

app = FastAPI(
    title="API Adoção de Animais",
    version="1.0.0",
    description="API REST para gerenciamento de animais disponíveis para adoção."
)

animais: dict[int, AnimalResponse] = {}
proximo_id = 1

@app.post("/animais")
def inserir_animal(animal: AnimalCreate):
    global proximo_id
    
    novo_animal = AnimalResponse(
        id=proximo_id,
        nome=animal.nome,
        especie=animal.especie,
        raca=animal.raca,
        idade=animal.idade,
        porte=animal.porte,
        status="Disponível"
    )

    animais[proximo_id] = novo_animal
    proximo_id += 1

    return novo_animal

@app.get("/animais")
def listar_animais():
    return list(animais.values())

@app.get("/animais/{animal_id}")
def buscar_animal(animal_id: int):
    animal = animais.get(animal_id)
    return animal

@app.put("/animais/{animal_id}")
def alterar_animal(animal_id: int, dados: AnimalCreate):
    animal = animais.get(animal_id)    

    animal_atualizado = AnimalResponse(
        id=animal_id,
        nome=dados.nome,
        especie=dados.especie,
        raca=dados.raca,
        idade=dados.idade,
        porte=dados.porte,
        status=animal.status
    )

    animais[animal_id] = animal_atualizado

    return animal_atualizado

@app.delete("/animais/{animal_id}")
def remover_animal(animal_id: int):
    del animais[animal_id]

    return None

@app.get("/")
def inicio():
    return {
        "mensagem": "API de Adoção de Animais em execução."
    }