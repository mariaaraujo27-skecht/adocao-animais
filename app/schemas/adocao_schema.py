from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class AdocaoCreate(BaseModel):
    nome_adotante: str = Field(..., min_length=2, description="Nome completo do adotante", examples=["Maria Silva"])
    telefone: str = Field(..., min_length=8, description="Telefone para contato", examples=["(83) 99999-9999"])
    email: EmailStr = Field(..., description="E-mail do adotante", examples=["maria@email.com"])
    id_animal: int = Field(..., gt=0, description="ID do animal a ser adotado", examples=[1])


class AdocaoResponse(BaseModel):
    id: int
    nome_adotante: str
    telefone: str
    email: str
    id_animal: int
    data_adocao: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class MensagemSucesso(BaseModel):
    mensagem: str

