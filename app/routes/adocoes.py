from typing import List
from fastapi import APIRouter, HTTPException, status

from database import db
from models.adocao import Adocao
from schemas.adocao_schema import AdocaoCreate, AdocaoResponse, MensagemSucesso

router = APIRouter(prefix="/adocoes", tags=["Adoções"])


@router.post(
    "",
    response_model=MensagemSucesso,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar uma nova adoção",
    description="Registra a adoção de um animal. Valida a existência do animal e disponibilidade. Atualiza o status para 'Adotado'."
)
def registrar_adocao(adocao_data: AdocaoCreate):
    # 1. Verificar se o animal existe
    animal = db.obter_animal_por_id(adocao_data.id_animal)
    if not animal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Animal com ID {adocao_data.id_animal} não encontrado."
        )

    # 2. Verificar se o animal está com status "Disponível"
    if animal.status != "Disponível":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Animal já foi adotado."
        )

    # 3. Registrar a adoção
    nova_adocao = Adocao(
        nome_adotante=adocao_data.nome_adotante,
        telefone=adocao_data.telefone,
        email=str(adocao_data.email),
        id_animal=adocao_data.id_animal
    )
    db.registrar_adocao(nova_adocao)

    # 4. Alterar automaticamente o status do animal para "Adotado"
    animal.status = "Adotado"

    # 5. Retornar mensagem de sucesso
    return {"mensagem": "Adoção registrada com sucesso."}


@router.get(
    "",
    response_model=List[AdocaoResponse],
    status_code=status.HTTP_200_OK,
    summary="Listar todas as adoções",
    description="Retorna todas as adoções registradas no sistema."
)
def listar_adocoes():
    return db.listar_adocoes()

