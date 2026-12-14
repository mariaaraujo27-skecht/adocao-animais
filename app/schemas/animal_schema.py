from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class AnimalCreate(BaseModel):
    nome: str = Field(..., min_length=1, description="Nome do animal", examples=["Rex"])
    especie: str = Field(..., min_length=1, description="Espécie do animal", examples=["Cachorro"])
    raca: str = Field(..., min_length=1, description="Raça do animal", examples=["Caramelo"])
    idade: int = Field(..., ge=0, description="Idade do animal em anos", examples=[3])
    porte: str = Field(..., min_length=1, description="Porte do animal", examples=["Médio"])


class AnimalUpdate(BaseModel):
    nome: Optional[str] = Field(None, min_length=1, description="Nome do animal", examples=["Rex"])
    especie: Optional[str] = Field(None, min_length=1, description="Espécie do animal", examples=["Cachorro"])
    raca: Optional[str] = Field(None, min_length=1, description="Raça do animal", examples=["Caramelo"])
    idade: Optional[int] = Field(None, ge=0, description="Idade do animal em anos", examples=[4])
    porte: Optional[str] = Field(None, min_length=1, description="Porte do animal", examples=["Médio"])


class AnimalResponse(BaseModel):
    id: int
    nome: str
    especie: str
    raca: str
    idade: int
    porte: str
    status: str

    model_config = ConfigDict(from_attributes=True)