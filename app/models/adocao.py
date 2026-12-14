from datetime import datetime
from typing import Optional


class Adocao:
    def __init__(
        self,
        nome_adotante: str,
        telefone: str,
        email: str,
        id_animal: int,
        id: Optional[int] = None,
        data_adocao: Optional[str] = None
    ):
        self.id = id
        self.nome_adotante = nome_adotante
        self.telefone = telefone
        self.email = email
        self.id_animal = id_animal
        self.data_adocao = data_adocao or datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    def __repr__(self):
        return f"<Adocao id={self.id} adotante='{self.nome_adotante}' animal_id={self.id_animal}>"

