from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, status

from database import db
from models.animal import Animal
from schemas.animal_schema import AnimalCreate, AnimalUpdate, AnimalResponse
from schemas.adocao_schema import MensagemSucesso

router = APIRouter(prefix="/animais", tags=["Animais"])


@router.post(
    "",
    response_model=AnimalResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Cadastrar um novo animal",
    description="Cadastra um novo animal para adoção. O ID é gerado automaticamente e o status inicial é 'Disponível'."
)
def cadastrar_animal(animal_data: AnimalCreate):
    novo_animal = Animal(
        nome=animal_data.nome,
        especie=animal_data.especie,
        raca=animal_data.raca,
        idade=animal_data.idade,
        porte=animal_data.porte
    )
    animal_cadastrado = db.cadastrar_animal(novo_animal)
    return animal_cadastrado


@router.get(
    "",
    response_model=List[AnimalResponse],
    status_code=status.HTTP_200_OK,
    summary="Listar todos os animais",
    description="Retorna a lista de todos os animais cadastrados."
)
def listar_animais(status_filtro: Optional[str] = Query(None, alias="status", description="Filtrar por status")):
    return db.listar_animais(status=status_filtro)


@router.get(
    "/{id}",
    response_model=AnimalResponse,
    status_code=status.HTTP_200_OK,
    summary="Consultar um animal pelo ID",
    description="Retorna os dados do animal solicitado. Retorna HTTP 404 caso o animal não exista."
)
def consultar_animal(id: int):
    animal = db.obter_animal_por_id(id)
    if not animal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Animal com ID {id} não encontrado."
        )
    return animal


@router.put(
    "/{id}",
    response_model=AnimalResponse,
    status_code=status.HTTP_200_OK,
    summary="Atualizar as informações de um animal",
    description="Atualiza os dados do animal. Retorna HTTP 404 caso o animal não exista."
)
def atualizar_animal(id: int, animal_data: AnimalUpdate):
    animal_existente = db.obter_animal_por_id(id)
    if not animal_existente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Animal com ID {id} não encontrado."
        )

    dados_atualizacao = animal_data.model_dump(exclude_unset=True)
    animal_atualizado = db.atualizar_animal(id, dados_atualizacao)
    return animal_atualizado


@router.delete(
    "/{id}",
    response_model=MensagemSucesso,
    status_code=status.HTTP_200_OK,
    summary="Remover um animal",
    description="Remove o animal do sistema. Retorna HTTP 404 caso o animal não exista."
)
def remover_animal(id: int):
    animal_removido = db.remover_animal(id)
    if not animal_removido:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Animal com ID {id} não encontrado."
        )
    return {"mensagem": f"Animal com ID {id} removido com sucesso."}

